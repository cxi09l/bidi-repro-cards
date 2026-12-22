import { MAX_POINTS, MAX_IMAGE_BYTES, SAMPLE, validation, analyze, markdown, rasterMime } from './core.js';

const en = {
  skip:'Skip to workspace', private:'Runs on your device', category:'UNICODE WORKBENCH', head1:'Reproduce mixed-direction text',
  intro:'Compare how one line renders in the browser and terminal. Export the exact UTF-8 bytes and ready-to-paste Markdown for a reproducible bug report.',
  sourceHead:'Source line', sourceHint:'Paste one line exactly as it appeared.', fixture:'Literal fixture', sample:'Load example', limit:'One line · up to 280 code points',
  base:'Browser base direction', auto:'Auto', shot:'Terminal screenshot', optional:'Optional', choose:'Choose image', remove:'Remove',
  shotHint:'PNG, JPEG or WebP up to 8 MB. Crop out anything private.', evidenceHead:'Compare the evidence', evidenceHint:'Same source, a separate visual reference.',
  browser:'Browser reference', overflow:'Scroll sideways to see the full line', terminal:'Terminal evidence', terminalEmpty:'No screenshot yet. Add one to document what the terminal showed.', points:'Code points', bytes:'UTF-8 bytes', controls:'Bidi controls',
  inspect:'Inspect bytes and characters', hex:'UTF-8 in hex', escaped:'ASCII-escaped source (JSON)', order:'Characters in source order', empty:'Paste a valid line to inspect it.',
  reference:'A browser view is a reference, not the expected output for every terminal.', exportHead:'Take it to an issue', exportHint:'Copy the Markdown. Add the PNG card for the visual comparison or the UTF-8 file for byte-exact repros.',
  copy:'Copy Markdown', png:'Save PNG card', txt:'Save UTF-8', footer:'No account, no upload, no saved input. Check your exports before sharing.',
  dialogTitle:'Bug report Markdown', close:'Close', copyManually:'Clipboard unavailable. Select and copy the report below.',
  placeholder:'Paste one mixed-direction line', renderPlaceholder:'Your line will appear here.',
  multiline:'Use one line only. Line breaks are not removed for you.', tooLong:'Use up to 280 code points. Text is not truncated for you.', invalidUnicode:'This text contains an invalid Unicode surrogate.',
  fileSize:'Choose an image no larger than 8 MB.', fileType:'Choose a valid PNG, JPEG or WebP image.', fileDimensions:'Choose a screenshot no larger than 12 megapixels and 8,192 pixels on either side.',
  copied:'Markdown copied. Review it before posting.', pngReady:'PNG card generated. Review it before sharing.', txtReady:'UTF-8 file generated without a trailing newline.', cardError:'Could not generate the card. You can still copy the Markdown and save the UTF-8 file.',
  renderedLabel:'Rendered browser text (scroll for a long line)', screenshotAlt:'Terminal screenshot you selected', statLabel:'Fixture statistics',
  canvasTitle:'Mixed-direction text repro', canvasTerminal:'Terminal screenshot', canvasNone:'No terminal screenshot attached.', canvasLong:'Line too wide for the card. See the literal fixture or UTF-8 file.', canvasFoot:'Browser reference, not a ruling on terminal output.',
};
const ar = {
  skip:'انتقل إلى مساحة العمل', private:'يعمل على جهازك', category:'مساحة عمل يونيكود', head1:'إعادة إنتاج مشاكل اتجاه النص',
  intro:'قارن عرض سطر واحد بين المتصفح والطرفية. صدّر بايتات UTF-8 كما هي وانسخ بلاغ Markdown قابلًا لإعادة الإنتاج.',
  sourceHead:'السطر الأصلي', sourceHint:'الصق السطر كما ظهر لك، بدون تعديل.', fixture:'النص الأصلي', sample:'جرّب مثالًا', limit:'سطر واحد · حتى ٢٨٠ نقطة ترميز',
  base:'الاتجاه الأساسي في المتصفح', auto:'تلقائي', shot:'لقطة الطرفية', optional:'اختياري', choose:'اختر صورة', remove:'إزالة',
  shotHint:'PNG أو JPEG أو WebP حتى ٨ م.ب. قص أي معلومات خاصة قبل الإرفاق.', evidenceHead:'قارن النتيجة', evidenceHint:'نفس النص، بطريقة عرض مختلفة.',
  browser:'مرجع المتصفح', overflow:'مرّر أفقيًا لرؤية السطر كاملًا', terminal:'لقطة الطرفية', terminalEmpty:'ما فيه لقطة مرفقة. أضف لقطة توضح كيف ظهر النص في الطرفية.', points:'نقاط الترميز', bytes:'بايتات UTF-8', controls:'علامات الاتجاه',
  inspect:'افحص البايتات والمحارف', hex:'بايتات UTF-8 بالنظام الست عشري', escaped:'تمثيل النص المهروب (JSON)', order:'المحارف حسب ترتيبها الأصلي', empty:'الصق سطرًا صالحًا لعرض التفاصيل.',
  reference:'عرض المتصفح مرجع للمقارنة، وليس النتيجة المتوقعة في كل طرفية.', exportHead:'جهّز البلاغ', exportHint:'انسخ Markdown، وأرفق بطاقة PNG للمقارنة أو ملف UTF-8 لإعادة إنتاج المشكلة بالبايتات نفسها.',
  copy:'نسخ Markdown', png:'حفظ بطاقة PNG', txt:'حفظ UTF-8', footer:'بدون حساب أو رفع أو تخزين للمدخلات. راجع الملفات قبل المشاركة.',
  dialogTitle:'البلاغ بصيغة Markdown', close:'إغلاق', copyManually:'النسخ التلقائي غير متاح. حدّد نص البلاغ أدناه وانسخه.',
  placeholder:'الصق سطرًا يجمع أكثر من اتجاه', renderPlaceholder:'يظهر سطرك هنا.',
  multiline:'استخدم سطرًا واحدًا. الأداة ما تحذف فواصل الأسطر.', tooLong:'الحد ٢٨٠ نقطة ترميز. الأداة ما تقص النص الطويل.', invalidUnicode:'النص يحتوي على وحدة ترميز يونيكود غير صالحة.',
  fileSize:'اختر صورة حجمها ٨ م.ب أو أقل.', fileType:'اختر صورة صالحة بصيغة PNG أو JPEG أو WebP.', fileDimensions:'اختر لقطة لا تتجاوز ١٢ ميغابكسل و٨١٩٢ بكسل على أي ضلع.',
  copied:'تم نسخ Markdown. راجعه قبل النشر.', pngReady:'البطاقة جاهزة. راجعها قبل المشاركة.', txtReady:'ملف UTF-8 جاهز بدون فاصل سطر في آخره.', cardError:'تعذّر إنشاء البطاقة. تقدر تنسخ Markdown وتحفظ ملف UTF-8.',
  renderedLabel:'النص المعروض في المتصفح (مرّر أفقيًا إذا كان طويلًا)', screenshotAlt:'لقطة الطرفية التي اخترتها', statLabel:'إحصاءات السطر',
  canvasTitle:'بلاغ عن اتجاه النص المختلط', canvasTerminal:'لقطة الطرفية', canvasNone:'ما فيه لقطة طرفية مرفقة.', canvasLong:'السطر أطول من عرض البطاقة. راجع النص الأصلي أو ملف UTF-8.', canvasFoot:'عرض المتصفح للمقارنة فقط، وليس حكمًا على عرض الطرفية.',
};

const $ = id => document.getElementById(id);
const fixture = $('fixture');
const reference = $('browser-line');
const screenshot = $('terminal-image');
const file = $('shot-file');
const statLabels = document.querySelector('.facts');
const dialog = $('copy-dialog');
const statNumbers = { points: $('points'), bytes: $('byte-count'), controls: $('controls-count') };
let lang = /^ar(?:-|$)/i.test(navigator.language) ? 'ar' : 'en';
let t = en;
let mode = 'auto';
let computed = 'ltr';
let analysis = null;
let attachment = null;
let imageRequest = 0;
let fixtureError = '';
let fileError = '';
let exportStatus = '';
let exporting = false;

function setLang(next) {
  lang = next;
  t = lang === 'ar' ? ar : en;
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const button = $('language');
  button.lang = lang === 'ar' ? 'en' : 'ar';
  button.dir = lang === 'ar' ? 'ltr' : 'rtl';
  button.textContent = lang === 'ar' ? 'English' : 'العربية';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; });
  fixture.placeholder = t.placeholder;
  reference.setAttribute('aria-label', t.renderedLabel);
  statLabels.setAttribute('aria-label', t.statLabel);
  screenshot.alt = t.screenshotAlt;
  update();
}

function writeError(id, key) {
  const el = $(id);
  el.textContent = key ? t[key] : '';
  el.hidden = !key;
}

function paintStatus() { $('status').textContent = exportStatus ? t[exportStatus] : ''; }

function showOverflowHint() {
  $('overflow-hint').hidden = !analysis || reference.scrollWidth <= reference.parentElement.clientWidth;
}
new ResizeObserver(showOverflowHint).observe(reference.parentElement);
new ResizeObserver(showOverflowHint).observe(reference);

function update() {
  const verdict = validation(fixture.value);
  analysis = verdict === 'ok' ? analyze(fixture.value) : null;
  const empty = !analysis;
  const scroller = reference.parentElement;
  reference.classList.toggle('is-empty', empty);
  reference.setAttribute('dir', empty ? document.documentElement.dir : mode);
  reference.textContent = empty ? t.renderPlaceholder : fixture.value;
  computed = empty ? 'ltr' : getComputedStyle(reference).direction;
  scroller.dir = empty ? document.documentElement.dir : computed;
  scroller.scrollLeft = 0;
  showOverflowHint();
  $('direction-tag').textContent = mode === 'auto' && !empty ? `AUTO / ${computed.toUpperCase()}` : mode.toUpperCase();
  const used = analysis?.rows.length ?? 0;
  $('counter').textContent = verdict === 'tooLong' ? `> ${MAX_POINTS}` : (verdict === 'ok' || verdict === 'empty' ? `${used} / ${MAX_POINTS}` : '—');
  statNumbers.points.textContent = empty ? '—' : used;
  statNumbers.bytes.textContent = empty ? '—' : analysis.bytes.length;
  statNumbers.controls.textContent = empty ? '—' : analysis.controls;
  $('inspect-content').hidden = empty;
  $('inspect-empty').hidden = !empty;
  $('hex').textContent = analysis?.hex ?? '';
  $('escape').textContent = analysis?.escaped ?? '';
  const chars = document.createDocumentFragment();
  for (const row of analysis?.rows ?? []) {
    const tile = document.createElement('span');
    const glyph = document.createElement('b');
    const code = document.createElement('span');
    tile.className = row.control ? 'char control' : 'char';
    glyph.dir = 'auto';
    glyph.textContent = row.label || row.char;
    code.textContent = row.code;
    tile.append(glyph, code);
    chars.append(tile);
  }
  $('characters').replaceChildren(chars);
  $('copy').disabled = $('txt').disabled = empty;
  $('png').disabled = empty || exporting;
  const error = fixtureError || (!['empty', 'ok'].includes(verdict) ? verdict : '');
  if (error) fixture.setAttribute('aria-invalid', 'true'); else fixture.removeAttribute('aria-invalid');
  writeError('fixture-error', error);
  writeError('shot-error', fileError);
  paintStatus();
}

function onEdit() { fixtureError = ''; exportStatus = ''; update(); }
function putPasted(value) {
  const start = fixture.selectionStart;
  const end = fixture.selectionEnd;
  const next = fixture.value.slice(0, start) + value + fixture.value.slice(end);
  // Also check the pasted line itself before the native control normalizes CR.
  const verdict = validation(next);
  if (verdict !== 'ok' && verdict !== 'empty') {
    fixtureError = verdict;
    update();
    return;
  }
  fixture.setRangeText(value, start, end, 'end');
  onEdit();
}

fixture.addEventListener('input', onEdit);
fixture.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  fixtureError = 'multiline';
  update();
});
fixture.addEventListener('paste', e => {
  if (!e.clipboardData) return;
  const value = e.clipboardData.getData('text/plain');
  e.preventDefault();
  if (value) putPasted(value);
});
fixture.addEventListener('drop', e => {
  if (!e.dataTransfer?.types.includes('text/plain')) return;
  e.preventDefault();
  putPasted(e.dataTransfer.getData('text/plain'));
});
$('language').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
$('sample').addEventListener('click', () => {
  fixture.value = SAMPLE;
  mode = 'auto';
  document.querySelector('[name=direction][value=auto]').checked = true;
  onEdit();
  fixture.focus();
  fixture.setSelectionRange(0, SAMPLE.length);
});
document.querySelectorAll('[name=direction]').forEach(radio => radio.addEventListener('change', e => { mode = e.target.value; exportStatus = ''; update(); }));

function release(url) { if (url) URL.revokeObjectURL(url); }
function showAttachment() {
  $('attached').hidden = !attachment;
  $('attached-name').textContent = attachment?.name ?? '';
  $('terminal-empty').hidden = Boolean(attachment);
  screenshot.hidden = !attachment;
  if (attachment) screenshot.src = attachment.url; else screenshot.removeAttribute('src');
}
function clearAttachment() {
  imageRequest++;
  release(attachment?.url);
  attachment = null;
  file.value = '';
  fileError = '';
  exportStatus = '';
  showAttachment();
  writeError('shot-error', '');
  paintStatus();
}
$('remove').addEventListener('click', () => { clearAttachment(); file.focus(); });
file.addEventListener('change', async () => {
  const selected = file.files?.[0];
  if (!selected) return;
  const request = ++imageRequest;
  file.value = '';
  fileError = '';
  writeError('shot-error', '');
  let url = '';
  let problem = '';
  try {
    if (selected.size > MAX_IMAGE_BYTES) problem = 'fileSize';
    if (!problem) {
      const mime = rasterMime(new Uint8Array(await selected.slice(0, 12).arrayBuffer()));
      if (!mime) problem = 'fileType';
      else if (request === imageRequest) {
        url = URL.createObjectURL(new Blob([selected], { type: mime }));
        const img = new Image();
        img.src = url;
        await img.decode();
        if (img.naturalWidth > 8192 || img.naturalHeight > 8192 || img.naturalWidth * img.naturalHeight > 12_000_000) problem = 'fileDimensions';
        else if (request === imageRequest) {
          release(attachment?.url);
          attachment = { name: selected.name, url, img };
          url = '';
          showAttachment();
          exportStatus = '';
          paintStatus();
        }
      }
    }
  } catch { problem = 'fileType'; }
  finally {
    release(url);
    if (request === imageRequest) { fileError = problem; writeError('shot-error', fileError); }
  }
});

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.hidden = true;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => release(url), 60_000);
}

$('txt').addEventListener('click', () => {
  if (!analysis) return;
  download(new Blob([analysis.bytes], { type:'text/plain;charset=utf-8' }), 'bidi-fixture.txt');
  exportStatus = 'txtReady'; paintStatus();
});
$('copy').addEventListener('click', async () => {
  if (!analysis) return;
  const body = markdown(fixture.value, analysis, mode, computed, Boolean(attachment), lang === 'ar');
  try {
    await navigator.clipboard.writeText(body);
    exportStatus = 'copied'; paintStatus();
  } catch {
    $('markdown').value = body;
    if (!dialog.open) dialog.showModal();
    $('markdown').focus();
    $('markdown').select();
  }
});
$('close-dialog').addEventListener('click', () => dialog.close());

async function renderCard(snap) {
  await document.fonts.ready;
  const { img, value, requested, resolved, messages, data, locale } = snap;
  const rtl = locale === 'ar';
  const width = 980;
  const space = 36;
  const maxShotWidth = width - space * 2 - 24;
  const ratio = img ? Math.min(maxShotWidth / img.naturalWidth, 720 / img.naturalHeight, 2) : 0;
  const imageWidth = img ? Math.round(img.naturalWidth * ratio) : 0;
  const imageHeight = img ? Math.round(img.naturalHeight * ratio) : 34;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = 333 + imageHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const uiFont = size => `700 ${size}px Plex, Manrope, system-ui, sans-serif`;
  const monoFont = size => `500 ${size}px ui-monospace, Consolas, monospace`;
  const uiDir = rtl ? 'rtl' : 'ltr';
  const rounded = (x,y,w,h,r,color) => { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fillStyle=color; ctx.fill(); };
  const text = (str, x, y, opt = {}) => {
    ctx.font = opt.font ?? uiFont(18);
    ctx.textAlign = opt.align ?? 'start';
    ctx.direction = opt.dir ?? uiDir;
    ctx.fillStyle = opt.color ?? '#18202a';
    ctx.fillText(str, x, y);
  };
  rounded(0, 0, width, canvas.height, 0, '#f4f6f8');
  const start = rtl ? width - space : space;
  const inset = rtl ? start - 16 : start + 16;
  text('BIDI REPRO CARDS', space, 37, { font: monoFont(15), dir:'ltr', color:'#316864' });
  text(messages.canvasTitle, start, 84, { font:uiFont(33) });
  rounded(space, 104, width - space * 2, 109, 7, '#12181d');
  text(messages.browser, inset, 132, { color:'#a5e2d7' });
  text(requested === 'auto' ? `AUTO / ${resolved.toUpperCase()}` : requested.toUpperCase(), rtl ? space + 16 : width-space-16, 132, { font:monoFont(15), dir:'ltr', align:rtl ? 'left' : 'right', color:'#a5e2d7' });
  ctx.font = monoFont(25);
  // Canvas collapses tabs and some other whitespace; leave such fixtures to
  // the live DOM and byte-exact file instead of presenting a false picture.
  if (/\t|[\u0000-\u0008\u000E-\u001F]/u.test(value) || ctx.measureText(value).width > width - (space + 16) * 2) {
    text(/[\u0000-\u001F]/u.test(value) ? (rtl ? 'يتضمن السطر محارف طرفية خاصة. راجع العرض المباشر أو ملف UTF-8.' : 'Special terminal characters. See the live reference or UTF-8 file.') : messages.canvasLong, inset, 178, {color:'#f0f4f6'});
  } else {
    text(value, resolved === 'rtl' ? width-space-16 : space+16, 178, { font:monoFont(25), dir:resolved, color:'#f0f4f6' });
  }
  text(messages.canvasTerminal, start, 240);
  rounded(space, 252, width - 2 * space, imageHeight + 18, 7, '#e5e9ec');
  if (img) ctx.drawImage(img, Math.round((width - imageWidth) / 2), 261, imageWidth, imageHeight);
  else text(messages.canvasNone, inset, 282, {color:'#47535e'});
  text(`${data.rows.length} CP  /  ${data.bytes.length} UTF-8  /  ${data.controls} BIDI CTRL`, space, 295 + imageHeight, { font:monoFont(13), dir:'ltr', color:'#316864' });
  text(messages.canvasFoot, start, 315 + imageHeight, { font:uiFont(15), color:'#47535e' });
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png'));
}

$('png').addEventListener('click', async () => {
  if (!analysis || exporting) return;
  const snap = { value:fixture.value, data:analysis, messages:t, locale:lang, requested:mode, resolved:computed, img:attachment?.img };
  exporting = true; $('png').disabled = true;
  try {
    download(await renderCard(snap), 'bidi-repro-card.png');
    exportStatus = 'pngReady';
  } catch { exportStatus = 'cardError'; }
  finally { exporting = false; $('png').disabled = !analysis; paintStatus(); }
});

fixture.value = SAMPLE;
setLang(lang);
