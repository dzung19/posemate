import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_POSES } from '../src/data/seedPoses';
import {
  formatPhotoboothDate,
  pickPhotoboothPoseSequence,
  swapPhotoboothSlots,
} from '../src/features/photobooth/photoboothTypes';

test('pickPhotoboothPoseSequence returns 4 poses for active packs and [] for none', () => {
  assert.equal(pickPhotoboothPoseSequence(SEED_POSES, 'none').length, 0);

  const tetSeq = pickPhotoboothPoseSequence(SEED_POSES, 'ao-dai');
  assert.equal(tetSeq.length, 4);
  assert.ok(tetSeq.every((p) => p.subCategories.includes('ao-dai')));

  const randomSeq = pickPhotoboothPoseSequence(SEED_POSES, 'random');
  assert.equal(randomSeq.length, 4);
});

test('swapPhotoboothSlots swaps valid indices and ignores out-of-bounds', () => {
  const slots = ['a', 'b', 'c', 'd'];
  assert.deepEqual(swapPhotoboothSlots(slots, 0, 2), ['c', 'b', 'a', 'd']);
  assert.deepEqual(swapPhotoboothSlots(slots, 1, 1), slots);
  assert.deepEqual(swapPhotoboothSlots(slots, -1, 2), slots);
});

test('formatPhotoboothDate formats DD.MM.YYYY', () => {
  const d = new Date(2026, 11, 26); // Dec 26, 2026
  assert.equal(formatPhotoboothDate(d), '26.12.2026');
});
