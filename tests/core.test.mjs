import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { analyze, validation, markdown, rasterMime, SAMPLE, MAX_POINTS } from '../core.js';

test('sample fixture is checked in byte-for-byte with no trailing newline', async () => {
  assert.deepEqual(await readFile(new URL('../examples/mixed-order.txt', import.meta.url)), Buffer.from(SAMPLE, 'utf8'));
  assert.equal(validation(SAMPLE), 'ok');
  assert.equal(analyze(SAMPLE).controls, 0);
});
test('logical order and exact bytes are kept, including surrounding whitespace and combining marks', () => {
  const input = '  س\u064e🧪\t';
  const out = analyze(input);
  assert.deepEqual(out.rows.map(({ char }) => char), [' ', ' ', 'س', '\u064e', '🧪', '\t']);
  assert.equal(out.hex, '20 20 D8 B3 D9 8E F0 9F A7 AA 09');
  assert.equal(out.rows[4].code, 'U+1F9EA');
  assert.match(out.escaped, /\\uD83E\\uDDEA/);
  assert.equal(JSON.parse(out.escaped), input);
  assert.equal(new TextDecoder().decode(out.bytes), input);
});
test('does not normalize composed and decomposed text', () => {
  assert.equal(analyze('é').hex, 'C3 A9');
  assert.equal(analyze('e\u0301').hex, '65 CC 81');
});
test('counts exactly the twelve Unicode Bidi_Control code points', () => {
  const controls = '\u061c\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069';
  const out = analyze(controls + '\u200d\ufeff');
  assert.equal(out.controls, 12);
  assert.deepEqual(out.rows.slice(0, 12).map(x => x.label), ['ALM','LRM','RLM','LRE','RLE','PDF','LRO','RLO','LRI','RLI','FSI','PDI']);
  assert.equal(out.rows[12].control, false);
  assert.equal(out.rows[13].control, false);
});
test('rejects line separators, unpaired surrogates, and oversized fixtures without rewriting', () => {
  for (const c of ['\r','\n','\r\n','\v','\f','\u0085','\u2028','\u2029']) assert.equal(validation('a'+c+'b'), 'multiline');
  assert.equal(validation(''), 'empty');
  assert.equal(validation('\uD800'), 'invalidUnicode');
  assert.equal(validation('\uDC00'), 'invalidUnicode');
  assert.equal(validation('🧪'.repeat(MAX_POINTS)), 'ok');
  assert.equal(validation('🧪'.repeat(MAX_POINTS + 1)), 'tooLong');
  assert.throws(() => analyze('a\nb'));
});
test('preserves a literal fixture even with fence characters, HTML-looking text and spaces', () => {
  const s = ' ~~~~ <span>ع</span> ```  ';
  const out = markdown(s, analyze(s), 'auto', 'rtl', true);
  assert.ok(out.includes(`~~~~~\n${s}\n~~~~~`));
  assert.ok(out.includes('`AUTO → RTL`'));
  assert.ok(out.includes('Attach the PNG card'));
  assert.match(markdown(s, analyze(s), 'ltr', 'ltr', false, true), /إعادة إنتاج/);
  assert.ok(!markdown(s, analyze(s), 'ltr', 'ltr', false).includes('Visual evidence'));
});
test('accepts only supported raster signatures', () => {
  const b = bytes => Uint8Array.from(bytes);
  assert.equal(rasterMime(b([137,80,78,71,13,10,26,10])), 'image/png');
  assert.equal(rasterMime(b([255,216,255])), 'image/jpeg');
  assert.equal(rasterMime(new TextEncoder().encode('RIFFabcdWEBP')), 'image/webp');
  assert.equal(rasterMime(new TextEncoder().encode('RIFFabcdNOPE')), '');
  assert.equal(rasterMime(b([137,80,78,71])), '');
  assert.equal(rasterMime(new TextEncoder().encode('<svg/>')), '');
});
