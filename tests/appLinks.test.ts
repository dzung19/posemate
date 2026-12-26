import test from 'node:test';
import assert from 'node:assert/strict';
import { getShareMessage } from '../src/config/appLinks';

test('getShareMessage returns non-empty localized copy for vi and en', () => {
  const vi = getShareMessage('vi');
  const en = getShareMessage('en');
  assert.ok(vi.includes('PoseMate'));
  assert.ok(en.includes('PoseMate'));
  assert.notEqual(vi, en);
});
