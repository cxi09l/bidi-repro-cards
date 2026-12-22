export const MAX_POINTS = 280;
export const MAX_IMAGE_BYTES = 8_000_000;
export const SAMPLE = 'طلب (#42) بـ 49 SAR!';
const controlNames = {
  0x061c: 'ALM', 0x200e: 'LRM', 0x200f: 'RLM', 0x202a: 'LRE', 0x202b: 'RLE',
  0x202c: 'PDF', 0x202d: 'LRO', 0x202e: 'RLO', 0x2066: 'LRI', 0x2067: 'RLI',
  0x2068: 'FSI', 0x2069: 'PDI',
};
const known = { 0: 'NUL', 9: 'TAB', 32: 'SP', 0xa0: 'NBSP', 0x200b: 'ZWSP', 0x200c: 'ZWNJ', 0x200d: 'ZWJ', 0x2060: 'WJ', 0xfeff: 'BOM', ...controlNames };
const asciiHex = (n, width) => n.toString(16).toUpperCase().padStart(width, '0');

export function validation(value) {
  if (!value) return 'empty';
  // Reject instead of normalizing. Actual CR characters arriving on paste are
  // caught before the textarea has a chance to normalize its line endings.
  if (/[\r\n\v\f\u0085\u2028\u2029]/u.test(value)) return 'multiline';
  if (/[\uD800-\uDFFF]/u.test(value)) return 'invalidUnicode';
  let size = 0;
  for (const _ of value) if (++size > MAX_POINTS) return 'tooLong';
  return 'ok';
}

export function analyze(value) {
  if (validation(value) !== 'ok') throw new TypeError('Expected a valid single line');
  const bytes = new TextEncoder().encode(value);
  const rows = Array.from(value, char => {
    const point = char.codePointAt(0);
    const invisible = /[\p{C}\p{Z}\p{M}\p{Default_Ignorable_Code_Point}]/u.test(char);
    return { char, code: 'U+' + asciiHex(point, 4), label: known[point] ?? (invisible ? '·' : ''), control: Object.hasOwn(controlNames, point) };
  });
  const escaped = JSON.stringify(value).replace(/[^\x20-\x7E]/g, unit => '\\u' + asciiHex(unit.charCodeAt(0), 4));
  return { bytes, hex: Array.from(bytes, b => asciiHex(b, 2)).join(' '), escaped, rows, controls: rows.filter(row => row.control).length };
}

function fenced(value, language = '') {
  const size = Math.max(3, ...Array.from(value.matchAll(/~+/g), match => match[0].length + 1));
  const fence = '~'.repeat(size);
  return `${fence}${language}\n${value}\n${fence}`;
}

export function markdown(value, analysis, dir, resolved, hasImage, arabic = false) {
  const [title, setup, reproduce, literal, escaped, bytes, expected, observed, evidence, details, step, screenshot, browser] = arabic
    ? ['إعادة إنتاج مشكلة اتجاه النص', 'البيئة', 'خطوات إعادة الإنتاج', 'النص الأصلي', 'النص المهروب (JSON)', 'بايتات UTF-8', 'النتيجة المتوقعة', 'النتيجة الفعلية', 'الصورة', 'اسم وإصدار الطرفية، نظام التشغيل، الخط، والأمر المستخدم:', 'انسخ السطر الأصلي أو افتح ملف UTF-8 المرفق واعرضه في الطرفية.', 'أرفق بطاقة PNG لتوضيح الفرق بين الطرفية والمتصفح.', 'اتجاه مرجع المتصفح']
    : ['Mixed-direction text repro', 'Environment', 'Steps to reproduce', 'Literal fixture', 'ASCII-escaped fixture (JSON)', 'UTF-8 bytes', 'Expected behavior', 'Actual behavior', 'Visual evidence', 'Terminal and version, OS, font, and command:', 'Paste the literal line, or use the attached UTF-8 file, and render it in the terminal.', 'Attach the PNG card to show the browser reference next to the terminal capture.', 'Browser reference direction'];
  const note = arabic ? 'السطر في ملف UTF-8 لا ينتهي بمحرف سطر جديد. قد يغيّر عرض Markdown المسافات أو اتجاه النص.' : 'The UTF-8 file has no trailing newline. Markdown rendering may change whitespace or text direction.';
  return [`## ${title}`, `### ${setup}\n${details}`, `### ${reproduce}\n1. ${step}\n2. ${browser}: \`${dir.toUpperCase()}${dir === 'auto' ? ` → ${resolved.toUpperCase()}` : ''}\`.`, `### ${literal}\n${fenced(value)}\n${note}`, `### ${escaped}\n${fenced(analysis.escaped, 'json')}`, `### ${bytes}\n${fenced(analysis.hex)}`, `### ${expected}`, `### ${observed}`, ...(hasImage ? [`### ${evidence}\n${screenshot}`] : [])].join('\n\n') + '\n';
}

export function rasterMime(bytes) {
  const starts = (...prefix) => prefix.every((n, i) => bytes[i] === n);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return '';
}
