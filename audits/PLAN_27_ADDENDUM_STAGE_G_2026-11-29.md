# נספח מפות — שלב G: הקרנת GID ב-DOM/HTML + מיזוג תיקוני W-8/font-subset/pipeline (29.11.2026, המשך ב')

**ענף:** `fix/pdf-header-baseline-20261127` · **בסיס:** `a3a8993` (Stage G 1/6 — glyph-outlines) מעל `3f987f1` · **מסמך אב:** `audits/PLAN_27_RESIDUE_AND_CAPABILITY_MAPS_2026-11-27.md` + נספח ביקורת 29.11 §7

## 1. מה נסגר בסשן זה

### 1.1 TYP-SHAPING-01 שלב G חלקים 2–4 — **החסם המרכזי של DOM/HTML נסגר**
המקרין הקנוני (`pagemodel-dom-renderer.js`) מצייר במצב shaped ‏GID-ים ומיקומים מה-PageModel — **ב-DOM החי וב-HTML העצמאי כאחד** — `textContent` אינו עוד הדיו של מילים מעוצבות:
- `appendShapedWord`: מתארי גליף (SVG `<path>`) מ-`outlineSourceFor` — **אותה מתמטיקה כמו `emitShapedWord` ב-PDF** (שלב F): סגמנטים בסדר חזותי (UAX#9 L2), היפוך ריצת RTL, סקאלה = רוחב-המודל ÷ סך-יחידות (אין מקור מדידה שני), מיקום פר-גליף מהתקדמויות + היסטי x/y של ה-shaping.
- שכבת-טקסט שקופה (`span.w-text`, `color:transparent`) שומרת בחירה/העתקה/נגישות — כמו ToUnicode/ActualText ב-PDF, בהיפוך (חוזה §8.2).
- גופן/גליף חסר ⇒ **נפילה מאובחנת** (`data-shaped-ink="fallback"` + `pmr-shaped-*` עם fontId/סיבה) — לא שקטה; חריגת ספק נתפסת ומדווחת (`provider-threw`).
- **ספק גופנים בתהליך הראשי** (`imud-library.shapedFontProvider`): מפתח מ-fnt-<sha256[:14]> (אותה נוסחה כמו font-resolver ב-Worker) לבתים שנטענו; אימות זהות תוכן מלאה (D-113); הבתים נאספים בטעינה הרגילה (`loadFont`/`loadWindowFont`/`loadHeadingFont`) — בלי מנגנון טעינה שני.
- חיווט: `preview-tab` (תצוגה חיה) ו-`export-api.exportHtmlFromModel` (HTML עצמאי) מעבירים את אותו ספק; `app-shell` מחבר את `opts.imudLibrary.shapedFontProvider()` לשניהם.
- **ברירת המחדל (`table`) — אפס שינוי** (אין ענף shaped בלי sg; אין שדה חדש בפרוטוקול).

### 1.2 תיקוני שורש שנמצאו בבדיקה החיה (חדשים; לא היו ידועים)
1. **glyph-outlines דחה ArrayBuffer** — `createGlyphOutlineSource` בדק `!bytes.length`, ול-ArrayBuffer (מה שהספק מוסר בדפדפן) אין `.length` ⇒ `no-bytes` ⇒ **כל מילה מעוצבת נפלה לטקסט בדפדפן** (Node עבר כי הועבר Buffer — לכן האימות התלת-צדדי ב-Node לא תפס). תוקן: נרמול ל-Uint8Array לפני בדיקת האורך.
2. **כישלון עימוד איפס את heavyDirty** — אחרי כישלון (למשל `font-unavailable-for-grapheme`) התוצאה המוצגת נשארת ישנה מול ההגדרות אך הדגל אופס ⇒ **הייצוא היה מוציא בשקט תוצאה ישנה** (פער שקט תצוגה↔ייצוא, S5.2). תוקן: ⚡ חוזר אחרי כישלון עד עימוד מוצלח.
3. **האבחון בפס המצב הורחב** — `pmr-shaped-*` מדווח עם גופן/gid/סיבה (לא רק סוג) — אחרת אין למאמת דרך לדעת מה נפל.

### 1.3 מיזוג תיקוני סשן F-DOM (נבדקו שם; הועברו לעץ שלב G ואומתו מחדש)
- **W-8 §3.1 (אובדן alpha):** מחסנית הרקע (bg→texture) מרוכבת בתהליך הראשי לקנבס אחד עם אלפא אמיתית — JPEG אחד תחת מפתח השכבה התחתונה (אין ציור כפול, אין לבן שרוף שמכסה את שכבת התמונה).
- **W-8 §3.2 (SVG URL):** טעינת נכס מכל URI שהדפדפן טוען (data: רסטר/SVG, http(s) עם crossOrigin=anonymous).
- **W-8 §3.3 (אזהרה גלויה):** נכס שנכשל ⇒ `onFailure` ⇒ אזהרה גלויה למשתמש (עמודים+סלוטים) — לא info פנימי בלבד.
- **font-subset:** כותרת sfnt קנונית (searchRange=16·2^⌊log2 n⌋) + post 3.0 קנוני (העתקת post המלא נדחתה ע"י OTS של Chromium — כל תת-הגופן מעולם לא נטען כ-webfont). **תיקון העברה:** המימוש המקורי השתמש ב-`Buffer#copy` (Node בלבד) — תוקן ל-`subarray`+`set` (עובד בדפדפן/Worker/Node; נתפס באימות Uint8Array).
- **PIPE-RECO-ENV-01:** dry-run ההמלצות מקבל env (typographyRuntime/assets) — בלי זה מסמך ≤200 עמ' תחת shaped קרס.
- **PMR-TYPO-01:** `scrubPUATText`⇒`scrubPUAText` (ReferenceError בכותרת הערות-סיום).

## 2. ראיות (ידניות; לא הורצה אף בדיקה/סקריפט-בדיקה/workflow/benchmark)

| בדיקה | תוצאה | רמה |
|---|---|---|
| נייטרליות ברירת מחדל — מסמך קבוע (מחולל המוצר, seed נעול, ברירות IMUD דרך הממיר כמו בעלייה החיה) | 404 עמ', **hash פריסה 4de318ca… — זהה-ביטים**, contentPreserved=true | E2/E3 |
| shaped (אופט-אין) — אותו מסמך | 575 עמ', **hash 6c8ebdc8… = המדידה הקנונית של שלב D (17cc000)**, דטרמיניזם ×2, contentPreserved=true, אין shaped-line-fit-unresolved, 147,732 מילים sg / 651,082 גליפים (= הספירות הקנוניות) | E2/E3 |
| תלת-צדדי Node: expected(מה-sg)==DOM(SVG paths)==PDF(GID) | **PASS — 975/975 גליפים** (מיקום+זהות גליף; סקריפט ההשוואה תוקן: נרמול TrimBox/Bleed 8.5pt + סינון ארטיפקט gid=-1 של PyMuPDF מהרחבת ToUnicode מרובה-תווים) | E4 |
| דטרמיניזם ייצוא PDF shaped | sha256 זהה בשתי ריצות עצמאיות | E4 |
| **דפדפן אמיתי (Chromium):** עלייה נקייה (0 שגיאות קונסולה/דף), עימוד ברירת מחדל, ואז shaped | התצוגה החיה מציירת **933 מסלולי גליף == 933 גליפי ה-sg במודל**, 114 מילים מעוצבות, **0 נפילות fallback**, 0 אבחוני pmr | E3 |
| W-8 §3.1 בדפדפן: אדום (PNG) + טקסטורת SVG כחולה-שקופה 50% | PDF: **XObject יחיד** (הרכבה+דה-דופ), פיקסלים (115,30,115)×5/5 — סגול ההרכבה הצפוי (לא לבן שרוף, לא אדום טהור) | E3/E4 |
| W-8 §3.2: נכס מכתובת http | נטען ומצויר ב-PDF (ירוק 3/3 דגימות), 0 כשלים | E3/E4 |
| W-8 §3.3: נכס פגום | **אזהרה גלויה למשתמש**: "אזהרה: 1 נכסי רקע (page-background) לא פוענחו ואינם ב-PDF — עמודים 2…" | E3 |

**ארטיפקטים (סביבת העבודה המקומית):** `scripts/stage-g-out/` (stageG_shaped.pdf, stage-g-data.json), `scripts/live-stageg-out/` (live_shaped_preview.png, w8_composite.pdf, w8_http.pdf, w8_corrupt.pdf).

## 3. ממצא קיים שאומת מחדש (לא רגרסיה; קיים גם ב-3f987f1 הקדום)

**TYP-SHAPING (מגבלה מתועדת §3.6 בביקורת 29.11):** תו לטיני בגוף עברי (גופן גוטמן רש"י) תחת `measure-impl='shaped`' ⇒ כשל מקודד `font-unavailable-for-grapheme` ("No registered font covers every required scalar in EGC") — **העימוד נכשל במפורש ומדווח בשבב מצב-המנוע** (❌ מנוע: שגיאה). שוחזר בעץ הקדום (pristine 3f987f1) — לא מהמיזוג. זו המדיניות המתועדת של גרפמה-מעורבת (גופן-יחיד לגרפמה שלמה); השלמת מדיניות grapheme/גופן-מעורב (שמירת הגרפמה והאשכול עם פילוג פר-גליף לגופנים) נשארת פתוחה ב-TYP-SHAPING-01. מסמכי הקבלה חייבים להיות נקיים ממנה עד להשלמתה.

## 4. מצב דחיפה/פריסה (הושלם בסשן ההשלמה עם גישת git מלאה — 29.11)

- **מקור:** נדחף בקומיטים ממוקדים לענף `fix/pdf-header-baseline-20261127`: ca31c86 (Stage G 2–6), 3a2031c (W-8 §3.1–3.3), f9f35e1 (font-subset), 269c3db (PIPE-RECO-ENV-01), b3a52fe (באנדלים + ASSET_VERSION `2026-11-29-stageg-w8c`).
- **באנדלים:** נבנו מחדש מהמקור הסופי (worker 103 מודולים/1634.1KB, app 70/1010.7KB — glyph-outlines בשניהם; בנייה דטרמיניסטית, אומתה זהה-ביטים בין בניות) ונדחפו עם index.html.
- **WORKLOG.md / ISSUE_REGISTRY.md:** רשומת הסשן מוזגה לראש אזור הסשנים ב-WORKLOG (כותרת עודכנה; `STAGED_WORKLOG_2026-11-29_STAGE_G.md` נמחק לאחר המיזוג); הרישום עודכן (שורת TYP-SHAPING-01, פסקת שלב G, W-8 §3.1–3.3, הערת W-10).
- **אימות מחודש בעץ הסופי (Node, לפני הדחיפה):** ברירת מחדל 404 ע׳ 4de318ca זהה-ביטים (5.9 שנ'); shaped 404 ע׳ 77a43a5c (= הקנוני של שלב C/D) דטרמיניסטי ×2 (28.3s/40.0s), contentPreserved=true, 0 unresolved, 146,367 מילים sg/645,724 גליפים.
- **פריסת gh-pages ידנית (ללא workflows) — בוצעה (9880169):** 4 קבצים (באנדלים+index+build-info) מ-b351451/מנוע b3a52fe. **אימות חי (E3-metadata + bytes):** build-info.json החי מציג commit=b3a52fe/builtAt=2026-11-29T12:57:00Z; index.html החי נושא ‏?v=2026-11-29-stageg-w8c ×3; **הבאנדלים החיים זהים-ביטים לבנייה המקומית** (sha256: app fd3dba40…, worker befacdb0…) — רמת ‏`BUNDLE_BYTES_VERIFIED` (חזקה מה-metadata-only של פריסות קודמות). בדיקת דפדפן-אדם מלאה באתר החי — נותרת למשתמש/לסשן דפדפן (LIVE_NOT_CHECKED ברמת E3-אדם).

## 5. נותר פתוח (לא להציג כסגור)

1. **קבלת משתמש** להחלפת ברירת המחדל `measure-impl` — לא ניתנה; shaped נשאר אופט-אין.
2. **מדיניות grapheme/גופן-מעורב מלאה** (סעיף 3 לעיל) + `shaped-line-fit-unresolved` כתנאי קבלה.
3. **פריסת באנדלים + בדיקה חיה באתר** (חסום עד דחיפת באנדלים — סעיף 4).
4. **SHAAR-RASTER-01** על פרויקט IMUD ההיסטורי — `ARTIFACT_NOT_CHECKED` (לא שוחזר).
5. **P-2** (×7.6–12.8 מול 9C.3 ≤×2) — פתוח להכרעת בעלים; אין benchmark.
6. **W-10** — חוב נעילות היסטורי; שינויי תת-הגופן (post 3.0) מיישנים נעילות hash של ייצואים — לרישום.
7. תמונות inline/DOCX/wrap-around/תמונות בהערות — פתוחים (W-8 אינו סוגר).

**לא הורצה אף בדיקה/סקריפט בדיקה/workflow/benchmark; לא שונו קובצי tests או package.json.**
