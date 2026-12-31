import React, { useRef } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius } from '@/theme/tokens';

interface OpacitySliderProps {
  value: number;
  onChange: (value: number) => void;
}

/**
 * Compact zero-dependency opacity slider tuned for single-hand camera adjustments.
 */
export const OpacitySlider: React.FC<OpacitySliderProps> = ({
  value,
  onChange,
}) => {
  const trackWidthRef = useRef(120);
  const trackPageXRef = useRef(0);
  const trackRef = useRef<React.ComponentRef<typeof View>>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const lastEmittedRef = useRef(value);
  lastEmittedRef.current = value;

  const updateFromPageX = (pageX: number) => {
    const relX = pageX - trackPageXRef.current;
    const ratio = Math.min(1, Math.max(0.15, relX / Math.max(1, trackWidthRef.current)));
    const next = Math.round(ratio * 100) / 100;
    if (next !== lastEmittedRef.current) {
      lastEmittedRef.current = next;
      onChangeRef.current(next);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        const pageX = evt.nativeEvent.pageX;
        trackRef.current?.measureInWindow((x: number, _y: number, w: number) => {
          if (w > 0) {
            trackPageXRef.current = x;
            trackWidthRef.current = w;
          }
          updateFromPageX(pageX);
        });
      },
      onPanResponderMove: (evt) => {
        updateFromPageX(evt.nativeEvent.pageX);
      },
    })
  ).current;

  const pct = Math.round(value * 100);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{pct}%</Text>
      <View
        ref={trackRef}
        onLayout={() => {
          trackRef.current?.measureInWindow((x: number, _y: number, w: number) => {
            if (w > 0) {
              trackPageXRef.current = x;
              trackWidthRef.current = w;
            }
          });
        }}
        style={styles.touchArea}
        {...panResponder.panHandlers}
      >
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%` }]} />
          <View style={[styles.thumb, { left: `${pct}%` }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  label: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    width: 34,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
  touchArea: {
    flex: 1,
    height: 28,
    justifyContent: 'center',
  },
  track: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    position: 'relative',
    justifyContent: 'center',
  },
  fill: {
    height: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.amber,
  },
  thumb: {
    position: 'absolute',
    marginLeft: -8,
    width: 16,
    height: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.black,
  },
});
