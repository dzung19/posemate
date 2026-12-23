import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampOverlayScale,
  clampOverlayTranslation,
  computeCenterCrop,
  filterPoses,
  getAspectRatioValue,
} from '../src/utils/poseHelpers.ts';
import type { PoseItem } from '../src/types/pose.ts';

const MOCK_POSES: PoseItem[] = [
  {
    id: '1',
    title: 'Áo dài ôm hoa cúc',
    subtitle: 'Tường vàng cổ kính',
    category: 'female',
    subCategories: ['ao-dai', 'portrait'],
    isTrending: true,
    aspectRatio: '3:4',
    referenceImage: { uri: 'mock://1' },
    outlinePreset: 'female_aodai',
    peopleCount: 1,
    difficulty: 'Dễ',
    cameraTips: { angle: 'Ngang vai', distance: '2m', lens: '2x' },
  },
  {
    id: '2',
    title: 'Cầm tách café',
    subtitle: 'Quán tối giản',
    category: 'male',
    subCategories: ['cafe', 'portrait'],
    isTrending: false,
    aspectRatio: '1:1',
    referenceImage: { uri: 'mock://2' },
    outlinePreset: 'male_cafe',
    peopleCount: 1,
    difficulty: 'Dễ',
    cameraTips: { angle: 'Ngang mắt', distance: '1.5m', lens: '1x' },
  },
  {
    id: '3',
    title: 'Chạm trán hoàng hôn',
    subtitle: 'Cặp đôi lãng mạn',
    category: 'couple',
    subCategories: ['travel', 'portrait'],
    isTrending: true,
    aspectRatio: '9:16',
    referenceImage: { uri: 'mock://3' },
    outlinePreset: 'couple_sunset',
    peopleCount: 2,
    difficulty: 'Dễ',
    cameraTips: { angle: 'Ngang vai nữ', distance: '1.8m', lens: '2x' },
  },
];

test('filterPoses handles trending, category, subcategory, and search', () => {
  assert.equal(filterPoses(MOCK_POSES, 'trending', 'all', '').length, 2);
  assert.equal(filterPoses(MOCK_POSES, 'male', 'all', '').length, 1);
  assert.equal(filterPoses(MOCK_POSES, 'all', 'ao-dai', '').length, 1);
  assert.equal(filterPoses(MOCK_POSES, 'all', 'portrait', 'hoàng hôn').length, 1);
  assert.equal(filterPoses(MOCK_POSES, 'female', 'cafe', '').length, 0);
});

test('getAspectRatioValue maps presets accurately', () => {
  assert.equal(getAspectRatioValue('1:1'), 1);
  assert.equal(getAspectRatioValue('3:4'), 0.75);
  assert.equal(getAspectRatioValue('9:16'), 9 / 16);
});

test('computeCenterCrop crops taller/wider images accurately without distortion', () => {
  // Exact 3:4 image needs no crop
  assert.deepEqual(computeCenterCrop(3000, 4000, '3:4'), {
    originX: 0,
    originY: 0,
    width: 3000,
    height: 4000,
  });

  // 3:4 image cropped to 1:1 removes top & bottom equally
  assert.deepEqual(computeCenterCrop(3000, 4000, '1:1'), {
    originX: 0,
    originY: 500,
    width: 3000,
    height: 3000,
  });

  // 3:4 image cropped to 9:16 removes left & right equally
  const crop916 = computeCenterCrop(3000, 4000, '9:16');
  assert.equal(crop916.height, 4000);
  assert.equal(crop916.width, 2250);
  assert.equal(crop916.originX, 375);
  assert.equal(crop916.originY, 0);
});

test('overlay scale and translation clamping stays within safe bounds', () => {
  assert.equal(clampOverlayScale(0.1), 0.55);
  assert.equal(clampOverlayScale(1.4), 1.4);
  assert.equal(clampOverlayScale(5), 2.2);
  assert.equal(clampOverlayTranslation(-500, 200), -200);
  assert.equal(clampOverlayTranslation(500, 200), 200);
  assert.equal(clampOverlayTranslation(42, 200), 42);
});
