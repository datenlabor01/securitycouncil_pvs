import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTerms, pdfLink, DEFAULT_PRESETS } from '../lib/keywords.ts';

test('10 default sections exist and can be parsed', () => {
  assert.equal(DEFAULT_PRESETS.length, 10);
  for (const preset of DEFAULT_PRESETS) assert.ok(parseTerms(preset.terms).length >= 3);
});
test('comma separated terms may contain whitespace', () => {
  assert.deepEqual(parseTerms('humanitarian access, ceasefire, peace process'), ['humanitarian access', 'ceasefire', 'peace process']);
});
test('exact phrases and standalone term without commas', () => {
  assert.deepEqual(parseTerms('"humanitarian access" ceasefire'), ['humanitarian access', 'ceasefire']);
});
test('deduplicate case insensitive words', () => {
  assert.deepEqual(parseTerms('Peace, peace, "civilian protection"'), ['Peace', 'civilian protection']);
});
test('malformed quotes rejected', () => {
  assert.throws(() => parseTerms('"unclosed'), /Close the quotation/);
});
test('search term count constrained', () => {
  assert.throws(() => parseTerms(Array.from({length:13}, (_,i)=>`term${i}`).join(',')), /no more than 12/);
});
test('standard PV links to UN viewer direct file', () => {
  assert.equal(pdfLink('S/PV.9842', 3), 'https://docs.un.org/en/S/PV.9842?direct=true#page=3');
});
test('resumption symbols do not silently point to regular PV', () => {
  assert.match(pdfLink('S/PV.9841 (Resumption 1)', 2), /^https:\/\/digitallibrary\.un\.org\/search\?/);
});
