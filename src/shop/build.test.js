import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// Shopify serves entries as shop.js?v=…, so importing ./shop.js from a chunk would run the whole script twice.
test('no built piece imports an entry file', () => {
  const files = globSync('assets/chunk-*.js');
  assert.ok(files.length);
  for (const file of files) assert.doesNotMatch(readFileSync(file, 'utf8'), /["'`]\.\/(shop|stage)\.js["'`]/, file);
});
