import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useCameraPermission, type FlashMode } from 'react-native-vision-camera';
import { Image } from 'expo-image';
import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { CameraEngine, type CameraEngineHandle } from '@/features/camera/CameraEngine';
import { GridLines } from '@/features/camera/GridLines';
import { PoseOverlay } from '@/features/camera/PoseOverlay';
import { cropPhotoToRatio } from '@/features/camera/photoSaver';
import {
  PHOTOBOOTH_PACK_IDS,
  pickPhotoboothPoseSequence,
} from '@/features/photobooth/photoboothTypes';
import { useTranslation } from '@/i18n/useTranslation';
import { getPoseImageSource, getPoseOutlineSource } from '@/services/offlineManager';
import { resolveActiveCatalog } from '@/services/remoteCatalog';
import { CoachTipBanner } from '@/components/CoachTipBanner';
import { useAppPreferencesStore } from '@/store/useAppPreferencesStore';
import { useOfflineStore } from '@/store/useOfflineStore';
import { usePhotoboothStore } from '@/store/usePhotoboothStore';
import { colors, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const ZOOM_PRESETS = [
  { label: '1x', value: 0 },
  { label: '1.5x', value: 0.14 },
  { label: '2x', value: 0.28 },
];

export default function PhotoboothCaptureScreen() {
  const { t } = useTranslation();
  const { colors: themeColors } = useTheme();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const { hasPermission, requestPermission } = useCameraPermission();

  const cameraRef = useRef<CameraEngineHandle>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [flashMode, setFlashMode] = useState<FlashMode>('off');
  const [zoom, setZoom] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [activeSlot, setActiveSlot] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);
  const [flashPulse, setFlashPulse] = useState(false);
  const [posePickerVisible, setPosePickerVisible] = useState(false);

  const {
    layout,
    timerSeconds,
    packId,
    customPoseIds,
    slots,
    setLayout,
    setTimerSeconds,
    setPackId,
    setSlotPoseId,
    setSlot,
    resetSlots,
  } = usePhotoboothStore();

  const { remotePoses, downloadedPoses } = useOfflineStore();
  const hasSeenPhotoboothTip = useAppPreferencesStore(
    (s) => s.hasSeenPhotoboothTip
  );
  const dismissPhotoboothTip = useAppPreferencesStore(
    (s) => s.dismissPhotoboothTip
  );
  const catalog = useMemo(() => resolveActiveCatalog(remotePoses), [remotePoses]);

  const poseSequence = useMemo(() => {
    const packSeq = pickPhotoboothPoseSequence(catalog, packId);
    return [0, 1, 2, 3].map((idx) => {
      const customId = customPoseIds[idx];
      if (customId === 'none') return null;
      if (customId) {
        return catalog.find((p) => p.id === customId) ?? packSeq[idx] ?? null;
      }
      return packSeq[idx] ?? null;
    });
  }, [catalog, packId, customPoseIds]);

  const activePose = poseSequence[activeSlot] ?? null;
  const activeOutlineSource = activePose
    ? getPoseOutlineSource(activePose, downloadedPoses[activePose.id])
    : undefined;

  const filledCount = slots.filter(Boolean).length;
  const allFilled = filledCount === 4;

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (nextDelayRef.current) {
      clearTimeout(nextDelayRef.current);
      nextDelayRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  // Viewfinder size strictly fits 3:4 frame above controls
  const maxFrameH = Math.max(240, screenH - 330);
  const ratioValue = 3 / 4;
  let frameW = screenW;
  let frameH = frameW / ratioValue;
  if (frameH > maxFrameH) {
    frameH = maxFrameH;
    frameW = frameH * ratioValue;
  }

  const captureSlot = useCallback(
    async (slotIdx: number, continueAuto: boolean) => {
      if (!mountedRef.current) return;
      setCapturing(true);
      setFlashPulse(true);
      setTimeout(() => {
        if (mountedRef.current) setFlashPulse(false);
      }, 140);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});

      try {
        const photo = await cameraRef.current?.takePhoto();
        if (!mountedRef.current) return;
        if (!photo?.uri) {
          Alert.alert(t.camera.captureErrorTitle, t.camera.captureErrorDesc);
          setAutoRunning(false);
          return;
        }

        const croppedUri = await cropPhotoToRatio(
          photo.uri,
          photo.width,
          photo.height,
          '3:4',
          1440
        );
        if (!mountedRef.current) return;

        const poseForSlot = poseSequence[slotIdx];
        setSlot(slotIdx, {
          uri: croppedUri,
          poseId: poseForSlot?.id ?? 'free',
          poseTitle: poseForSlot?.title ?? 'Photobooth',
        });

        const updatedSlots = usePhotoboothStore.getState().slots;
        const nextEmpty = updatedSlots.findIndex((s, i) => i > slotIdx && !s);
        const fallbackEmpty = updatedSlots.findIndex((s) => !s);
        const targetNext = nextEmpty !== -1 ? nextEmpty : fallbackEmpty;

        if (targetNext === -1) {
          setAutoRunning(false);
          nextDelayRef.current = setTimeout(() => {
            if (mountedRef.current) {
              router.push('/photobooth/editor');
            }
          }, 260);
          return;
        }

        setActiveSlot(targetNext);

        if (continueAuto && timerSeconds > 0 && mountedRef.current) {
          nextDelayRef.current = setTimeout(() => {
            if (!mountedRef.current) return;
            runCountdownForSlot(targetNext, true);
          }, 650);
        }
      } catch (err) {
        if (!mountedRef.current) return;
        const detail = err instanceof Error ? err.message : String(err);
        Alert.alert(t.camera.processErrorTitle, `${t.camera.processErrorDesc}\n\n(${detail})`);
        setAutoRunning(false);
      } finally {
        if (mountedRef.current) {
          setCapturing(false);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [poseSequence, setSlot, timerSeconds, t]
  );

  const runCountdownForSlot = useCallback(
    (slotIdx: number, continueAuto: boolean) => {
      clearTimers();
      if (timerSeconds === 0) {
        captureSlot(slotIdx, false);
        return;
      }

      setCountdown(timerSeconds);
      Haptics.selectionAsync().catch(() => {});
      let remaining = timerSeconds;

      timerRef.current = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearTimers();
          if (mountedRef.current) {
            setCountdown(null);
            captureSlot(slotIdx, continueAuto);
          }
        } else if (mountedRef.current) {
          setCountdown(remaining);
          Haptics.selectionAsync().catch(() => {});
        }
      }, 1000);
    },
    [captureSlot, clearTimers, timerSeconds]
  );

  const handleShutterPress = () => {
    if (capturing) return;

    // Tap while auto-sequence is counting down -> cancel sequence cleanly
    if (autoRunning || countdown !== null) {
      clearTimers();
      setCountdown(null);
      setAutoRunning(false);
      return;
    }

    if (allFilled) {
      router.push('/photobooth/editor');
      return;
    }

    const isAuto = timerSeconds > 0;
    setAutoRunning(isAuto);
    runCountdownForSlot(activeSlot, isAuto);
  };

  const cycleTimer = () => {
    Haptics.selectionAsync().catch(() => {});
    const order: (0 | 3 | 5)[] = [3, 5, 0];
    const next = order[(order.indexOf(timerSeconds) + 1) % order.length];
    setTimerSeconds(next);
  };

  const cycleFlash = () => {
    Haptics.selectionAsync().catch(() => {});
    const order: FlashMode[] = ['off', 'on', 'auto'];
    setFlashMode(order[(order.indexOf(flashMode) + 1) % order.length]);
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.permissionScreen}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionIcon}>
            <Ionicons name="camera" size={30} color={colors.accentSoft} />
          </View>
          <Text style={styles.permissionTitle}>{t.camera.permissionTitle}</Text>
          <Text style={styles.permissionBody}>{t.camera.permissionDesc}</Text>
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
    flashMode === 'on' ? 'flash' : flashMode === 'auto' ? 'flash-outline' : 'flash-off';

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {/* Top Toolbar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => {
            clearTimers();
            resetSlots();
            router.back();
          }}
          style={styles.topIconBtn}
          hitSlop={8}
        >
          <Ionicons name="close" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.counterPill}>
          <Text style={styles.counterText}>
            {t.photobooth.shotCounter(Math.min(activeSlot + 1, 4), 4)}
          </Text>
        </View>

        <View style={styles.topToolsRow}>
          <Pressable onPress={cycleFlash} style={styles.topToolBtn}>
            <Ionicons
              name={flashIcon}
              size={17}
              color={flashMode === 'off' ? colors.textSecondary : colors.amber}
            />
          </Pressable>

          <Pressable onPress={cycleTimer} style={styles.topToolBtn}>
            <Ionicons
              name="timer-outline"
              size={17}
              color={timerSeconds > 0 ? colors.amber : colors.textSecondary}
            />
            <Text style={styles.miniBadge}>
              {timerSeconds > 0 ? `${timerSeconds}s` : t.photobooth.manualTimer}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setLayout(layout === 'strip_1x4' ? 'grid_2x2' : 'strip_1x4');
            }}
            style={styles.layoutChip}
          >
            <Text style={styles.layoutChipText}>
              {layout === 'strip_1x4' ? '1×4' : '2×2'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setShowGrid((v) => !v);
            }}
            style={styles.topToolBtn}
          >
            <Ionicons
              name="grid-outline"
              size={17}
              color={showGrid ? colors.amber : colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Camera Viewfinder */}
      <View style={styles.viewfinderStage}>
        <View style={[styles.viewfinderBox, { width: frameW, height: frameH }]}>
          <CameraEngine
            ref={cameraRef}
            facing={facing}
            flashMode={flashMode}
            zoom={zoom}
          />

          {showGrid && <GridLines />}

          {activePose && (
            <PoseOverlay
              presetId={activePose.outlinePreset}
              customPaths={activePose.customOutlinePaths}
              outlineSource={activeOutlineSource}
              colorId="white"
              opacity={0.72}
              flipped={flipped}
              visible
            />
          )}

          {/* Zoom Bar */}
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

          {flashPulse && <View style={styles.shutterFlash} pointerEvents="none" />}

          {countdown !== null && (
            <View style={styles.countdownOverlay} pointerEvents="none">
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Controls */}
      <View style={styles.bottomDock}>
        {!hasSeenPhotoboothTip && (
          <CoachTipBanner
            message={t.coachTips.photobooth}
            onDismiss={dismissPhotoboothTip}
          />
        )}
        {/* Pose Sequence Pack Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.packRow}
        >
          {PHOTOBOOTH_PACK_IDS.map((id) => {
            const active = id === packId;
            return (
              <Pressable
                key={id}
                disabled={autoRunning}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setPackId(id);
                }}
                style={[styles.packChip, active && styles.packChipActive]}
              >
                <Text style={[styles.packText, active && styles.packTextActive]}>
                  {t.photobooth.packs[id]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 4-Slot Progress Thumbnails */}
        <View style={styles.slotsRow}>
          {[0, 1, 2, 3].map((idx) => {
            const slot = slots[idx];
            const isActive = activeSlot === idx;
            return (
              <Pressable
                key={idx}
                disabled={autoRunning || capturing}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setActiveSlot(idx);
                }}
                style={[styles.slotBox, isActive && styles.slotBoxActive]}
              >
                {slot?.uri ? (
                  <Image
                    source={{ uri: slot.uri }}
                    style={styles.slotImg}
                    contentFit="cover"
                  />
                ) : (
                  <Text style={[styles.slotNum, isActive && styles.slotNumActive]}>
                    {idx + 1}
                  </Text>
                )}
              </Pressable>
            );
          })}

          <Pressable
            disabled={autoRunning || capturing}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setPosePickerVisible(true);
            }}
            style={styles.pickPoseBtn}
          >
            <Ionicons name="body-outline" size={14} color={colors.amber} />
            <Text style={styles.pickPoseText}>
              {t.photobooth.changeSlotPose(activeSlot + 1)}
            </Text>
          </Pressable>

          {allFilled && (
            <Pressable
              onPress={() => router.push('/photobooth/editor')}
              style={styles.studioDoneBtn}
            >
              <Feather name="arrow-right" size={16} color={colors.bg} />
            </Pressable>
          )}
        </View>

        {/* Shutter Row */}
        <View style={styles.shutterRow}>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setFlipped((v) => !v);
            }}
            style={styles.sideCircleBtn}
          >
            <Ionicons
              name="swap-horizontal"
              size={22}
              color={flipped ? colors.amber : colors.text}
            />
          </Pressable>

          <Pressable
            onPress={handleShutterPress}
            disabled={capturing}
            style={({ pressed }) => [
              styles.shutterOuter,
              autoRunning && styles.shutterOuterRunning,
              pressed && styles.shutterPressed,
            ]}
          >
            <View
              style={[
                styles.shutterInner,
                autoRunning && styles.shutterInnerStop,
              ]}
            >
              {capturing && <ActivityIndicator color={colors.bg} size="small" />}
            </View>
          </Pressable>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setFacing((f) => (f === 'front' ? 'back' : 'front'));
            }}
            style={styles.sideCircleBtn}
          >
            <Ionicons name="camera-reverse-outline" size={23} color={colors.text} />
          </Pressable>
        </View>
      </View>

      {/* Per-Slot Pose Picker Modal */}
      <Modal
        visible={posePickerVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPosePickerVisible(false)}
      >
        <SafeAreaView
          style={[styles.modalContainer, { backgroundColor: themeColors.bg }]}
          edges={['top', 'bottom']}
        >
          <View style={[styles.modalHeader, { borderBottomColor: themeColors.border }]}>
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>
              {t.photobooth.pickPoseTitle(activeSlot + 1)}
            </Text>
            <Pressable
              onPress={() => setPosePickerVisible(false)}
              style={[
                styles.modalCloseBtn,
                { backgroundColor: themeColors.surface, borderColor: themeColors.border },
              ]}
            >
              <Ionicons name="close" size={18} color={themeColors.text} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setSlotPoseId(activeSlot, 'none');
              setPosePickerVisible(false);
            }}
            style={[
              styles.noGuideRow,
              {
                backgroundColor: themeColors.surface,
                borderColor:
                  customPoseIds[activeSlot] === 'none'
                    ? themeColors.amber
                    : themeColors.border,
              },
            ]}
          >
            <Ionicons name="eye-off-outline" size={17} color={themeColors.textSecondary} />
            <Text style={[styles.noGuideText, { color: themeColors.text }]}>
              {t.photobooth.noOutlineOption}
            </Text>
          </Pressable>

          <FlatList
            data={catalog}
            numColumns={3}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.pickerGrid}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const selected = activePose?.id === item.id;
              return (
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setSlotPoseId(activeSlot, item.id);
                    setPosePickerVisible(false);
                  }}
                  style={styles.pickerCard}
                >
                  <View
                    style={[
                      styles.pickerImgWrap,
                      {
                        backgroundColor: themeColors.surface,
                        borderColor: selected ? themeColors.amber : themeColors.border,
                        borderWidth: selected ? 2 : 1,
                      },
                    ]}
                  >
                    <Image
                      source={getPoseImageSource(item, downloadedPoses[item.id])}
                      style={styles.pickerImg}
                      contentFit="cover"
                      cachePolicy="memory-disk"
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.pickerLabel,
                      { color: selected ? themeColors.amber : themeColors.textSecondary },
                    ]}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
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
  counterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  counterText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  topToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 34,
    paddingHorizontal: 9,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  miniBadge: {
    color: colors.text,
    fontSize: 10.5,
    fontWeight: '700',
  },
  layoutChip: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layoutChipText: {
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
    backgroundColor: 'rgba(0,0,0,0.28)',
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
    gap: 10,
  },
  packRow: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  packChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#141417',
    borderWidth: 1,
    borderColor: colors.border,
  },
  packChipActive: {
    backgroundColor: colors.amberBg,
    borderColor: colors.borderStrong,
  },
  packText: {
    color: colors.textSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  packTextActive: {
    color: colors.amber,
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
  },
  slotBox: {
    width: 44,
    height: 58,
    borderRadius: 8,
    backgroundColor: '#141417',
    borderWidth: 1.5,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  slotBoxActive: {
    borderColor: colors.amber,
    borderWidth: 2,
  },
  slotImg: {
    width: '100%',
    height: '100%',
  },
  slotNum: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
  },
  slotNumActive: {
    color: colors.amber,
  },
  studioDoneBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.amber,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  shutterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 2,
    paddingBottom: spacing.xs,
  },
  sideCircleBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: '#141417',
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterOuter: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  shutterOuterRunning: {
    borderColor: colors.amber,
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
  shutterInnerStop: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: colors.amber,
  },
  pickPoseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: '#141417',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  pickPoseText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noGuideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  noGuideText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pickerGrid: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  pickerCard: {
    flex: 1 / 3,
    padding: 5,
    gap: 4,
  },
  pickerImgWrap: {
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  pickerImg: {
    width: '100%',
    height: '100%',
  },
  pickerLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
