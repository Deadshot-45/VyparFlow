import test from 'node:test';
import assert from 'node:assert/strict';
import { MovementType } from '@vyaparflow/shared-types';
import {
  assertStockFloor,
  computeSignedDelta,
  computeWeightedAverageBuyPrice,
} from '../src/modules/inventory/inventory.math';

test('computeSignedDelta signs movement types accurately', () => {
  assert.equal(computeSignedDelta(MovementType.INBOUND, 10), 10);
  assert.equal(computeSignedDelta(MovementType.RETURN, 3), 3);
  assert.equal(computeSignedDelta(MovementType.OUTBOUND, 4), -4);
  assert.equal(computeSignedDelta(MovementType.DAMAGED, 2), -2);
  assert.equal(computeSignedDelta(MovementType.ADJUSTMENT, -5), -5);
  assert.equal(computeSignedDelta(MovementType.ADJUSTMENT, 5), 5);
});

test('computeWeightedAverageBuyPrice handles positive and non-positive stock', () => {
  assert.equal(computeWeightedAverageBuyPrice(10, 100, 10, 120), 110);
  assert.equal(computeWeightedAverageBuyPrice(0, 100, 5, 80), 80);
  assert.equal(computeWeightedAverageBuyPrice(-2, 100, 5, 95), 95);
});

test('assertStockFloor blocks negative stock unless allowed', () => {
  assert.equal(assertStockFloor(10, -4, false), 6);
  assert.equal(assertStockFloor(2, -5, true), -3);
  assert.throws(() => assertStockFloor(2, -5, false), /Insufficient stock/);
});
