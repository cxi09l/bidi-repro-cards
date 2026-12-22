# Bidi Repro Cards

A local browser workbench for filing reproducible bugs about mixed-direction text. Give the maintainer the literal line, its exact UTF-8 bytes, and a visual reference they can compare with your terminal.

[Try the web app](https://cxi09l.github.io/bidi-repro-cards/) · [العربية](#العربية) · [Sample fixture](examples/mixed-order.txt) · [Run locally](#run-locally) · [15-second demo](docs/demo.mp4)

![Bidi Repro Cards showing the source line on the left and the browser reference on the right](docs/workbench.webp)

[See a real comparison card](docs/example-card.png) showing XFCE Terminal and the same UTF-8 fixture in the browser.

## Make a repro

1. Paste one line, including any spaces or invisible direction marks. The example mixes Arabic, parentheses, digits and `SAR`.
2. Compare the browser's **Auto**, **LTR** and **RTL** base directions. Attach a terminal screenshot if you have one. Crop out secrets, paths or other private details first.
3. Open **Inspect bytes and characters** to see UTF-8 hex, ASCII-escaped JSON and code points in their original order. The count is code points, not user-perceived characters.
4. Copy the Markdown into a bug report. Fill in the terminal name/version, OS, font, command, expected output and actual output. If useful, attach the PNG and the `.txt` file. The `.txt` contains exactly the fixture's UTF-8 bytes, with no added BOM or newline.

The live preview uses the current browser's direction rules and fonts. It is a reference, not a terminal emulator, linter, or verdict about the correct rendering. The PNG uses browser canvas and downscales attached images. For lines that are too wide or contain special terminal characters, it points to the live reference and fixture instead of drawing misleading output. Markdown hosts may change how the literal block looks; use the byte dump, escaped JSON, or `.txt` for exact reproduction. A real example of why terminal behavior can differ: [Glow #923](https://github.com/charmbracelet/glow/pull/923).

### Scope and privacy

- One line, up to 280 Unicode code points. No normalization, trimming, or silent truncation. The tool preserves the Unicode string it receives from your browser, not an original file's unknown encoding.
- Optional screenshot: PNG, JPEG or WebP, up to 8 MB, 12 megapixels and 8,192 pixels per side. No SVG or other document types.
- No account, analytics, uploads, remote APIs, or saved input. The hosted version loads only static assets from its own origin. Image decoding and all processing happen in your browser. Review everything you export before posting it publicly.

## Run locally

Use Node.js 22 or later. The app has no runtime dependencies or build step.

```sh
npm start
```

Open `http://127.0.0.1:4173`. To build a self-contained file you can open in a desktop browser without a server:

```sh
npm run offline
# Open preview/Bidi-Repro-Cards.html in the browser itself, not in a file viewer.
```

For a static host, deploy `index.html`, `style.css`, `app.js`, `core.js`, and `assets/` with JavaScript modules served as JavaScript. The site uses relative URLs, so a repository subpath works. `.nojekyll` is included for GitHub Pages. No environment variables, secrets, or API keys are needed.

### Tests

```sh
npm test
npm ci
npx playwright install chromium firefox
npm run test:browser
```

The browser suite exercises paste validation, keyboard direction changes, image attachment and removal, PNG and exact-text downloads, copying and the manual clipboard fallback, both UI languages, and desktop/mobile widths. It also checks for unexpected network requests and runs an automated accessibility scan. For WebKit, install the corresponding Playwright browser and dependencies, then use `TEST_ENGINES=webkit npm run test:browser`.

## العربية

أداة تجهّز بلاغًا يمكن إعادة إنتاجه لما يتغيّر ترتيب النص العربي مع الإنجليزي أو الأرقام في الطرفية. تعطيك السطر الأصلي والبايتات كما هي، مع عرض مرجعي من المتصفح.

1. الصق السطر كما ظهر لك، بما فيه المسافات وعلامات الاتجاه المخفية. استخدم «جرّب مثالًا» لتجربة الأداة.
2. بدّل اتجاه العرض بين تلقائي وLTR وRTL. أرفق لقطة من الطرفية إذا كانت عندك، واقص أي بيانات خاصة منها أولًا.
3. افتح «افحص البايتات والمحارف» لرؤية بايتات UTF-8، وتمثيل JSON المهروب، والمحارف بترتيبها الأصلي.
4. انسخ Markdown للبلاغ وأضف اسم الطرفية وإصدارها، ونظام التشغيل والخط والأمر، والنتيجة المتوقعة والفعلية. أرفق بطاقة PNG للمقارنة أو ملف UTF-8 لإعادة إنتاج البايتات نفسها.

العرض في المتصفح للمقارنة فقط. الأداة ما تحاكي الطرفية ولا تحكم على عرضها. البطاقة تصغّر الصور، وتوجّهك إلى العرض المباشر أو ملف UTF-8 إذا كان السطر طويلًا أو فيه محارف طرفية خاصة. إذا اختلف عرض النص في البلاغ، استخدم الملف أو البايتات أو JSON لإعادة الإنتاج.

- سطر واحد حتى ٢٨٠ نقطة ترميز. الأداة ما تغيّر ترتيب النص المخزّن، ولا تزيل المسافات أو تضيف فاصل سطر للملف.
- اللقطة اختيارية: PNG أو JPEG أو WebP حتى ٨ م.ب و١٢ ميغابكسل، وألا يتجاوز طول أي ضلع ٨١٩٢ بكسل.
- بدون حساب أو رفع أو تتبّع أو حفظ للمدخلات. راجع ملفاتك قبل نشرها.
- للتشغيل على جهازك: `npm start` مع Node.js 22 أو أحدث، ثم افتح `http://127.0.0.1:4173`. لنسخة HTML مستقلة: `npm run offline`.

## License

App code: [MIT](LICENSE). Bundled [Manrope](assets/OFL-Manrope.txt) and [IBM Plex Sans Arabic](assets/OFL-IBM-Plex.txt) fonts retain their SIL Open Font Licenses.
