import React from 'react';
import { StyleSheet, View } from 'react-native';

export const GridLines: React.FC = React.memo(() => {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Vertical rule-of-thirds lines */}
      <View style={[styles.vLine, { left: '33.333%' }]} />
      <View style={[styles.vLine, { left: '66.666%' }]} />
      {/* Horizontal rule-of-thirds lines */}
      <View style={[styles.hLine, { top: '33.333%' }]} />
      <View style={[styles.hLine, { top: '66.666%' }]} />
    </View>
  );
});
GridLines.displayName = 'GridLines';

const styles = StyleSheet.create({
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
});
