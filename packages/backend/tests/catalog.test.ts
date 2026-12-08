import test from 'node:test';
import assert from 'node:assert/strict';
import { ItemType } from '@vyaparflow/shared-types';
import { buildSkuCandidate } from '../src/modules/catalog/catalog.service';

test('buildSkuCandidate generates formatted SKU for PRODUCT and SERVICE', () => {
  const productSku = buildSkuCandidate(ItemType.PRODUCT, 'Cold Brew');
  assert.match(productSku, /^PRD-COL-[0-9A-F]{4}$/);

  const serviceSku = buildSkuCandidate(ItemType.SERVICE, 'Repair');
  assert.match(serviceSku, /^SRV-REP-[0-9A-F]{4}$/);

  const shortSku = buildSkuCandidate(ItemType.PRODUCT, 'A');
  assert.match(shortSku, /^PRD-AXX-[0-9A-F]{4}$/);
});
