import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useCameraPermission } from 'react-native-vision-camera';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { ASPECT_RATIOS } from '@/data/categories';
import { SEED_POSES } from '@/data/seedPoses';
import { CameraEngine, type CameraEngineHandle } from '@/features/camera/CameraEngine';
import { GridLines } from '@/features/camera/GridLines';
import { OpacitySlider } from '@/features/camera/OpacitySlider';
import { PoseOverlay } from '@/features/camera/PoseOverlay';
import { ReferencePiP } from '@/features/camera/ReferencePiP';
import { cropPhotoToRatio } from '@/features/camera/photoSaver';
import {
  downloadPoseOffline,
  getPoseImageSource,
  getPoseOutlineSource,
} from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { useCameraStore } from '@/store/useCameraStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, OVERLAY_COLORS, radius, spacing } from '@/theme/tokens';
import type { AspectRatioKey } from '@/types/pose';
import { getAspectRatioValue } from '@/utils/poseHelpers';

const ZOOM_PRESETS = [
  { label: '1x', value: 0 },
  { label: '1.5x', value: 0.14 },
  { label: '2x', value: 0.28 },
];

export default function PoseCameraScreen() {
  const { t } = useTranslation();
  const { poseId } = useLocalSearchParams<{ poseId: string }>();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraRef = useRef<CameraEngineHandle>(null);
  const carouselRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [activePoseId, setActivePoseId] = useState<string>(
    poseId ?? SEED_POSES[0].id
  );
  const [capturing, setCapturing] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [flashPulse, setFlashPulse] = useState(false);

  const {
    aspectRatio,
    flashMode,
    facing,
    timerSeconds,
    showGrid,
    showTips,
    showReferencePiP,
    showOutline,
    overlayOpacity,
    overlayColorId,
    overlayFlipped,
    overlayLocked,
    zoom,
    setAspectRatio,
    cycleFlashMode,
    toggleFacing,
    cycleTimer,
    toggleGrid,
    toggleTips,
    toggleReferencePiP,
    toggleOutline,
    setOverlayOpacity,
    setOverlayColorId,
    toggleOverlayFlip,
    toggleOverlayLock,
    setZoom,
    resetOverlayState,
  } = useCameraStore();

  const { recordRecentPose, capturedPhotos } = useFavoritesStore();
  const { remotePoses, downloadedPoses, downloadStatus } = useOfflineStore();

  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);

  const activePose = useMemo(
    () => catalog.find((p) => p.id === activePoseId) ?? catalog[0] ?? SEED_POSES[0],
    [catalog, activePoseId]
  );

  const activeDownloaded = downloadedPoses[activePose.id];
  const activeReferenceSource = getPoseImageSource(activePose, activeDownloaded);
  const activeOutlineSource = getPoseOutlineSource(activePose, activeDownloaded);
  const isDownloadingActive = downloadStatus[activePose.id] === 'downloading';

  // Anchor carousel order to the pose opened via route param so switching poses
  // across categories never re-sorts thumbnails or jumps them to the start.
  const anchorCategory = useMemo(() => {
    const initial = catalog.find((p) => p.id === poseId) ?? catalog[0] ?? SEED_POSES[0];
    return initial.category;
  }, [catalog, poseId]);

  // Related poses for fast carousel switching (initial category first, then others)
  const switcherPoses = useMemo(() => {
    const sameCat = catalog.filter((p) => p.category === anchorCategory);
    const others = catalog.filter((p) => p.category !== anchorCategory);
    return [...sameCat, ...others];
  }, [catalog, anchorCategory]);

  useEffect(() => {
    if (activePose?.id) {
      recordRecentPose(activePose.id);
    }
  }, [activePose?.id, recordRecentPose]);

  const scrollCarouselToActive = useCallback(
    (animated: boolean) => {
      const idx = switcherPoses.findIndex((p) => p.id === activePose.id);
      if (idx < 0 || !carouselRef.current) return;
      const itemStride = 56; // thumbWrap width (48) + gap (8)
      const targetX = Math.max(0, spacing.lg + idx * itemStride - screenW / 2 + 24);
      carouselRef.current.scrollTo({ x: targetX, animated });
    },
    [switcherPoses, activePose.id, screenW]
  );

  useEffect(() => {
    const id = setTimeout(() => scrollCarouselToActive(true), 50);
    return () => clearTimeout(id);
  }, [scrollCarouselToActive]);

  useEffect(() => {
    if (poseId) {
      setActivePoseId(poseId);
    }
  }, [poseId]);

  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  // Calculate strict viewfinder box fitting inside available vertical canvas
  const maxFrameH = Math.max(260, screenH - 300);
  const maxFrameW = screenW;
  const ratioValue = getAspectRatioValue(aspectRatio);
  let frameW = maxFrameW;
  let frameH = frameW / ratioValue;
  if (frameH > maxFrameH) {
    frameH = maxFrameH;
    frameW = frameH * ratioValue;
  }

  const executeCapture = useCallback(async () => {
    if (capturing) return;
    setCapturing(true);
    setFlashPulse(true);
    setTimeout(() => setFlashPulse(false), 140);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});

    try {
      const photo = await cameraRef.current?.takePhoto();
      if (!photo?.uri) {
        Alert.alert(t.camera.captureErrorTitle, t.camera.captureErrorDesc);
        return;
      }

      // Clean crop to selected ratio (no overlay baked into image)
      const croppedUri = await cropPhotoToRatio(
        photo.uri,
        photo.width,
        photo.height,
        aspectRatio
      );

      router.push({
        pathname: '/preview',
        params: {
          uri: croppedUri,
          poseId: activePose.id,
          ratio: aspectRatio,
        },
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      Alert.alert(
        t.camera.processErrorTitle,
        `${t.camera.processErrorDesc}\n\n(${detail})`
      );
    } finally {
      setCapturing(false);
    }
  }, [capturing, aspectRatio, activePose.id]);

  const handleShutterPress = useCallback(() => {
    if (capturing || countdown !== null) return;

    if (timerSeconds === 0) {
      executeCapture();
      return;
    }

    setCountdown(timerSeconds);
    Haptics.selectionAsync().catch(() => {});
    let remaining = timerSeconds;

    countdownTimerRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current) {
          clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        executeCapture();
      } else {
        setCountdown(remaining);
        Haptics.selectionAsync().catch(() => {});
      }
    }, 1000);
  }, [capturing, countdown, timerSeconds, executeCapture]);

  const cycleAspectRatio = () => {
    Haptics.selectionAsync().catch(() => {});
    const keys: AspectRatioKey[] = ASPECT_RATIOS.map((r) => r.key);
    const nextIdx = (keys.indexOf(aspectRatio) + 1) % keys.length;
    setAspectRatio(keys[nextIdx]);
  };

  const handleResetOverlay = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    resetOverlayState();
    setResetToken((t) => t + 1);
  };

  const lastPhoto = capturedPhotos[0];

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.permissionScreen}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionIcon}>
            <Ionicons name="camera" size={32} color={colors.accentSoft} />
          </View>
          <Text style={styles.permissionTitle}>{t.camera.permissionTitle}</Text>
          <Text style={styles.permissionBody}>
            {t.camera.permissionDesc}
          </Text>
          <Pressable
            onPress={() => {
              requestPermission().catch(() => {});
            }}
            style={styles.permissionBtn}
          >
            <Text style={styles.permissionBtnText}>{t.camera.grantPermission}</Text>
          </Pressable>
          <Pressable onPress={() => router.back()} style={styles.backTextBtn}>
            <Text style={styles.backText}>{t.camera.goBack}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const flashIcon =
    flashMode === 'on'
      ? 'flash'
      : flashMode === 'auto'
        ? 'flash-outline'
        : 'flash-off';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      {/* Top Toolbar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={styles.topIconBtn}
          hitSlop={8}
        >
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.topToolsRow}>
          <Pressable onPress={cycleFlashMode} style={styles.topToolBtn}>
            <Ionicons
              name={flashIcon}
              size={18}
              color={flashMode === 'off' ? colors.textSecondary : colors.warning}
            />
            {flashMode === 'auto' && <Text style={styles.miniBadge}>A</Text>}
          </Pressable>

          <Pressable onPress={cycleTimer} style={styles.topToolBtn}>
            <Ionicons
              name="timer-outline"
              size={18}
              color={timerSeconds > 0 ? colors.accentSoft : colors.textSecondary}
            />
            {timerSeconds > 0 && (
              <Text style={styles.miniBadgeAccent}>{timerSeconds}s</Text>
            )}
          </Pressable>

          <Pressable onPress={cycleAspectRatio} style={styles.ratioChip}>
            <Text style={styles.ratioChipText}>{aspectRatio}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleGrid();
            }}
            style={styles.topToolBtn}
          >
            <Ionicons
              name="grid-outline"
              size={17}
              color={showGrid ? colors.accentSoft : colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleReferencePiP();
            }}
            style={styles.topToolBtn}
          >
            <Ionicons
              name="image-outline"
              size={18}
              color={showReferencePiP ? colors.accentSoft : colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleTips();
            }}
            style={styles.topToolBtn}
          >
            <Ionicons
              name="bulb-outline"
              size={18}
              color={showTips ? colors.warning : colors.textSecondary}
            />
          </Pressable>

          {activePose.remoteUrl && (
            <Pressable
              onPress={() => {
                if (!activeDownloaded && !isDownloadingActive) {
                  Haptics.selectionAsync().catch(() => {});
                  downloadPoseOffline(activePose);
                }
              }}
              style={styles.topToolBtn}
            >
              {isDownloadingActive ? (
                <ActivityIndicator size="small" color={colors.accentSoft} />
              ) : (
                <Ionicons
                  name={activeDownloaded ? 'cloud-done' : 'cloud-download-outline'}
                  size={17}
                  color={activeDownloaded ? colors.success : colors.textSecondary}
                />
              )}
            </Pressable>
          )}
        </View>
      </View>

      {/* Camera Viewfinder Area */}
      <View style={styles.viewfinderStage}>
        <View
          style={[
            styles.viewfinderBox,
            { width: frameW, height: frameH },
          ]}
        >
          <CameraEngine
            ref={cameraRef}
            facing={facing}
            flashMode={flashMode}
            zoom={zoom}
          />

          {showGrid && <GridLines />}

          {/* Interactive Gesture Pose Outline */}
          <PoseOverlay
            presetId={activePose.outlinePreset}
            customPaths={activeDownloaded?.customOutlinePaths ?? activePose.customOutlinePaths}
            outlineSource={activeOutlineSource}
            colorId={overlayColorId}
            opacity={overlayOpacity}
            flipped={overlayFlipped}
            locked={overlayLocked}
            visible={showOutline}
            resetToken={resetToken}
            frameWidth={frameW}
            frameHeight={frameH}
          />

          {/* Reference Photo PiP */}
          <ReferencePiP
            pose={activePose}
            imageSource={activeReferenceSource}
            visible={showReferencePiP}
          />

          {/* Active Camera Tip Pill */}
          {showTips && (
            <View style={styles.tipPill} pointerEvents="none">
              <Ionicons name="sparkles-outline" size={11} color={colors.amber} />
              <Text style={styles.tipText} numberOfLines={2}>
                {activePose.cameraTips.angle}, {activePose.cameraTips.lens}
              </Text>
            </View>
          )}

          {/* Gesture Lock Indicator */}
          {overlayLocked && showOutline && (
            <View style={styles.lockPill} pointerEvents="none">
              <Ionicons name="lock-closed" size={11} color={colors.amber} />
              <Text style={styles.lockText}>{t.camera.locked}</Text>
            </View>
          )}

          {/* Zoom Selector */}
          <View style={styles.zoomBar}>
            {ZOOM_PRESETS.map((z) => {
              const active = Math.abs(zoom - z.value) < 0.02;
              return (
                <Pressable
                  key={z.label}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setZoom(z.value);
                  }}
                  style={[styles.zoomBtn, active && styles.zoomBtnActive]}
                >
                  <Text style={[styles.zoomText, active && styles.zoomTextActive]}>
                    {z.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Shutter flash feedback */}
          {flashPulse && <View style={styles.shutterFlash} pointerEvents="none" />}

          {/* Countdown overlay */}
          {countdown !== null && (
            <View style={styles.countdownOverlay} pointerEvents="none">
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Controls Dock */}
      <View style={styles.bottomDock}>
        {/* Overlay Adjustments Bar */}
        {showControls && (
          <View style={styles.overlayControls}>
            <OpacitySlider
              value={overlayOpacity}
              onChange={setOverlayOpacity}
            />

            <View style={styles.colorDots}>
              {OVERLAY_COLORS.map((c) => {
                const active = c.id === overlayColorId;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setOverlayColorId(c.id);
                    }}
                    style={[
                      styles.colorDot,
                      { backgroundColor: c.stroke },
                      active && styles.colorDotActive,
                    ]}
                  />
                );
              })}
            </View>
          </View>
        )}

        {/* Quick Overlay Action Buttons */}
        <View style={styles.actionStrip}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleOutline();
            }}
            style={[styles.stripBtn, showOutline && styles.stripBtnActive]}
          >
            <Ionicons
              name={showOutline ? 'eye-outline' : 'eye-off-outline'}
              size={16}
              color={showOutline ? colors.accentSoft : colors.textMuted}
            />
            <Text style={[styles.stripLabel, showOutline && styles.stripLabelActive]}>
              Khung
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleOverlayFlip();
            }}
            style={[styles.stripBtn, overlayFlipped && styles.stripBtnActive]}
          >
            <Ionicons
              name="swap-horizontal"
              size={16}
              color={overlayFlipped ? colors.accentSoft : colors.textSecondary}
            />
            <Text style={[styles.stripLabel, overlayFlipped && styles.stripLabelActive]}>
              {t.camera.flip}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleOverlayLock();
            }}
            style={[styles.stripBtn, overlayLocked && styles.stripBtnActive]}
          >
            <Ionicons
              name={overlayLocked ? 'lock-closed' : 'lock-open-outline'}
              size={15}
              color={overlayLocked ? colors.accentSoft : colors.textSecondary}
            />
            <Text style={[styles.stripLabel, overlayLocked && styles.stripLabelActive]}>
              {t.camera.lock}
            </Text>
          </Pressable>

          <Pressable onPress={handleResetOverlay} style={styles.stripBtn}>
            <Ionicons name="refresh" size={16} color={colors.textSecondary} />
            <Text style={styles.stripLabel}>{t.camera.reset}</Text>
          </Pressable>

          <Pressable
            onPress={() => setShowControls((v) => !v)}
            style={styles.stripBtn}
          >
            <Ionicons
              name={showControls ? 'options' : 'options-outline'}
              size={16}
              color={showControls ? colors.accentSoft : colors.textSecondary}
            />
            <Text style={[styles.stripLabel, showControls && styles.stripLabelActive]}>
              {t.camera.opacity}
            </Text>
          </Pressable>
        </View>

        {/* Quick Pose Switcher Carousel */}
        <ScrollView
          ref={carouselRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carousel}
          onLayout={() => scrollCarouselToActive(false)}
        >
          {switcherPoses.map((pose) => {
            const active = pose.id === activePose.id;
            return (
              <Pressable
                key={pose.id}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setActivePoseId(pose.id);
                }}
                style={[styles.thumbWrap, active && styles.thumbWrapActive]}
              >
                <Image
                  source={getPoseImageSource(pose, downloadedPoses[pose.id])}
                  style={styles.thumbImg}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Shutter Row */}
        <View style={styles.shutterRow}>
          <Pressable
            onPress={() => {
              if (lastPhoto) {
                router.push({
                  pathname: '/preview',
                  params: {
                    uri: lastPhoto.uri,
                    poseId: lastPhoto.poseId,
                    ratio: lastPhoto.aspectRatio,
                    photoId: lastPhoto.id,
                  },
                });
              } else {
                router.navigate('/gallery');
              }
            }}
            style={styles.sideCircleBtn}
          >
            {lastPhoto ? (
              <Image
                source={{ uri: lastPhoto.uri }}
                style={styles.lastThumb}
                contentFit="cover"
              />
            ) : (
              <Ionicons name="images-outline" size={22} color={colors.text} />
            )}
          </Pressable>

          <Pressable
            onPress={handleShutterPress}
            disabled={capturing}
            style={({ pressed }) => [
              styles.shutterOuter,
              pressed && styles.shutterPressed,
            ]}
          >
            <View style={styles.shutterInner}>
              {capturing && (
                <ActivityIndicator color={colors.bg} size="small" />
              )}
            </View>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              toggleFacing();
            }}
            style={styles.sideCircleBtn}
          >
            <Ionicons name="camera-reverse-outline" size={24} color={colors.text} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  permissionScreen: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  permissionCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 12,
  },
  permissionIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
  },
  permissionBody: {
    color: colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionBtn: {
    marginTop: 6,
    width: '100%',
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
  },
  permissionBtnText: {
    color: colors.bg,
    fontSize: 14,
    fontWeight: '800',
  },
  backTextBtn: {
    paddingVertical: 6,
  },
  backText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 34,
    paddingHorizontal: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  miniBadge: {
    color: colors.warning,
    fontSize: 10,
    fontWeight: '800',
  },
  miniBadgeAccent: {
    color: colors.accentSoft,
    fontSize: 10,
    fontWeight: '800',
  },
  ratioChip: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratioChipText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  viewfinderStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.black,
  },
  viewfinderBox: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius.md,
    backgroundColor: '#121218',
  },
  tipPill: {
    position: 'absolute',
    top: 12,
    right: 12,
    maxWidth: '64%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: 'rgba(11,11,16,0.68)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  tipText: {
    color: colors.text,
    fontSize: 10.5,
    fontWeight: '600',
    lineHeight: 14,
  },
  lockPill: {
    position: 'absolute',
    bottom: 46,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.72)',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  lockText: {
    color: colors.amber,
    fontSize: 10,
    fontWeight: '700',
  },
  zoomBar: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  zoomBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  zoomBtnActive: {
    backgroundColor: colors.amberBg,
  },
  zoomText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  zoomTextActive: {
    color: colors.amber,
  },
  shutterFlash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  countdownOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  countdownText: {
    color: colors.white,
    fontSize: 96,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.65)',
    textShadowRadius: 18,
  },
  bottomDock: {
    backgroundColor: '#000000',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: 8,
  },
  overlayControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
  },
  colorDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colorDot: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  colorDotActive: {
    transform: [{ scale: 1.2 }],
    borderColor: colors.white,
    borderWidth: 2.5,
  },
  actionStrip: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
  },
  stripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#141417',
    borderWidth: 1,
    borderColor: colors.border,
  },
  stripBtnActive: {
    backgroundColor: colors.amberBg,
    borderColor: colors.borderStrong,
  },
  stripLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  stripLabelActive: {
    color: colors.amber,
  },
  carousel: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  thumbWrap: {
    width: 48,
    height: 62,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
    opacity: 0.68,
  },
  thumbWrapActive: {
    borderColor: colors.white,
    borderWidth: 2,
    opacity: 1,
    transform: [{ scale: 1.04 }],
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 4,
    paddingBottom: spacing.xs,
  },
  sideCircleBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: '#141417',
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lastThumb: {
    width: '100%',
    height: '100%',
  },
  shutterOuter: {
    width: 74,
    height: 74,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  shutterPressed: {
    transform: [{ scale: 0.93 }],
  },
  shutterInner: {
    width: '100%',
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
