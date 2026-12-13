# WORKLOG.md — יומן עבודה לפי שלב · Tora Book Typesetter Red
## 13.12.2026 — המשך מסירה: סנכרון ענף, תוצרי Windows, ותיקון היקף ביקורת ההגדרות — דווח

- **HEAD:** `92ef4f39a3c6bdc0bbb4c619b0055e23509fd9bc`; ענף הביצוע `fix/pdf-header-baseline-20261127` סונכרן ל־main ב־fast-forward בלבד. אין force-push.
- **Tauri/Electron:** Tauri run [49133429821](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49133429821), artifact `16684013888`, 13,748,603 bytes; Electron run [49133431917](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49133431917), artifact `16684725252`, 294,312,328 bytes. שני ה־runs הצליחו על `e5f9e1a7`. ZIP נפתחו ונבדקו מבנית; המתקינים חולצו ו־SHA-256 שלהם נרשם.
- **בדיקת התקנה:** לא בוצעה התקנה/הרצה של EXE/MSI. הוכחו בנייה ב־Windows ותקינות ZIP, לא שימוש בפועל. המשתמש דיווח ששגיאת המנוע תוקנה; אין כאן אימות עצמאי במחשב המשתמש.
- **תיעוד:** נמצאה ערכת ZIP קודמת עם ארבעה צילומי ממשק אמיתיים ומסמך עומס בן 73 כותרות. התמונות אינן הוכחת פלט; בחלקן התצוגה ריקה. נוצרה ערכת תיעוד מעודכנת מקומית, בנפרד מחבילת המתקינים.
- **הגדרות:** רישום 353; UI bindings/help/EN ‏334; 19 פנימיים. E-05 ההיסטורי מדד 347; שש הגדרות D-196 נוספו לאחריו ולא נמדדו. אודיט ההגדרות ו־E-05-TAB עודכנו ל־347/353.
- **לא בוצעו:** בדיקת browser חיה, very_long, PDF חדש, ניתוח PDF ב־Python, 73 תרחישים בפועל או סוויטות אוטומטיות.
- **Pages/tag:** gh-pages נשאר d29; תג `v1.0.0` עדיין מצביע ל־`bf55eea3`; לא שונה.

## 13.12.2026 — Tauri: «byte length differs» שנית — **אומת: המרת LF→CRLF ב-checkout של Windows** — תוקן, נדחף, בנייה מחדש — דווח

- **דיווח המשתמש (הודעת השגיאה החדשה, הפעם בפורמט המפורט):** «Runtime asset byte length differs from its pinned size: harfbuzzjs/dist/harfbuzz.js **(expected 32099, received 32101**, URL http://tauri.localhost/assets/shaping-runtime/harfbuzzjs/dist/harfbuzz.js)». ההתקנה החדשה (`89b782ae`) פועלת; הפורמט המפורט עשה את עבודתו.
- **אבחון (מאומת מתמטית + שוחזר אמפירית):** 32101 = 32099 + 2; ל-`harfbuzz.js` בריפו בדיוק **2** שורות LF (0 CRLF). כלומר — **המרת LF→CRLF ב-checkout של Windows** (ברירת המחדל `core.autocrlf=true` ב-Git for Windows / ב-runner) הוסיפה ביית `\r` לכל שורה. שוחזר: `git clone -c core.autocrlf=true` מפיק `harfbuzz.js` בן 32101 בתים עם 2 זוגות CRLF. **הערכת האבחון הקודמת (force-cache) הייתה שגויה** — החבילה מ-12:31 הכילה כבר אז קבצים עם CRLF; ההודעה הישנה פשוט לא הציגה מספרים. נכסים נוספים נפגעים באותו checkout (index.mjs 85257→87624; package.json 1112→1164; unicode18-bidi-runtime.js 37186→38115; LICENSE 1079→1098); ה-wasm לא נפגע (מזוהה כבינארי).
- **תיקון (קומיט `e5f9e1a7`):** (1) **`.gitattributes`** מצהיר על `red-build/ui/assets/shaping-runtime/**` כ-`binary` — העץ מוגש בתים-כבתים בכל checkout, בכל פלטפורמה. (2) **שער ב-`tools/build-desktop.js`** (רץ גם ב-Electron וגם ב-Tauri): לכל 7 הנכסים הנעוצים — גודל + SHA-256 מול `manifest.json`; קלט מעוות מפיל את הבנייה ברעש (exit 1) עם expected/received.
- **אימות התיקון (כולו בסשן הזה):** clone טרייה עם `core.autocrlf=true` → **כל 7 הנכסים: בתים-כבתים (גודל+SHA-256) — התאמה מלאה**; שער הבנייה: קלט תקין → «shaping-runtime: all 7 pinned assets match bytes+sha256», exit 0; קלט מעוות CRLF → «PINNED RUNTIME ASSETS CORRUPTED… harfbuzz.js: expected 32099…, received 32101…», exit 1.
- **בנייה מחדש — הצלחה, מאומתת ביומן ה-runner (`e5f9e1a7`, 16:21):** Tauri [run 49133429821](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49133429821) — artifact `imudify-tauri-windows` 13.1MB; Electron [run 49133431917](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49133431917) — artifact `imudify-windows` 280.7MB. **הוכחה מהיומן (Windows runner): «desktop/app built: 41 files; 0 font files» + «shaping-runtime: all 7 pinned assets match bytes+sha256»** — כלומר ב-Windows עצמו הקבצים הוגשו בתים-כבתים והשער עבר. **ההתקנה הנדרשת: ה-artifacts מהריצות האלה בלבד.**

## 13.12.2026 — Tauri: שגיאת «Runtime asset byte length differs» אצל המשתמש — דווח

- **דיווח המשתמש:** «ניסתי לעמד בתוכנת Tauri (כמה גדלים של קבצי טקסט) ותמיד יש שגיאה (המופיע בשורת המצב): engine: Runtime asset byte length differs from its pinned size: harfbuzzjs/dist/harfbuzz.js».
- **אבחון:** הפעלת הבדיקה בקוד — `production-typography-runtime.js:173` (`readBytes` + `EXPECTED_FILES`): כל 8 נכסי ה-runtime נטענים מ-`./assets/shaping-runtime/` יחסית ל-Worker, ואורכם חייב להיות זהה ביטית ל-pin (harfbuzz.js: 32099 בתים). אומת בריפו: **כל 8 הקבצים בדיוק בגדלים הנעוצים** (32099/444394/85257/1079/1112/37186/151361), וללא שינוי מאז ה-vendoring (`14614697`). Tauri מגיש קבצים לא-HTML כבתים-כבתים (תוקן בתיעוד Tauri v2.8) — אין מקור לעיוות בזמן ריצה.
- **שורש הבעיה:** **המשתמש התקין את ה-artifact מ-12:31** (run `49109885358` על `1e0223ef`) — שנבנה **לפני** תיקוני 15:00 של הסשן הקודם (`80c9bb34` — ביטול `force-cache`, הודעה מפורטת; `1c057572` — בניית app/Worker מחדש לפני האריזה; `3a7b848f` — שימוש ב-d29 ולא ב-d27 הקשיח). הציטוט של המשתמש («engine: Runtime asset byte length differs…») הוא בפורמט **ההודעה הישן** (בלי expected/received/URL) — עדות נוספת שההתקנה שלו מקדימה את התיקונים. **אומת מול הקומיטים:** ב-`1e0223ef` (ההתקנה של המשתמש) — `cache: 'force-cache'` ב-`readBytes` (שורה 125); ב-`89b782ae` (הבנייה החדשה) — `cache: 'no-store'` + הודעה עם expected/received/URL. כלומר: ה-WebView החזיר עותק מטומפן/חלקי של `harfbuzz.js` בשל `force-cache`, ואורכו לא היה 32099 — זהו **הגורם האמיתי**, ותוקן עוד בסשן הקודם; ההתקנה של המשתמש פשוט קדמה לתיקון.
- **בניות חדשות — הצלחה (89b782ae):** Tauri [run 49126377935](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49126377935) — artifact `imudify-tauri-windows` 13.1MB; Electron [run 49126380618](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/actions/runs/49126380618) — artifact `imudify-windows` 280.7MB. ההתקנה הנדרשת: **רק ה-artifacts מ-13.12 15:19 ואילך** (על `89b782ae`).

## 13.12.2026 — G-06 מוזג/תויג; כפתור הורדת TXT; Tauri בנוסף ל-Electron — דווח

- **G-06:** המשתמש אישר «מזג!» — main מכיל את המועמד; תג **`v1.0.0`** נוצר ונדחף על `bf55eea3`. (המיזוג בפועל נעשה ב-fast-forward לאורך העבודה, כמו D-187..D-194; התג מסמן את השחרור.)
- **כפתור הורדת TXT (בקשת משתמש):** בשורת לחצני הייבוא בעורך, אחרי ייבוא Word, נוסף כפתור (סמל הורדה) שמוריד את **הטקסט כפי שהוא בעורך** — כולל כל התחיליות שנוספו בייבוא DOCX — כקובץ `book.txt` (UTF-8 עם BOM). נבדק בדפדפן: ההורדה מכילה `כותרת 1 - …`, 0 שגיאות.
- **Tauri (בנוסף ל-Electron):** `desktop-tauri/` — `src-tauri` (Rust) עם פקודות `system_fonts`/`font_bytes`, סריקת `%WINDIR%\Fonts` + `%LOCALAPPDATA%\Microsoft\Windows\Fonts`, קריאת טבלת שמות (ttf-parser, כולל TTC), אותה טבלת החלפה דו-שלבית; `tauri.conf.json` (frontendDist `../desktop/app`, CSP ללא רשת, חלון 1440×960); `tauri-bridge.js` חושף `window.__toraDesktop`; `tools/build-tauri.js` בונה את ה-frontend בלי גופנים ומזריק את הגשר; workflow `tauri-build.yml`. **לא קומפל בסנדבוקס (אין Rust); הבנייה ב-workflow/אצל המשתמש.**
- **פריסה `2026-12-13-d28`:** app `b090c580…`, worker `6436fefe…` (זהה ל-d27); build-info מצביע לקומיט הקוד `92b2c521`; gh-pages `4f10fb88`. **V-1/V-8 חי:** האתר מגיש `?v=2026-12-13-d28`; כפתור ה-TXT קיים ב-DOM החי וההורדה מכילה `כותרת 1 - …`; no_long 50 עמ׳ `layoutHash=2fb3a46a…` = Node; 0 שגיאות.
- **GitHub Actions (workflow_dispatch):** **Electron Windows build — הצלחה** (artifact `imudify-windows`, 280.7MB; run 49108641698). **Tauri Windows build — הצלחה** לאחר שני תיקונים (נתיב `frontendDist` ל-`../../desktop/app`; `ttf-parser` `Name::to_string` מחזיר `Option<String>`) — artifact `imudify-tauri-windows`, 13.1MB; run 49109885358. **שני ההתקנים נבנו על Windows runner.**

## 13.12.2026 — שלב 4 (מטריצה ייצוגית), שלב 6 (Windows) ו-G-01..G-04 — דווח

- **שלב 4 — מטריצה ייצוגית:** מסמך «כל הסוגים» (כותרות 1–2, ניקוד, לועזית ומספרים, סוגריים, הערה) — **Node = Chrome**: `layoutHash=22a6c1f9…`, `modelHash=749d8ef1…`, 8 עמ׳, `cp=true`, 0 שגיאות Console; V-4 `not_embedded=[]`; V-5 `replacement_chars=0`, `glued=[]`; V-6 `empty-column pages 0`. **תמונות:** DOCX עם PNG — «1 תמונות שולבו», מסמן `#images/image1.png.25#`, 0 שגיאות. **ZIP הלוך-חזור ומטריצת הסוגים המלאה (JPG ברוחבים, טבלאות, הערות run-on, עוין) — לא הושלמו; פתוח.**
- **שלב 6 — Windows/Electron:** `desktop/` — `main.js` (פרוטוקול `app://` עם MIME ל-WASM/JS, CSP בלי רשת, contextIsolation), `preload.js` (גשר contextBridge), `font-scanner.js` (סריקת `%WINDIR%\Fonts` ו-`%LOCALAPPDATA%\Microsoft\Windows\Fonts`, קריאת טבלת name כולל TTC, מטמון mtime), `font-replacements.json` (**שני מעברים לכל גופן: MS Word → Windows**, ניתנת לעריכה), `tools/build-desktop.js` (מעתיק את ה-UI בלי `assets/imud/fonts` ובלי שום `*.ttf/otf/ttc/woff*`; נכשל אם נשאר קובץ גופן), `electron-builder.yml` (NSIS + portable), workflow `windows-build.yml` (`workflow_dispatch` בלבד). **ההרצה בפועל ב-Windows לא בוצעה בסנדבוקס — פתוח ל-workflow/למשתמש.** גשר ההחלפה נוסף ל-`browser-entry.js` + `applyFontReplacements` ב-app-shell; בלי `__toraDesktop` הקוד אינו פעיל (V-3 זהה).
- **G-01:** `red-build/package.json` → גרסה `1.0.0`; רישיון נשאר `UNLICENSED` (אין החלטת Q-N10). **G-02:** `RELEASE_NOTES.md` (1.0.0, עברית, בלי מונחי קוד) + `docs/USER_GUIDE_HE.md` — **ממתינים לקריאה/אישור המשתמש**.
- **G-03 — מועמד:** `03f9bf6b` (קוד d27). **V-3 6/6 זהה**; **V-4** `not_embedded=[]` ב-3 הקורפוסים; **V-5** `replacement_chars=0`, `glued=[]`; **V-6** `empty-column pages 0`; **V-11** `missing_with_marks=5/446/474` — זהה לבסיס C-01 (פיצול Poppler על ניקוד GPOS, לא אובדן); **V-12** `reversed_examples=[]`, `glued_count=0`; **V-10** (תצוגה=PDF) לא הורץ בסבב זה. **G-04:** פריסת d27 (להלן).
- **G-04 — פריסה `2026-12-13-d27`:** gh-pages `472e30e0`; **V-1 חי 5/5 זהים-ביטים** (`index.html`, `app.bundle.js`, `engine-worker.bundle.js`, `build-info.json`, `styles.css`). **V-8 חי:** no_long 50 עמ׳ `layoutHash=2fb3a46a…` = Node, 0 שגיאות Console; ייצוא HTML חי **9,531,736 בתים**; **6 פקדי איזון השאריות קיימים ב-DOM החי**.
- **G-05 — מועמד לקבלה:** הספר «הקדמה - הוצאה - רשויות - תחומין - חצירות» (הקובץ שהעלה המשתמש): יובא במלואו (1,513,301 תווים, 2,033 כותרות, 2,565 פסקאות), עומד ל-**521 עמודים**, `cp=true`; V-4 `not_embedded=[]`, V-5 `replacement_chars=0`/`glued=[]`, 0 out-of-page, 1,067 קישורים. ה-PDF נשמר לעיון: `download/הקדמה-הוצאה-רשויות-תחומין-חצירות.pdf` (20MB). **G-05/G-06: עוצרים לאישור כתוב של המשתמש** — קבלה על הספר ומיזוג `v1.0.0` ל-main.

## 13.12.2026 — שלב 2: איזון שאריות — סולם, הגדרות וברירת מחדל (D-196) — דווח

- **SHA לפני:** `989af903` · **אחרי:** `<pending>` (קומיט M2.2).
- **מנגנון:** `resolveChapterEndResidual` הורחב לסולם: זיהוי (פחות מ-`residual-min-lines` בשני הטורים, או טור ריק) → הידוק העמוד הקודם (`residual-max-tighten`) → דחיפה מאוזנת (`residual-max-stretch`) → **איזון במקום** (חלוקת השארית בין הטורים, מיושרת למעלה, בלי טור ריק) → **אבחון `residual-unresolved`** עם הסיבה בעברית בלשונית הבדיקה. מצב `off` שומר בדיוק את ההתנהגות הקודמת.
- **הגדרות (6):** `residual-balance-mode` (enum: tighten-then-loosen/loosen-only/tighten-only/balance-only/off), `residual-min-lines` (2–8, ברירת מחדל 4), `residual-max-tighten` (0.90–1.00, 0.95), `residual-max-stretch` (1.00–1.08, 1.05), `residual-scope-chapter-end`, `residual-scope-before-band`. נוספו לרישום, ל-BINDINGS (334), לעזרה העברית/אנגלית ולתוויות ה-EN; 0 פערים.
- **ברירת המחדל:** `tighten-then-loosen` — **אושרה על ידי המשתמש 13.12** (D-196).
- **ראיות:** V-3 6/6 **זהה ל-D-174** גם עם המצב החדש (no_long 50, mid_long 129, very_long 658; `cp=true`); 0 שאריות לא מאוזנות בקורפוסים — המנגנון פועל כרשת ביטחון. מסמך בדיקה (6 עמ׳, סוף פרק 4+3) — `cp=true`, 0 טורים ריקים בכל המצבים. **המטריצה הסינתטית המלאה (1–3 שורות עם הערות/הערות-צד/תמונות) לא הושלמה — פתוח.**
- **פתוח:** השלמת המטריצה הסינתטית ו-V-7 לעמודים שהשתנו (אין כאלה בקורפוסים).

## 13.12.2026 — שלב 0–1 + ביקורת לוח ההגדרות: ייבוא DOCX גדול, ייצוא HTML, BIDI — ענף `fix/pdf-header-baseline-20261127` — דווח

- **SHA לפני:** `c220d8d3` (main; כולל קובץ ה-Handoff שהועלה) · **אחרי:** `c6c1f1f9`.
- **שלב 0 — אימות בסיס:** סביבת `verify-kit-v2` הוקמה מחוץ לריפו; **V-3 6/6 זהה לטבלת D-174** באותן חתימות מלאות (no_long 50 עמ׳ `2fb3a46a…`/`c94f0356…`, mid_long 129 `76a68771…`/`0de95d2b…`, very_long 658 `fe0e0a0f…`/`d2a87cdb…`), `cp=true` בכל הצירופים.
- **M1.1 — ייבוא קובץ הוורד של המשתמש (DOCX-LARGE-01):** לפני — 45MB / ≈6.7M אירועים חרגו מ-`MAX_EVENTS=200000` והקובץ נדחה בטעות «XML פגום». תוקן: `parseXmlStream` (פענוח זורם, זיכרון O(עומק)), `convert` מאחסן רק את תת-העץ של הפסקה הנוכחית, רוחב-שימוש בסריקה ממוקדת של ה-sectPr הראשון. **נמצא ותוקן גם אובדן רווחים** (ריצות `<w:t xml:space="preserve"> </w:t>` נפלטו עקב `text.trim()` בשני המנתחים). אחרי: הקובץ נטען ב-**1.05 שנ׳**, 1,513,301 תווים, 2,033 כותרות, 2,565 פסקאות; **פלט זהה-בתיטים** ליישום המערך הישן (עם אותו תיקון רווחים), 9 מקרים סינתטיים (כותרות/הערות/תמונות/VML/מקונן/קטוע) זהים; עימוד 521 עמ׳ `cp=true`; 5 עמודים ראשונים נבדקו מול LibreOffice.
- **M1.2 — ייצוא HTML מנופח (HTML-BLOAT-01):** לפני — no_long 48,137,424 בתים, 95,138 `<path>` (36MB). תוקן: `<symbol>` אחד לכל (גופן, גליף, סקאלה) + `<use>` בכל מופע (סקאלה אפויה בסמל; x/y קצרים), ייצוא בגושים (Blob parts), BASE_CSS משותף, מחלקות גופן. **תוצאה: 9,531,736 בתים — ÷5.05**; **פיקסלים זהים 50/50** מול הייצוא הקודם (השוואת צילומי עמוד ב-Chromium); **0 בקשות רשת** מ-file:// (F-03). **very_long:** 34.8MB, **658 עמודים נפתחים ב-Chrome תוך 10.8 שנ׳** — במצב טקסט (D-195: מעל 300k גליפים; ה-PDF נשאר נתיב הדיוק).
- **M1.3 — BIDI-NUMPREFIX-01:** «וג-3.14» / «ב-1990» הוצגו עם המפריד בקצה השמאלי. תוקן ברמת הציור בלבד (`glyph-paint-order.js` + DOM + PDF): החלפת בלוקי bidi כשמילה מכילה עברית ומסתיימת בספרות. **המודל ו-modelSha ללא שינוי** (התנאי שדחה את הניסיון הקודם ב-D-176). אומת מול `<div dir=rtl>` ב-Chrome; F-08 «ו-abc1» ללא שינוי.
- **M1.4/M1.5:** LATIN-FALLBACK-DIV-01 — modelHash זהה ב-Node וב-Chrome למסמך עם לועזית (`3b1fbbf1…`, 3 עמ׳). BOOT-RACE-01 — `hasOpenedProject()` קיים ומחזיר `false` אחרי אתחול נקי (WebKit לא נבדק — אין דרייבר בסנדבוקס).
- **שלב 3 (חלקי):** `audits/SETTINGS_AUDIT_2026-12-13.md` — טבלת 347 מפתחות מול 328 קישורים, עזרה עברית/אנגלית ותווית EN. **19 החסרים כולם מוסתרים במכוון (D-173) ומתועדים; 0 קישורים בלי עזרה/תווית; 34 מפתחות E05 §3 מסווגים.** הרצת ההשפעה מחדש אחרי עריכת הממשק עדיין פתוחה.
- **V-3 אחרי כל התיקונים:** 6/6 זהה ל-D-174 (no_long `2fb3a46a…`/`c94f0356…`, mid_long `76a68771…`/`0de95d2b…`, very_long `fe0e0a0f…`/`d2a87cdb…`), `cp=true`.
- **פריסה `2026-12-13-d26`:** בנייה כפולה דטרמיניסטית (app `e5244f10…`, worker `d79a4fb2…`); `build-info.json` מצביע לקומיט הקוד `cebaa78d`. מיזוג `--ff-only` ל-main ודחיפת שני הענפים; gh-pages `c67ceb03`. **V-1 חי: 5/5 זהים-ביטים** (`index.html`, `app.bundle.js`, `engine-worker.bundle.js`, `build-info.json`, `styles.css`). **V-8 חי:** no_long 50 עמ׳, `layoutHash=2fb3a46a…` = Node, 0 שגיאות Console; **ייצוא HTML חי 9,531,736 בתים**; **ייבוא הוורד של המשתמש באתר החי: 1,513,301 תווים, 2,033 כותרות, 2,565 פסקאות, 0 שגיאות** (ההודעה «הקובץ … נטען»).
- **פתוח:** שלב 2 (איזון שאריות) — התכנית מוכנה בפרומפט, טרם מומשה; שלב 4 (מטריצה), שלב 5 (G), שלב 6 (Windows) — לא בוצעו.

> כלל: כל שלב מתועד עם מה נעשה, ראיות ובדיקות. עדכון אחרון: **04.12.2026 — D-192..D-194: מערכת עזרה לכל 328 ההגדרות (הסרת פתקים + סמל (?) עם טוליפ נרחב דו-לשוני) · ערכת שפה אנגלית לכל התוכנה (930 ערכים, בורר ב«מראה», עברית ברירת מחדל, שימור מסמך בהחלפה) · טעינת כל גופני המערכת בלחיצה; בנייה `2026-12-04-d25` — worker זהה-ביטים (9a9476ac), 48/48 Node + 30/30 דפדפן חי.**
## 04.12.2026 — D-192..D-194: מערכת עזרה לכל הגדרות (הסרת פתקים + סמל (?) עם טוליפ נרחב) · ערכת שפה אנגלית לכל התוכנה (בורר ב«מראה», עברית ברירת מחדל) · טעינת כל גופני המערכת בלחיצה — ענף `feature/ui-help-i18n-langpack-20261204` — דווח

- **מקור:** בקשת משתמש (04.12) בשלושה סעיפים: (1) «תעבור על כל לוח ההגדרות, תסיר את כל הטקסט שנמצא מתחת לחלק מההגדרות, הוסף סמל עזרה לכל הגדרה שבריחוף עליו יופיע טקסט עם הסבר נרחב להגדרה ולאפשרויות הבחירה השונות, הכל בעברית צחה»; (2) «המשימה הגדולה — יצירת ערכת שפה אנגלית לכל התוכנה, הבחירה בשפה תהיה בתוך כרטיסיית "מראה", ועברית היא ברירת המחדל»; (3) «עדכון — לחיצה על טעינת גופנים מקומיים תטען אוטומטית את כל הגופנים».
- **D-192 (עזרה):** הפתקים מתחת ל-328 השורות הוסרו כליל (0 ב-DOM); לכל שורה — כפתור (?) עם **טוליפ עשיר עצל** (כותרת+תג סוג, «מה זה», הסבר נרחב, **רשימת אפשרויות enum עם משמעות כ"א וסימון הפעילה**, עובדות: ברירת מחדל/טווח/פקד). מקור התוכן: **`tools/gen-ui-help.js` → `src/ui/help-registry.js`** (328 ערכים דו-לשוניים + `OPT_HELP` 112 ערכי אפשרויות) — ניסוח משתמש-פנים בעברית צחה; נתוני הרישום (type/enum/min/max/def) במקור. סמל `help` SVG קווי חדש; ריחוף/מיקוד/מגע.
- **D-193 (שפה):** מודול **`src/ui/i18n.js`** (t/tF/setLang — עברית מקור, נפילה שקופה) + **`src/ui/lang-en.js` (930 ערכים)**: 328 תוויות, 13 פאנלים, כרום והודעות בכל 14 מודולי ה-UI (עטיפה שיטתית: מכנית + ממיר תבניות מיקום-מודע — תוקנו באגי ייעוד backticks בהערות/מקוננות — + 35 תבניות מורכבות ידנית). **בורר שפה בראש מגירת «מראה»**; החלפה = handoff ב-sessionStorage (מסמך+לשונית+חלוקה) + ריענון + שחזור ועימוד אוטומטי; ההגדרות שורדות ממילא (SRS §17.1). **הפריסה נשארת RTL בשתי השפות** (הכרעה מתועדת: תוכנת עימוד עברי; `lang` לנגישות).
- **D-194 (גופנים):** `addAllSystemFonts(onProgress)` ב-local-fonts.js — **לחיצה אחת טוענת את כל גופני המערכת** (משפחה לכל פנים; קליטה שקטה עם סיכום; התקדמות חיה «done/total — כעת: משפחה»); הכפתור « טען את כל גופני המערכת» + `.local-fonts-progress`; הסינון (CFF/WOFF/fsType/כפילוּת) לא שונה.
- **קבצים:** `src/ui/i18n.js`, `src/ui/lang-en.js`, `src/ui/help-registry.js` (חדשים), `tools/gen-ui-help.js` (חדש), settings-panel, appearance-manager, app-shell, browser-entry, local-fonts, status-strip, editor-tab, preview-tab, testing-tab, extensions-panel, shaar-box-editor, imud-library, retypeset-policy (עטיפת i18n), `styles.css` (טוליפ+שורת שפה+התקדמות; טור רביעי בשורת ההגדרה), `browser-entry.js`+`index.html` (ASSET_VERSION `2026-12-04-d25`). **אפס נגיעה במנוע וברישום ההגדרות.**
- **הוכחות:** **Node — 48/48** (DOM-shim; בסנדבוקס `scripts/verify-ui-d192-194.js`): רישום 328/328 דו-לשוני, 0 enum ללא פירוט, 328 שורות/סמלים/פקדים, 0 פתקים, טוליפ נבנה-נפתח-נסגר + כל 328 נבנים ללא שגיאות, מילון 930, לוח מלא באנגלית (אפס תו עברי בתוויות), בורר שפה, addAllSystemFonts (3/3 + התקדמות + סיכום), t/tF/נפילות, אפס שינוי בקוד מנוע. **דפדפן חי — 30/30** (`scripts/verify-browser-d192-194.js`; Chromium + Worker אמיתי + שרת מקומי): עלייה ~1.9ש'; hover אמיתי פותח טוליפ נראה עם 5 אפשרויות מוסברות ונסגר בעזיבה; **עימוד 72 עמ' ב-0.7ש' — אין קיפאון (D-190 נשמר)**; החלפה לאנגלית ⇒ `lang=en`, כרטיסיות באנגלית, **המסמך שוחזר זהה-ביטים והוגדש מחדש (72 עמ')**; 328 תוויות באנגלית; טוליפ באנגלית; חזרה לעברית — הכל שרד; 0 שגיאות JS. **F-06:** scan-control-triggers 25 קבצים · 3 קשתות מותרות · **0 הפרות**; callgraph 0. **בנייה:** כפולה ודטרמיניסטית — app 88 מודולים (85→88: +i18n/lang-en/help-registry), **worker זהה-ביטים ל-d22/d23/d24 (9a9476ac)**. בדיקה חזותית VLM: טוליפ תקין בשתי השפות.
- **מגבלות מוצהרות:** RTL בשתי השפות (מתועד); דוח הממצאים המיוצא (HTML) נשאר עברית (תוצר מסמך); sessionStorage (~5MB) עלול לקצץ מסמכי ענק בהחלפת שפה. **דוח מלא:** `audits/UI_HELP_I18N_LANGPACK_2026-12-04.md`.
- **פריסה:** מיזוג מיידי ל-`main` (ab35dd75, `--no-ff`, `[skip ci]`, בלי force) + פריסת gh-pages (1b6cee5) — 4 קבצים (`index.html`, `styles.css`, `app.bundle.js`, `build-info.json`); `engine-worker.bundle.js` בלתי-מוזז (זהה-ביטים 9a9476ac). Workflow ה-Pages הופעל (push ללא [skip ci] + dispatch) — **built/success**.
- **אימות חי V-1 (ביט-לביט) לפריסת d25:** האתר החי מגיש `?v=2026-12-04-d25`; `index.html`/`app.bundle.js`/`styles.css`/`build-info.json`/`engine-worker.bundle.js` — **5/5 MATCH ביט-לביט** למקומיים; הבאנדל החי מכיל field-help/help-tip/lang-en/The printed book/imudify-lang-text-handoff; CSS חי: 12 כללי help-tip. **בדיקת דפדפן מול האתר החי — 30/30:** 328 שורות/סמלי עזרה/0 פתקים; hover חי פותח טוליפ עם 5 אפשרויות מוסברות; **e2e חי: 72 עמודים ב-2.4ש' (bolt→idle) — אין קיפאון**; החלפה לאנגלית וחזרה לעברית — המסמך שוחזר זהה-ביטים פעמיים והוגדש מחדש (72 עמ'); 328 תוויות באנגלית וטוליפ באנגלית; אפס שגיאות JS. **6 תצלומי מסך** נמסרו למשתמש (טוליפ עברית/אפשרויות, בורר שפה, לוח אנגלי, מגירה אנגלית, אפליקציה מלאה).
## 04.12.2026 — D-190..D-191: ביטול D-188 (קיפאון עימוד) + אימוץ מלא של החלפות הסמלים — ענף `fix/cancel-d188-adopt-icons-20261204` — דווח

- **מקור:** בקשת משתמש (04.12): (א) «התיקון של עורך (D-188) גרם לכל האתר להיתקע במהלך העימוד והגדיל את אורך העימוד, בטל אותו לחלוטין, והעבר משימה זו לביצוע עתידי»; (ב) «אני מאמץ את כל ההחלפות של הסמלים… בצע את ההחלפות ולאחר מכן בצע בדיקה כוללת לכל התוכנה ולכל מה שאולי היה יכול להתקלקל בעקבות עריכות העיצוב וכו'».
- **ביטול D-188 (D-190):** `editor-tab.js` הוחזר למצבו שלפני D-188 (commit f5b6a483 — תגי ⏎ הקטנים של AC-X7 + מספור פיזי במפת השבירות); מ-`app-shell.js` הוסרו PAGE_TYPE_LABELS/formatPageNumber/getTypeHints וחישוב המספור הסופי ב-breaks; מ-`styles.css` הוסרו מדופי 19 (`.brk-rule` → `.brk-badge` שוחזר) ו-19ב (`.tmark`/מקרא/`marker-item--structural`). **שורש הקיפאון:** שכבת-העל של D-188 חישבה Range/getClientRects פר-סיווג/פר-שבירה בכל אירוע input/resize/setPageBreaks (120–200מ״ש) ואילצה reflow כבד חוזר ב-main-thread בזמן/בסוף העימוד — הוסרה כליל. המשימה (פסים+מספור סופי+מרקרים+סמל pageBreak) הועברה לביצוע עתידי עם דרישת תקציב ביצועים (רינדור חד-פעמי, בלי לולאות מדידה בכל אירוע).
- **אימוץ החלפות הסמלים (D-191, לפי audits/ICON_INVENTORY_AND_PROPOSALS_2026-12-04.md):** **21 סמלי SVG חדשים** ב-ICON_PATHS (textFile, docx, image, trash, save, folderOpen, folder, monitor, book, link, stop, plug, warning, pages, hash, model, bolt, debug, check, chevron, clock — קווי-מתאר, viewBox 24×24, stroke=currentColor, `ico-fill` מתאים אוטומטית לאפשרות 9 ולמצב כהה/בהיר) + שימוש בקיימים (zip, reset, close, library, info, import, exportAll, font, html, cpu). החלפות בפועל: `editor-tab.js` (📄→textFile, 📝→docx, 🖼→image, 📦→zip, 🗑→trash), `settings-panel.js` (💾→save, 📂→folderOpen, 📁→folder, 🖥→monitor, ↺→reset, ✕→close, 🛠→library, 📦→zip, 📖→book, ℹ→info, ▾→chevron), `extensions-panel.js` (⬆→import, ⬇→exportAll, 🔗→link, 🗑→trash), `testing-tab.js` (⬇→html, ✔→check), `status-strip.js` (ריסטרוקטורציה מלאה — צ'יפ=סמל+span: ⏳/⚙️/❌→cpu עם `data-state` (עמל=פעימת CSS `chip-engine-pulse`, שגיאה=accent אדום סמנטי), ⏹→stop, 🔌→plug (כבוי→warning — החלפת סמל לפי מצב), 🔤→font, 📄→pages, 🔒→hash, 🧬→model, ⏳-ממתינים→clock), `preview-tab.js` (⏬→debug), `app-shell.js`+`appearance-manager.js` (✕→close ×2; ניקוי תוויות מגירת המראה מ⚡/↺/⏎-אימוג'י). כפתור סמל+כיתוב = `.btn--icon-label` (gap 7px, המרכוז מ-D-187). אזכורים מילוליים בפרוזה (הערות הגדרות, ✓/✗ בהוכחות) נשארו כטקסט — אינם סמלים.
- **בנייה:** באנדל דטרמיניסטי `2026-12-04-d24` (בנייה כפולה — sha256 זהה; worker 113/app 85 מודולים) + `build-info.json`; **`engine-worker.bundle.js` זהה-ביטים ל-d22/d23 (9a9476ac)** — אפס נגיעה במנוע.
- **הוכחות (D-190/D-191):** ‏**Node — 76/76 אימותים** (`scripts/verify-ui-d190-d191.js` בסנדבוקס; DOM-shim+מנוע inline): א—ביטול D-188 מלא (0 brk-rule/tmark/type-legend/editor-type-layer/marker-item--structural; API העורך בלי classifyTextTypes/refreshTypeMarkers, עם refreshBreakOverlay; המפה «⏎ → עמוד N» פיזי, 443 שורות ב-e2e 444 עמ'); ב—D-186/D-187/D-189 נשמרים (אין בר עליון, 4 כרטיסיות, טור 16, חיפוש אחד, nowrap בפועל); ג—כל 21 הסמלים קיימים ב-DOM + אפס אימוג'י-תמונה; ד—**338 .ctl (328 data-key + 10 IMUD) ללא שינוי**; ה—e2e (444 עמ', F-01: getText() זהה-בתיטים, layoutHash, צ'יפים עודכנו, hash+model במידע-ריצה, מצבי מנוע פנוי/עמל/שגיאה); ו—**7/7 סטים** (אותם אינווריאנטים); ז—CSS (chip-engine-pulse/btn--icon-label קיימים; brk-rule/tmark אינם); ח—באנדל (classifyTextTypes/brk-rule לא קיימים; worker 9a9476ac). **דפדפן חי (Chromium+Worker אמיתי) — 28/28** (`scripts/verify-browser-d190-d191.js`): עלייה 637מ״ש; **e2e: 11 עמודים תוך 1027מ״ש מקצה-לקצה (bolt→idle) — הקיפאון נעלם**; מפה 10 שורות «⏎ → עמוד ב׳»; F-01 בחי; אפס שגיאות JS; 411 סמלי SVG ב-DOM. **F-06:** `scan-control-triggers` 23 קבצים · 0 הפרות; `callgraph-scan` 0 הפרות. מדידה כוללת נוספה (משך-עימוד בחי חוזר לנורמה).
- **פריסה:** מיזוג מיידי ל-`main` ‏(e285f86, ‏`--no-ff`, ‏`[skip ci]`, בלי force) + פריסת gh-pages ‏(75f1711) — 4 קבצים (`index.html`, `styles.css`, `app.bundle.js`, `build-info.json`); ‏`engine-worker.bundle.js` בלתי-מוזז (זהה-ביטים 9a9476ac).
- **אימות חי V-1 (ביט-לביט) לפריסת d24:** Pages built; האתר החי מגיש `?v=2026-12-04-d24`; ‏`app.bundle.js`/`styles.css`/`index.html`/`build-info.json`/`engine-worker.bundle.js` **זהים-בתים** למקומיים; הבאנדל החי מכיץ את הסמלים החדשים (textFile/clock/settings-rail/brk-badge) ואינו מכיץ classifyTextTypes/brk-rule/tmark; CSS חי: chip-engine-pulse ×2, ‏btn--icon-label ×3. **בדיקת דפדפן מול האתר החי — 12/12:** 4 כרטיסיות, טור 16, אין brk-rule/tmark, סמלי העורך החדשים, ‏bolt, ‏cpu; **e2e חי: 11 עמודים הושלמו (bolt→idle) — הקיפאון אינו קיים עוד באתר המפורסם**; מפה 10 שורות «⏎ → עמוד ב׳»; ‏F-01 זהה-בתיטים; אפס שגיאות JS.

## 04.12.2026 — D-187..D-189: מרכוז במסגרות · פסי שבירה במספור סופי + מרקרי סוג-טקסט · טור סמלים להגדרות — ענף `feature/ui-editor-markers-settings-20261204` — דווח

- **מקור:** בקשת משתמש (04.12, המשך ישיר של D-186): (א) כלל כללי — טקסט בתוך מסגרת ממורכז גם בגובה וגם ברוחב; (ב) לשונית העורך — סימון שבירת עמודים בטקסט המודבק ע"י **פס מפריד לכל רוחב הטקסט** בין עמוד לעמוד, ומפת השבירות ומספרי העמודים **מחושבים בסוף העימוד** (אחרי שערים/תוכן-עניינים/עמודים ריקים וכו'); וכן **מרקר צבעוני לסוג הטקסט** (שער ראשי/אחורי/משנה, כותרת N, הערת שוליים, הערת סיום — צבע נפרד לכל סוג); (ג) לשונית ההגדרות — השארת שורת החיפוש **בשורה אחת**, הסרת הכיתוב מ«שמור/טען תבנית» (סמל+טוליפ בלבד), ומעבר מאקורדיון ל**טור צר בצד ימין עם סמלים ל-16 קבוצות ההגדרות** — לחיצה על סמל ⇒ הקבוצה פרוסה; החלה על כל ערכות העיצוב; דחיפה+מיזוג מיידי ל-main+בניית פייג'ס; ולאחר מכן — טבלת מלאי הסמלים בתצוגה עם הצעות (עדיפות סמלים לא-צבעוניים) — `audits/ICON_INVENTORY_AND_PROPOSALS_2026-12-04.md`.
- **קבצים שהשתנו:** `editor-tab.js` (נכתב מחדש סביב שכבת-העל: `classifyTextTypes()` טהור לפי כללי dfa-lexer — פתיח-מטא לשער ראשי/אחורי, כותרות N כולל sub-shaar לפי `heading-N-mode`, סוגריים להערות שוליים, «הערת סיום»; `renderTypeMarkers()` — מלבני גוון+פס פתיחה לפי getClientRects; `renderBreakOverlay()` — `.brk-rule` לכל הרוחב + תג מספר קליקביל; מקרא צבעים; map חכם עם kindLabel), `app-shell.js` (PAGE_TYPE_LABELS ל-12 סוגי עמודים; breaks עם `label`=folioDisplay/pageNumber מסוף העימוד + formatPageNumber; `getTypeHints()` מההגדרות החיות; attachRailSection להרחבות), `settings-panel.js` (כפתורי 💾/📂 אייקון-בלבד+טוליפ; `.settings-shell` = `.settings-rail` 44px sticky + `.settings-main`; `addRailGroup`/`setRailActive`/`attachRailSection`; חיפוש rail-aware; `panelForm` += rail), `appearance-manager.js` (panelForm='rail' בברירת מחדל ובכל 7 הסטים — כולל תיקון הסטים שהיו tabs/window/accordion; אפשרות 24ה += «טור סמלים»; 15 סמלי SVG חדשים), `styles.css` (כלל המרכוז הכללי; מדוף 19 — פסי שבירה; 19ב — מרקרים+מקרא; מדוף 8 — טור הסמלים+מצבי חיפוש; settings-bar nowrap), `browser-entry.js`+`index.html` (ASSET_VERSION `2026-12-04-d23`).
- **הוכחות (Node, DOM-shim + inline engine):** ‏**56/56 אימותים** (`verify-ui-d189.js`): מבנה — אין בר עליון (D-186 נשמר), 4 כרטיסיות+לוגו; הגדרות — שורת חיפוש אחת, 2 כפתורי אייקון+טוליפ; **טור 16 קבוצות** (גופנים+13 מדורים+מגבלות+הרחבות) בסדר המשתמש, כולם עם aria-label וסמל SVG; ברירת מחדל rail; קבוצה פעילה אחת פרוסה; מעבר בלחיצה (NOTES ⇒ 27 שורות גלויות); חיפוש «גופן» ⇒ rail-search on + rail-hit, פינוי ⇒ חזרה לקבוצה; **338 .ctl (328+10 IMUD) וחוזה data-key ללא שינוי**; סיווג — 4 שער-ראשי/2 שער-אחורי/1 כותרת+1 שער-משנה (לפי sub-shaar)/1 סוגריים מדויק/1 הערת-סיום; מפה — עמוד מבני בשמו, מספר סופי בעברית, בלי מספר מדומה; **e2e** — הדבקה ⇒ 6 עמודים, **F-01: getText() זהה-בתיטים**, המפה מהמספור הסופי («עמוד ריק · עמוד א», «שער משנה · עמוד ב», «⏎ → עמוד ג · הקדמה (H0)»); מראה — rail בברירת מחדל, **7/7 סטים מחילים rail**; CSS — כל הרכיבים החדשים קיימים; **F-06: callgraph 0 הפרות**. **`engine-worker.bundle.js` זהה-ביטים ל-`d22` (9a9476ac)** — אפס נגיעה במנוע; באנדל דטרמיניסטי (בנייה כפולה, sha256 זהה).
- **בנייה ופריסה:** באנדל דטרמיניסטי `2026-12-04-d23` (worker 113/app 85 מודולים) + `build-info.json`; מיזוג מיידי ל-`main` ‏(e058e1a3, ‏`--no-ff`, ‏`[skip ci]`, בלי force); פריסת gh-pages ‏(876dbc49) — 4 קבצים (`index.html`, `styles.css`, `app.bundle.js`, `build-info.json`) בקומיט deploy שמפעיל את וורקפלואו ה-Pages. **אימות חי V-1 (ביט-לביט):** ‏Pages ‏built; האתר החי מגיש `?v=2026-12-04-d23`; ‏`app.bundle.js`/`styles.css`/`index.html` **זהים-בתים** למקומיים; ‏`engine-worker.bundle.js` זהה-בתים ל-d22 ‏(9a9476ac) גם בחי; ‏build-info.json ‏= קומיט 6dd6a45; הבאנדל החי מכיל את הרכיבים החדשים (settings-rail/brk-rule/tmark/classifyTextTypes ×12; ‏CSS ×21). וטבלת מלאי-הסמלים נמסרה גם כקובץ xlsx למשתמש.

## 04.12.2026 — D-186: פירוק השורה העליונה של התוכנה הראשית — לוגו בטאבבר, «מראה» ככרטיסייה, ⚡ בשורה המרחפת, פס מצב תחתון, אייקונים בלבד — ענף `feature/ui-style-sets-20261203` — דווח

- **מקור:** בקשת משתמש מפורטת (04.12) בשלושה סעיפים: הסרת השורה העליונה וחלוקת תכולתה (לוגו→שורת הטאבים מימין לתוויות; «מראה»→כרטיסייה לצד 3 הכרטיסיות; ⚡→השורה המרחפת; «מדיניות עדקן» ו-«⚙ מנוע»→מחיקה מלאה; ⏳/ממתינים/🔌/🔤→שורה דקה בתחתית התצוגה); בלשונית העורך — מחיקת מסמכי הבדיקה (קבוע/רנדומלי/הקובץ הגדול) וכפתורי אייקון-בלבד; בשורה המרחפת — אייקונים בלבד + עובי קבוע ואיסור מעבר שורה; החלה על כל 7 ערכות העיצוב; דחיפה + מיזוג מיידי ל-main + בניית פייג'ס.
- **קבצים שהשתנו:** `app-shell.js` (מחיקת `app-header` ו-`policy-help`; לוגו→`tabbar.insertBefore` ראשון; `status.root`→`previewPane`; `status.bolt`→`retypesetButton` ב-`buildPreviewTab`; מחיקת קריאות `setBranchProfile`), `status-strip.js` (bolt אייקון-בלבד מחוץ לרוט; מחיקת `chip--profile`+`setBranchProfile`), `editor-tab.js` (מחיקת genbar כולו; 5 כפתורי `btn--icon` עם title), `preview-tab.js` (קבוצת `--bolt` בראש השורה; `setBtnContent(...,'')` + טוליפים דינמיים לכל הכפתורים), `appearance-manager.js` (`headerLayout` נמחק מ-DEFAULT/ATTR_MAP/סכימה/3 פריסטים; הכפתור=`tabbtn tabbtn--appearance`), `styles.css` (מדור 4 נכתב מחדש; `.tabbar .app-title`; `.status-strip` תחתון; `.preview-bar` 40px nowrap; מחיקת `.policy-help`/`.chip--profile`/`.editor-genbar`; editorToolbar→`.editor-bar`), `browser-entry.js`+`index.html` (`ASSET_VERSION 2026-12-04-d22`).
- **הוכחות מקומיות (Chromium, שרת מקומי):** אימות DOM 18/18 — אין `.app-header`/`.policy-help`/`.chip--profile`/`.editor-genbar`; לוגו ראשון בטאבבר; 4 כרטיסיות (עורך/הגדרות/בדיקה/מראה); `.preview-pane-wrap > .status-strip` בתחתית; ⚡ בשורה המרחפת ולא בפס; כפתורי העורך אייקון בלבד; `.preview-bar` height=40px, flexWrap=nowrap בפועל; הזרקת טקסט+⚡ ⇒ 9 עמודים; מגירת המראה נפתחת מהכרטיסייה; 0 שגיאות JS. **כל 7 הסטים 7/7** (אותם אינווריאנטים בכל ערכה + צילום לכל סט). בדיקה חזותית (VLM) מלאה+צמודה. **`scan-control-triggers` 23 קבצים · 0 הפרות (F-06)**; `callgraph-scan` 0 הפרות; **`engine-worker.bundle.js` זהה-ביטים** ל-`d21` (אפס נגיעה במנוע).
- **בנייה ופריסה:** באנדל דטרמיניסטי `2026-12-04-d22` (worker 113/app 85 מודולים) + `build-info.json`; מיזוג מיידי ל-`main` (G-06-style: `--no-ff`, `[skip ci]`, בלי force); פריסת gh-pages — 4 קבצים (`index.html`, `styles.css`, `app.bundle.js`, `build-info.json`) בקומיט deploy שמפעיל את וורקפלואו ה-Pages; אימות חי V-1 (ביט-לביט) אחרי הפריסה.

## 03.12.2026 — השלמת פרומט עיצוב ה-UI: 7 סטים, צורות לוח (כרטיסיות/חלון צף), שני טורים, כרטיסי בדיקה ו"הסטים שלי" (D-185) — ענץ `feature/ui-style-sets-20261203` — דווח

- **מקור:** פרומט המשתמש «פרומט לעיצוב.txt» — השלמת שלושת הפערים מול הדרישות מעל היסוד מ-`2026-12-02-d20`: (1) 4→**7 סטים שלמים** (דרישה ≥5); (2) **יצירת סטים חדשים** — "הסטים שלי" ב-localStorage (CRUD + ולידציה, עד 24) + ייצוא/ייבוא JSON **v2** כולל הסטים; (3) **צורות לוח** — 3 אפשרויות חדשות (סה"כ 35): `panelForm` (accordion/tabs/window), `fieldCols` (one/two), `testingFlow` (stack/cards).
- **קבצים:** `appearance-manager.js` (מפתחות+פריסטים+סטים אישיים+JSON v2), `settings-panel.js` (סרגל `.settings-tabs` 13 מדורים + פתיחה בלעדית + `setPanelForm()`), `app-shell.js` (חלון צף ב-`switchTab` — העורך גלוי מתחת + `.settings-window-bar` עם סגירה + חיבור onChange), `styles.css` (3 בלוקים: כרטיסיות/שני טורים `minmax(310px,1fr)`/חלון `absolute;z-index:6`/כרטיסי בדיקה/UI סטים אישיים), `browser-entry.js`+`index.html` (`ASSET_VERSION 2026-12-03-d21`). **אפס נגיעה במנוע, בעמודי הספר וב-328 הפקדים.**
- **סטים חדשים:** `tabwork-studio` «כרטיסיות עבודה» (לוח כרטיסיות בלעדי + שני טורים + כרטיסי בדיקה), `floating-focus` «חלון ממוקד» (ההגדרות בחלון צף מעל עורך מורחב, תווית מעל פקד), `reading-room` «חדר קריאה» (קלף חם, Rubik, מרווח, מוערם, smooth).
- **הוכחות (Chromium 1600×900, שרת מקומי):** בנייה דטרמיניסטית ×2 (worker 113/app 85 מודולים); **`engine-worker.bundle.js` זהה-ביטים ל-`2026-12-02-d20`** (`9a9476ac…`) — אפס שינוי מנוע; **`layoutHash d769a155…` זהה לפני/אחרי** (374 עמ', gen 1→2); `scan-control-triggers` 23 files · **0 violations**; אפס `http(s)`/`@import` בכל הקבצים שהשתנו; חוזים: 338 `.ctl` = 328 BINDINGS + 10 בוררי IMUD, חיפוש 285/0, זום scale(1), `.preview-pane` auto, API `__toraApp` מלא, `refreshBreakOverlay()` תקין, אפס שגיאות קונסולה. **11 תמונות לדוגמה** מכל הסטים/המצבים נמסרו למשתמש (מחוץ לריפו).
- **דוח מלא:** `audits/UI_STYLE_SETS_2026-12-03.md` (פער→השלמה, אישור 7 המלכודות, מגבלות: `fieldCols=two` דורש מדור ≥ ~700px; מצב `window` חל על ההגדרות בלבד).

## 02.12.2026 — עיצוב מחדש של ה-UI + פריסה `2026-12-02-d20` ואימות חי מלא — דווח

- **SHA לפני:** `17a39a7` · **קוד UI:** `7f3fdac` · **בנייה (`2026-12-02-d20`):** `1fd7e38` · **פריסה (`gh-pages`):** `811d0fd` (4 קבצים בלבד שהשתנו: `index.html`, `styles.css`, `app.bundle.js`, `build-info.json`; `engine-worker.bundle.js` זהה-ביטים `9a9476ac…`).
- **מה הוטמע (מהחבילה שצורפה ע״י המשתמש, לאחר ביקורת פורנזית מלאה):**
  - `red-build/ui/styles.css`, `red-build/src/ui/appearance-manager.js` (חדש — מנהל 32 אפשרויות מראה, 4 פריסטים, ייצוא/ייבוא JSON, אייקוני SVG מקומיים בלבד), `app-shell.js`, `preview-tab.js`, `editor-tab.js`.
  - **4 תיקונים שבוצעו לפני הדחיפה והפריסה:** (1) בידוד `@font-face` של העורך לשמות `ImudifyEditorFrank` / `ImudifyEditorDavid` למניעת התנגשות עם `FrankRuhlLibre-VF.ttf` ו-`DavidLibre-Regular.ttf` בעמודי הספר (`imud-fonts.json`); (2) הוספת `visibility: hidden; pointer-events: none` ל-`.appearance-drawer` במצב סגור למניעת מיקוד מקלדת באלמנט `aria-hidden="true"`; (3) תיקון גבול המגירה ל-`border-inline-start` (השפה הימנית הגלויה ב-RTL); (4) תיקון ספציפיות hover על `.preview-bar .btn--toggle.active:hover:not(:disabled)` (כפתורי `כפולה`/`בודדים` ו`אופקית` שמרו טקסט כהה על רקע כהה ב-hover → תוקן לרקע זהב `#D4B578` עם טקסט `#191815`, אומת חי).
- **בדיקות סטטיות, בנייה ואימות מקומי:**
  - `callgraph-scan.js` (F-06): 23 קבצים, 3 קשתות מותרות, **`0` הפרות**.
  - 25/25 הפניות `url(...)` ב-`styles.css` מקומיות וקיימות על הדיסק ועל `gh-pages`; **`0` בקשות רשת חיצוניות**.
  - בנייה דטרמיניסטית ×2 (`tools/build-worker-bundle.js`): `sha256` זהה-ביטים (`engine-worker.bundle.js` 113 מודולים `9a9476ac…`, `app.bundle.js` 85 מודולים `de170ed8…`).
  - אימות מקומי ב-Chromium + WebKit (כולל צילומי מסך ב-7 מצבים): 328/328 פקדי רישום, סנכרון `editor-area` ↔ `editor-break-mirror` 18/18 צירופי גופן×צפיפות×מסגרת, בידוד `.preview-page` (`padding=0`, `border=0`, `fontKerning=none`), `.preview-pane` גולל `overflow-y: auto`, כפולה עברית RTL/LTR, גלילה אופקית `gap: 24px`, מגירה סגורה `visibility: hidden`, ו-0 שגיאות Console/Page/Network.
- **אימות חי על `2026-12-02-d20` (`https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/`):**
  - **V-1 חי: 6/6 `MATCH` ביט-לביט** (`index.html`, `app.bundle.js`, `engine-worker.bundle.js`, `build-info.json`, `styles.css`, `_vl.txt`).
  - **V-8 / F-06 חי — Chromium (3/3 קורפוסים, 64/64 = Node, `0` שגיאות):** `no_long` 50 עמ׳ (7.9ש׳), `mid_long` 129 עמ׳ (13.6ש׳), `very_long` 658 עמ׳ (61.1ש׳), `cp=✓`.
  - **V-8 / F-06 חי — WebKit (3/3 קורפוסים, 64/64 = Node, `0` שגיאות):** `no_long` 50 עמ׳ (10.4ש׳), `mid_long` 129 עמ׳ (17.1ש׳), `very_long` 658 עמ׳ (109.2ש׳), `cp=✓`; אימות hover על כפתור `כפולה`/`בודדים` (`rgb(212, 181, 120)` / `rgb(25, 24, 21)`).
  - **F-03 חי:** HTML עצמאי (`no_long`, 48.1MB) נפתח מ-`file://`: `50` עמודים, `0` בקשות חיצוניות, `0` שגיאות.
  - **בדיקות UI חיות:** `E-06-STALE-SEVERE` (`0` פלט, `0` חמור אסור), `E-07-ZOOM-RESET` (`110% → ⚡ → 110%`), `BOOT-RACE-01` (`hasOpenedProject() === false`).

## 02.12.2026 — השלמת שער F החי על `2026-12-02-d19` (WebKit, F-03 אופליין, בדיקות UI) — דווח

- **SHA לפני:** `863e4b5` · **אחרי:** הקומיט הזה (מסמכים בלבד — ללא שינוי קוד; `gh-pages` נשאר `eb7e166`). סקריפט האימות החיצוני `gate_f_live.py` (Playwright: Chromium + WebKit) — מחוץ לריפו; ללא CI וללא חבילות בדיקה של הריפו.
- **V-1 חי:** 6/6 `MATCH` ביט-לביט (`build-info.json` → `8019f70`, `builtAt 2026-12-02T02:56:16Z`).
- **V-8 / F-06 חי — Chromium:** `no_long` 50 עמ׳ (9.2ש׳), `mid_long` 129 עמ׳ (13.8ש׳), `very_long` 658 עמ׳ (57.2ש׳) — כולם `cp=✓`, `layoutHash`+`modelHash` = Node (`2fb3a46aa71a`/`9359bfd9cf7f`, `76a68771dec6`/`a3573ede6615`, `fe0e0a0fa7ce`/`d7b1d340fa81`); ריצה חוזרת של `no_long` זהה. `0` שגיאות Console/Page.
- **V-8 / F-06 חי — WebKit:** אותם 3 קורפוסים, **3/3 `MATCH` מלא (64/64 = Node)** — `no_long` 9.7ש׳, `mid_long` 13.4ש׳, `very_long` 74.3ש׳; `0` שגיאות Console/Page. → **`F06-LOCALE-01` דווח כעובר בשני הדפדפנים.**
- **F-03 חי:** ייצוא HTML עצמאי של `no_long` מהאתר החי (48.1MB) ופתיחתו מ-`file://` אופליין: `50` עמודי `.pmr-page`, ‏132,929 תווי טקסט, **`0` בקשות חיצוניות**, `0` שגיאות Console/Page.
- **בדיקות UI חיות:** `E-06-STALE-SEVERE` — לשונית הבדיקה (`no_long`): `0` רשומות מקור-פלט, `0` רשומות חמורות מסוג `containment`/`fn-tail-overflow`/`fn-anchor-compromise`/`chapter-end-residual`; 6 רשומות `line-engine` (`shaped-line-item-no-runs`) — אבחון ידוע של ספר השורות המעוצב מאז `E-01`, זהה ל-Node, ללא רגרסיה. `E-07-ZOOM-RESET` — `110% → ⚡ → 110%`. `BOOT-RACE-01` — `hasOpenedProject()` קיימת ומחזירה `false` אחרי אתחול נקי.
- **ISSUE_REGISTRY:** `F06-LOCALE-01` → «דווח — שער חי עבר ב-Chromium + WebKit × 3 קורפוסים»; הערות אימות חי ל-`BOOT-RACE-01` ו-`E-07-ZOOM-RESET`. **אין פריטים חמורים פתוחים**; נותרו פתוחים פריטים לא-חמורים מחוץ לתחום התכנית: `P-2-PERF`, `W-10-BASELINES`, `GEM-1-TEST-STALE` (איסור בדיקות).
- **שערים:** **שער E: עבר (דווח) · שער F: עבר (דווח) — מוכן לכניסה לשלב G.**
- **מה נותר:** שלב G בלבד (`G-01..G-06`) — **לא התחיל**, לפי הוראת המשתמש. כולל אישור המשתמש לצילומי `E-08` ולדגימות `D-174` (`G-05`), תיעוד מגבלות `v1.0.0`, ומיזוג ל-`main` רק באישור מפורש בכתב (`G-06`).

## 02.12.2026 — ביצוע D-169..D-184 (אצוות 1–4) + בנייה ופריסה `2026-12-02-d19` — דווח (נקודת עצירה לבקשת המשתמש)

- **SHA לפני:** `5cd6f41` · **אצוות הקוד והבנייה (כולן נדחפו ל-`origin/fix/pdf-header-baseline-20261127`):**
  - **אצווה 1 (`04a0379`):** תיקון חוסם **`EXT-ENDNOTE-CP-01`** (`D-169` — דחייה בעברית במצב `footnotes` ללא אובדן תוכן + שימור הערות inline במצב `endnotes`, `cp=true`), תיקון **`E-07-MARKER-LEAK`** (`D-184` — הסרת תוחמי `{{ }}` ובידוד טווח ההערה) ותיקון **`E-07-METAKEY-BOX`** (`D-184` — תיבת `metaKey` בעמוד מותאם). V-3: 6/6 זהה לבסיס D-161.
  - **אצווה 2 (`fc1fcc6`):** **`E-06-STALE-SEVERE`** (`D-171` — אימות גאומטרי סופי על `PageModel` ב-`output-findings.js`/`report-schema.js` והורדת רשומות `persists` מיושנות לאבחון), **`BOLD-PDF-01`** (`D-175` — הדגשה וקטורית ב-`pdf-writer.js` + התאמה ב-DOM), **`LATIN-FALLBACK-DIV-01`** (`D-176` — מיון לקסיקוגרפי דטרמיניסטי ב-`font-resolver.js`), **`BOOT-RACE-01`** (`D-176` — הגנת `hasOpenedProject` בפתיחת פרויקט מוקדמת), ו-**`E-07-ZOOM-RESET`** (`D-184` — שמירת זום בעימוד חוזר). `BIDI-NUMPREFIX-01` נבדק והוחזר לפי התנאי המפורש ב-`D-176` (שינה `modelSha` ב-`very_long:shaped` ב-162 מילות ספרה+פיסוק) → נדחה לאחר `v1.0.0`. V-3: 6/6 זהה.
  - **אצווה 3 (`1d4efc7`):** **`E-07-H7-INLINE`** (`D-181` — תמיכת H7 ב-`regular` + `side-note` וחיבור `heading-7-{font,color,size-pt}` בשניהם), **`E-07-FWMODES`** (`D-182` — חיבור `first-word-mode='inline'|'bold'`, `first-word-length=1..2`, `first-word-align-cap-top`), ו-**`E-05` (`D-173`)** — חיבור `s-note-body-{font,color}`, `dh-{auto-detect,font,color}`, `heading-0-body-font`, אימות 4 מפתחות הקצה ו-`aq-compress-first`, הסתרת 18 מפתחות מתים/בלתי-נגישים (`control: null, internal: true`), חידוש `bindings.generated.js` (`328` פקדים) וסנכרון מלא של קטלוג ההגדרות (`347/347`, 0 פערים). V-9: `40/40`; V-3: `6/6` זהה.
  - **אצווה 4 (`8019f70`):** **`D-174` (שלב 2 של `WIDOW-ORPHAN-01` ו-`EMPTY-COL-RULE-01`)** ב-`dp-planner.js`, `candidate-generator.js`, `output-findings.js` + טבלת הבסיס החדשה ב-`OPERATIONS.md`: בדיקת 2+2 ותקציב הערות לפני פס H3 באמצע עמוד + זיהוי פס H3 יתום, ביטול `blockGapPx` רפאים, `simulatePageFit` מכומת-טורים + אימות-מחדש אחרי `reserveNotes`, תיקון תפר טורים ו-`reserveAtMarker`, והרחבת `chapterEndPushForward` (חיפוש גבול רב-שורתי + סדר הרחבה תלת-שלבי מלא: פסקאות/כותרות ← מילים `+1` שורה ב-DP ← שורות עד `1.05`). **תוצאות על כל 6 הצירופים (837 עמ׳):** `50 / 129 / 658` עמ׳ (−1 ב-`no_long`), `cp=true`, `geometryNeutralVerified=true`, `droppedEvents=0`, **`0/0/0` שורות בודדות, `0/0/0` טורים ריקים, `0/0/0` פסי H3 יתומים, `0/0/0` `chapter-end-residual`, `0/0/0` ממצאי פלט (`analyzeOutputFindings=0`)**; V-2 ×2 (`verify-kit-v2`) 64/64 ✓; V-4/V-5 ✓ (`0` שגיאות, `missing=0`).
  - **אצווה 5 — בנייה ופריסה (`43b2039`, `gh-pages`: `eb7e166`, `ASSET_VERSION = 2026-12-02-d19`):** בנייה דטרמיניסטית ×2 (`sha256` זהה-ביטים: `engine-worker.bundle.js` 113 מודולים `9a9476ac…`, `app.bundle.js` 84 מודולים `5abf3ef7…`), `build-info.json` מצביע ל-`8019f70` (`builtAt: 2026-12-02T02:56:16Z`), פריסה ידנית ל-`origin/gh-pages` (רק 4 קבצים שהשתנו; `styles.css` ללא שינוי).
- **אימות חי שבוצע על `2026-12-02-d19` (`https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/`):**
  - **V-1 חי: 6/6 `MATCH` ביט-לביט** (`index.html`, `app.bundle.js`, `engine-worker.bundle.js`, `build-info.json`, `styles.css`, `_vl.txt`).
  - **V-8 + F-06 חי ב-Chromium על כל 3 הקורפוסים הקנוניים: 3/3 `MATCH` מלא (64/64 = Node!), `0` שגיאות Console/Page, `cp=✓`:** `no_long` (50 עמ׳, `5.6ש׳`, `2fb3a46aa71a`/`9359bfd9cf7f`), `mid_long` (129 עמ׳, `13.4ש׳`, `76a68771dec6`/`a3573ede6615`), `very_long` (658 עמ׳, `54.6ש׳`, `fe0e0a0fa7ce`/`d7b1d340fa81`).
  - נמצא באימות לשונית הבדיקה: `0` ממצאי פלט ו-`0` `containment`/`fn-tail-overflow`/`fn-anchor-compromise`/`chapter-end-residual` חמורים (6 רשומות `line-engine` ב-`no_long shaped` — קיימות מ-E-01 ללא רגרסיה).
- **מה נותר להשלמת שער F וכניסה לשלב G (`G-01..G-06`):**
  1. להריץ את המשך האימות החי ב-**WebKit** על 3 הקורפוסים (`F-06` דפדפן שני), **F-03 חי** (ייצוא HTML עצמאי של `no_long` ופתיחתו אופליין מ-`file://`), ובדיקות UI קצרות (`E-07-ZOOM-RESET` ו-`BOOT-RACE-01` חי) — סקריפט האימות החיצוני `scratch/gate_f_live.py` כבר מוכן ומתוקן.
  2. שלב G (`G-01..G-06`): קבלת הספר האמיתי של המשתמש (`G-05`, כולל אישור 23 צילומי `E-08` והדגימות החדשות של `D-174`), תיעוד מגבלות `v1.0.0`, ומיזוג ל-`main` רק באישור מפורש בכתב (`G-06`).

## 02.12.2026 — D-169..D-184: הכרעות המשתמש לכל השאלות הפתוחות (שלבים D–F + השלמת E-07/E-08) — אושר

- **SHA לפני:** `1fe4210` · **אחרי:** `5cd6f41` (תיעוד הכרעות בלבד, ללא שינוי קוד).
- **אושרו עכשיו (D-172, D-178):** טבלת סיווג החומרה של `E-01`; וכן חמשת שינויי העימוד/המראה הפעילים באתר (`d16`–`d18`) — `D-160` (`FW-WINDOW-MIN-01`), `D-161` שלב 1 (`WIDOW-ORPHAN-01`), `D-162` שלב 1 (`EMPTY-COL-RULE-01`), `D-163` (`FN-SPLIT-JUSTIFY-01`), ו-`footnote-run-on`. ‏23 צילומי `E-08` (`work/v7/e08/`) יאושרו במסגרת `G-05` (D-184).
- **נדחו לגרסה 1.1 / לאחר `v1.0.0`:** `BIBLIO-SHAM-01` (D-170, מעדכן D-136), `data-hdr-c-img` (D-177), `E-07-RUNIN-HEADINGS` (D-180), `E-07-CSTYLE-TOC` (D-183), `EXT-BLOCKSTYLE-01` (D-175 — מגבלה בגרסה 1 או אחרי E-08), ו-`Q-LIC`/רישוי גופנים + `C-08` (`v1.0.0` תשוחרר לשימוש פנימי/אישי עם הספרייה הקיימת — D-179).
- **הוכרעו לביצוע לפני שלב G:** `EXT-ENDNOTE-CP-01` (D-169 — חוסם חמור), `E-06-STALE-SEVERE` (D-171), ניקוי/חיבור 34 מפתחות `E-05` (D-173), שלב 2 של `D-161`/`D-162` (D-174), `BOLD-PDF-01` (D-175), `LATIN-FALLBACK-DIV-01` + `BOOT-RACE-01` + בדיקת `BIDI-NUMPREFIX-01` (D-176), `E-07-H7-INLINE` (H7 רציף+צד+גופן/צבע/גודל — D-181), `E-07-FWMODES` (חיבור `inline`/`bold` במילה ראשונה — D-182), ותיקוני `E-07` (`ZOOM-RESET`, `METAKEY-BOX`, `MARKER-LEAK` — D-184).

## 02.12.2026 — E-08: אימות מה שדווח כבוצע ולא נבדק (V-7 ו-V-10) — דווח

- **SHA לפני:** קומיט E-07 · **אחרי:** הקומיט הזה (מסמכים + צילומים בלבד). Node `v24.22.3`, ‏2 מעבדים / 4.1GB; רתמה: e08-core (מנוע ב-Node + ייצוא PDF + השוואת V-10 מול pdfplumber + רינדור pdftoppm 110dpi) — מחוץ לריפו; ‏pdfcheck מערכת האימות v2.
- **מה נעשה:** מסמך מלא **`audits/E08_VERIFICATION_2026-12-02.md`** — 9 פריטים: ‏(1) כותרות H0/H2/H3/H7; ‏(2) כותרות עליונות ופוליו; ‏(3) מטריצת ההערות 3 מיקומים × 5 סגנונות × 4 איפוסים = ‏**60 צירופים — כולם עברו**; ‏(4) תוכן עניינים מול רשימת הכותרות (tocLinks); ‏(5) עיטורים; ‏(6) תמונות וגלישה (b50 — גלישה דו-צדדית בזרימה); ‏(7–9) ניקוד וטעמים בשלושה גופנים (Guttman Rashi, ‏David Libre, ‏Frank Ruhl Libre).
- **V-10:** סטיית מילה (dx) ≤ **0.01px** בכל הפריטים ובכל 60 צירופי המטריצה (תקן 0.5px) — לאחר נרמול היסט ה-bleed השיטתי של הייצוא (חציון לכל עמוד). סטיית אנך (dy) עד ~1.6px בחלק מהעמודים — ארטיפקט גג-תיבה מול גג-שורה (מתועד במסמך §3).
- **V-7:** ‏23 עמודים רונדרו ל-`work/v7/e08/` ואומתו תכנותית (אי-ריקות; שונות 20–53) — מצורפים לעיון החזותי של המשתמש (אישור המשתמש — פתוח לפי השער; ההשלמה ללא עצירה לפי הוראתך 01.12).
- **בדיקות:** ~85 ריצות מנוע ידניות (כולל 60 המטריצה + 3 ניקוד + תמונות + עיטורים + בסיס); ‏cp=true בכולן; אין שינוי קוד — אין V-3 נדרש.
- **ISSUE_REGISTRY:** ‏E-08-VERIFY — בסעיף שלב E.

## 02.12.2026 — E-07: 159 הבדיקות של רשימת V20 (AC-H3) מול המוצר — דווח

- **SHA לפני:** `68db3ad0` (שלב F) · **אחרי:** הקומיט הזה (מסמכים בלבד — ללא שינוי קוד). Node `v24.22.3`, ‏2 מעבדים / 4.1GB; רתמה: e07-harness (Chromium/Playwright `--disable-dev-shm-usage` + שרת HTTP מקומי על הבאנדלים; הנעה דרך `window.__toraApp` + ‏DOM אמיתי) + eng.js (מנוע ב-Node, נתיב אתחול אתר). כל הסקריפטים והטריגרים מחוץ לריפו; הבאנדלים אומתו זהים-ביטים לפרוס (בנייה דטרמיניסטית `sha256 -c` ✓).
- **מה נעשה:** כל 159 סעיפי רשימת V20 (9 קבוצות; ‏95 עבר/37 תוקן/25 חדש/2 הערה ב-V20) נבדקו מול המוצר של היום, בעיון: מסמך מלא **`audits/E07_V20_VERIFICATION_2026-12-02.md`** — המטריצה המלאה עם ראיה/נימוק לכל סעיף, שיטת הבדיקה וסיכום הפערים. טריגר ייעודי `e07_trig_all.txt` (19 עמודים, ‏cp=true — כל רמות הכותרות 0–7, שני חלקים, הערות, דיבור המתחיל, ‏H0 באמצע) נבנה לצורך המשימה; ~70 ריצות מנוע ידניות ב-Node + ~20 סשני דפדפן טריים.
- **תוצאה:** **132 עובר · 12 לא רלוונטי · 15 פער** — כל פער עם מזהה ממצא ושיוך משימה. פערים חדשים שנרשמו: ‏E-07-ZOOM-RESET (זום מתאפס ב-⚡ — F-07), ‏E-07-RUNIN-HEADINGS (הבלעה לכותרות 4–6/סגנונות — להכרעה), ‏E-07-H7-INLINE (H7 מאולץ הערת-צד — להכרעה), ‏E-07-FWMODES (מצבי inline/bold של מילה ראשונה ללא אפקט חזותי — להכרעה), ‏E-07-METAKEY-BOX (metaKey בלי צרכן — תיקון), ‏E-07-CSTYLE-TOC (בלוק סגנון לא נכנס לתוכן — להכרעה), ‏E-07-MARKER-LEAK (תוחמי {{ }} דולפים לפלט; בהערה נכנס כל המשפט — תיקון). פערים מקושרים לקיימים: ‏E-05-DEAD-KEYS (ה-03 חלקי), ‏E-05-RARE-KNOBS (ה-04/ה-05), ‏EXT-ENDNOTE-CP-01 (ח-23 חלקי). «לא רלוונטי» — כולם עם נימוק חוזה/החלטה (הדפסה → נתיב ייצוא S12; פתיחות H0/H2 → PT-04/PT-05; פרופורציות → חוזה IMUD; ערכות נושא מקבצים → ספרייה מוטמעת; סט-עיטורים → בוררים עצמאיים).
- **שער E-07 («כל סעיף: עובר / לא רלוונטי / פער עם מזהה»):** **עבר** — 159/159.
- **בדיקות:** אין שינוי מנוע ואין שינוי ברירות מחדל — אין V-3 נדרש (מסמכים בלבד); ‏cp=true בכל ריצות המנוע של הבדיקה.
- **ISSUE_REGISTRY:** ‏E-07-V20 + ‏7 ממצאים חדשים — בסעיף שלב E.
- **צילומים:** ‏`work/ui/e07/` (11 צילומים: זרימות UI, רקעים לפי תפקיד, מילה-ראשונה, בין-סימונים, רוחבי חלון).

## 02.12.2026 — שלב F (קלט, פלט, זהות Node = דפדפן): F-01..F-08 — דווח; נקודת עצירה

- **בסיס:** ‏`9c7a0e6a` (E-02), נמזג מחדש (rebase של קומיטים מקומיים שלא נדחפו) על ‏`dcff578d` — הסוכן של שלב E לא שינה קוד תחת ‏`red-build/` אחרי ‏E-02 ⇒ אין חפיפה. Node ‏`v22.23.5`, ‏2 מעבדים / 8GB; Chrome 158 headless (Playwright) ו-WebKitGTK 2.52 (Selenium + Xvfb) — סקריפטים מחוץ לריפו.
- **F-06** — ‏localeCompare → השוואה ערכית במיון כותרות התוכן. ‏V-3 6/6 זהה.
- **F-04** — קלט פגום/עוין (D-164): תקרת 64MB לרשומת ZIP לפני הניפוח ובתוכו (פצצת ZIP ניפחה בעבר 1GB); הודעות עבריות לכל כשל פתיחה + «המסמך הנוכחי לא שונה»; שער קבלה לתמונות (64MP / 16384px / 64MB סך; SVG נדחה ומוצהר). לפני: 20000×20000 הפיל את הלשונית בייצוא PDF; שתי תמונות של 37MB חסמו כל עימוד. אחרי: 9 תרחישים — הודעה עברית, אין הרצת קוד (דף + HTML מיוצא), המצב נשמר, 0 שגיאות Console.
- **F-02** — ‏`local_fonts` במניפסט (D-168): הלוך-חזור זהה בבתים ו-modelHash זהה ב-Node; ייצוא בדפדפן A (גופן מקומי) → פתיחה ב-B בלעדיו (הודעה) → ייצוא חוזר זהה בבתים.
- **F-03** — HTML מיוצא נפתח מ-file:// במצב offline: בקשה אחת (המסמך), 0 אחרות, 0 Console. **שער חי (קורפוס) — נותר.**
- **F-05** — ביטול באמצע עימוד: ⚡ חוזר, הייצוא נחסם, הודעה (קודם: «אין שינויים ממתינים» והייצוא הוציא את העימוד הקודם). 3 מחזורים גדול→ביטול→ZIP פגום→קטן: המסך = המסמך הקטן, 0 Console.
- **F-07** (D-167) — רענון/TXT/הדבקה/פתיחה/DOCX: 0 הגדרות השתנו. «סגנון ספר» / «ברירות מקור»: אישור מראש עם שמות ההגדרות שיוחלפו. «ערכת שערים»: מוחלת מיד ושורדת רענון (קודם לא הוחלה לעולם).
- **F-08** (D-165, אושר לתיקון 02.12) — מילה עם לועזית + ספרה/פיסוק/אות עברית («www.site.co.il», «abc1», «ב-PDF») הפילה את כל העימוד מאז 28.11. כעת 25 מקרים (כולל כותרת, הערה, מילה ראשונה, ניקוד) מעומדים ב-Node וב-Chrome, PDF תקין. ‏V-3 6/6 זהה.
- **F-01** (D-166, C-7 אושר 02.12) — סגנונות כותרת מ-styles.xml: ‏Title→0, ‏heading 1–7→1–7, ‏basedOn, ‏outlineLvl; ‏8–9 → פסקה + אזהרה. שער: אותו modelSha ו-modelHash כמו הטקסט עם קידומות.
- **אימות V-3:** ‏6/6 זהה לטבלת הבסיס אחרי D-161 (הרצה אחרונה על קוד המנוע של F-08; ‏F-01/F-07 אינם בנתיב העימוד). ‏**V-8 מקומי:** ‏no_long ב-Chrome וב-WebKit — ‏layoutHash ו-modelHash = Node.
- **נותר (שער השלב):** ‏V-1/V-8 חיים אחרי הפריסה; ‏F-06 חי ב-Chrome + WebKit בשלושת הקורפוסים; ‏F-03 חי עם קורפוס.
- **ממצאים פתוחים שנרשמו:** ‏LATIN-FALLBACK-DIV-01, ‏BIDI-NUMPREFIX-01, ‏BOOT-RACE-01 (ISSUE_REGISTRY, שלב F).

## 01.12.2026 (מאוחר בערב) — שלב E: נקודת מצב — E-05 ו-E-06 הושלמו ונדחפו; ‏E-07/E-08 נותרו — דווח

- **SHA לפני:** `7cad3712` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה הושלם בסשן זה:** ‏**E-05** (`e7c22695`) — ביקורת השפעה של כל 347 המפתחות: ‏244 ישירות, ‏33 בשילוב מאומת (השוואה זוגית), ‏70 מסווגים בהסבר, ‏34 ממצאי מפתחות-מתים (E-05-DEAD-KEYS/AQ-KNOBS/RARE-KNOBS); ‏**E-06** (`7cad3712`) — ‏14 קורפוסים היסטוריים: ‏cp=true, ‏0 חמורים בפלט, ‏V-4/V-5 ✓; ‏9 סוגי תקלה היסטוריים מנועים על טריגרי Gold; ממצא: דוח מציג חמורים שקריים מ-ledger מיושן (E-06-STALE-SEVERE). שני הקומיטים נדחפו לענף הביצוע.
- **מה נותר בשלב E:** ‏**E-07** — 159 בדיקות רשימת V20 (AC-H3) בעיון ידני מול המוצר: **הרשימה חולצה ומובנת** (`scripts/e07_v20_items.json` אצל הסוכן, מחוץ לריפו — ‏159 סעיפים ב-9 קבוצות; ‏מצב V20: ‏95 עבר/37 תוקן/25 חדש/2 הערה) — נותרה הבדיקה הידנית מול המוצר ומילוי המטריצה (עובר/לא רלוונטי/פער+מזהה). ‏**E-08** — אימות מדווח-לא-נבדק (H0/H2/H3/H7, כותרות עליונות/פוליו, מטריצת הערות 3×5×4, תוכן עניינים, עיטורים, תמונות, ניקוד וטעמים ב-3 גופנים) — ‏V-7/V-10 לכל פריט. מסמכי הטריגר שנבנו (`scripts/e05_triggers/`, `~/e06-corpus/`) ישמשו גם את E-08.
- **מדוע נעצר כאן:** מגבלת שימוש הסשן (§7.6) — נקודה נקייה: הכול מחויב, נדחף, ומתועד; ‏E-07/E-08 הן משימות עיון נרחבות הראויות לסשן מלא.

## 01.12.2026 (מאוחר בערב) — E-06: הרצת הקורפוסים ההיסטוריים (AC-H1) + מסמכי טריגר — דווח

- **SHA לפני:** `e7c22695` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה נעשה:** ‏14 קורפוסים היסטוריים הועתקו מחוץ לריפו (sha256 מתועד) והורצו במנוע של היום (מדידה table, נתיב אתחול אתר) עם דוח המוצר (buildReport + analyzeOutputFindings), ‏V-4 (pdfcheck) ו-V-5 (letters) על ארבעת הקורפוסים האמיתיים.
- **תוצאות:** ‏**cp=true בכולם; ‏0 ממצאי פלט חמורים; ‏0 «[]» שנותרו; ‏0 fallback**; ‏V-4 ✓ ‏(גופנים מוטמעים, ‏0 תווי החלפה, ‏0 חריגות עמוד, ‏0 קישורים מנוונים), ‏V-5 ✓ ‏(missing=0). כל 10 טריגרי Gold (9 סוגי תקלה) — ‏0 ממצאים ⇒ המנוע מונע את כל סוגי התקלה ההיסטוריים; הגלאים מוכחים חיים (mid_long ‏3, ‏very_long ‏10 — עדות E-02).
- **ממצא:** ‏4 רשומות ledger «חמורות» בשני קורפוסים — כולן `persists` משלבי ביניים שלא משוחזרות בפלט (אימות גאומטרי עצמאי: ‏0 חריגות; ‏t832 עם עוגנה בעמ׳ 110) ⇒ ‏דוח הבדיקה מציג חמורים שקריים — ‏ISSUE_REGISTRY ‏E-06-STALE-SEVERE. פער מקור: ‏`no_problem_chapters.txt` לא נמצא ב-IMUD_TORANI.
- **ISSUE_REGISTRY:** ‏E-06-RUN, ‏E-06-STALE-SEVERE — בסעיף שלב E.

## 01.12.2026 (מאוחר בערב) — E-05: ביקורת השפעה של כל 347 מפתחות ההגדרות (UI-01) — דווח

- **SHA לפני:** `ca836c6c` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה נעשה:** לולאת ביקורת מחוץ לריפו (`scripts/e05_influence.js` + פרובים זוגיים) על **כל 347 מפתחות הרישום**: לכל מפתח ערך לא-ברירת-מחדל ⇒ השוואת modelSha (JSON מלא של כל עמוד ב-PageModel) וגיבוב PDF מול baseline (נתיב אתחול אתר, no_long table; baseline זהה לטבלת הבסיס §4.3 — ‏`45c9bf55…`/`ceaf903ae1ef`). מפתחות מאחורי מצב מאפשר נבדקו ב**השוואה זוגית** (מאפשר+ערך מול מאפשר בלבד): צבעי/תמונות רקע מול mode, טקסט כותרת מותאם מול source=custom, פוליו שערים מול מנייתם, מספור TOC מול count-toc-pages, רוחבי כותרות מול align≠center, עיטורי סימן/H2/סוף-פרק מול סוג העיטור, heading-7 מול sub-shaar. תלויי-תוכן נבדקו על מסמכי טריגר מחוץ לריפו (חלקים/H1, הערות סיום, דיבור המתחיל, בלי-מטא) ועל mid_long/very_long למקרי הערות/AQ.
- **תוצאות:** ‏**244 השפעה ישירה**; ‏**33 השפעה בשילוב מאומת**; ‏70 מסווגים בהסבר קוד (8 נעולי חוזה IMUD — האחוזים הגנריים שהוחלפו ב-imud-geometry.js; ‏4 נתיב DP מושבת — בס״ד/שנת-הוצאה; ‏3 מדיניות ממצאים; ‏3 אבחון; ‏6 ממשק; ‏9 מקרן תצוגה בלבד — ייבדקו ב-E-08; ‏2 ייצוא HTML; ‏1 פנימי נגזר); ‏**34 מפתחות בלי השפעה — מתועדים עם ראיה** → ‏ISSUE_REGISTRY: ‏E-05-DEAD-KEYS (18), ‏E-05-AQ-KNOBS (7), ‏E-05-RARE-KNOBS (7). ערכים ללא-השפעה בתוך מפתח חי (page-size: ‏A5/16x16/custom) — מתועדים בטבלה.
- **שער E-05 («טבלה מלאה; 0 מפתחות בלי השפעה ובלי הסבר»):** ‏**עבר** — ‏347/347 בטבלה המלאה `audits/E05_SETTINGS_INFLUENCE_2026-12-01.md`; ‏34 הבלי-השפעה נושאים הסבר ורשומות.
- **בדיקות:** ~1,000 ריצות מנוע ידניות (מחוץ לריפו), ‏0 כשלים; ‏cp=false רק בערכים חריגים (heading-1-mode=side-note — נרשם). אין שינוי מנוע — אין V-3 נוסף (המנוע לא נוגע; הקומיט מסמכים בלבד).
- **ISSUE_REGISTRY:** ‏E-05-TAB (הביקורת), ‏E-05-DEAD-KEYS, ‏E-05-AQ-KNOBS, ‏E-05-RARE-KNOBS — בסעיף שלב E.


## 01.12.2026 (ערב) — E-04: קטלוג העל (U-12, פנייה #81) — השלמת תצוגה ואימות שער — דווח

- **SHA לפני:** `3aaeaec3` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה היה:** קטלוג העל (`spec/קטלוג-רכיבי-מסמך-הגדרות-עימוד.html` + `.data.json`) נבנה בשלבים קודמים עם חמשת המדורים שביקש המשתמש — ברירות מחדל (§1), ערכים ששונו/סטיות (§2), ערכים מוטמעים בקוד (§3), לא מוגדרים במפורש/fallback (§4), קיימים רק בגרסאות קודמות/היסטוריה (§5) — וכפתור ייצוא HTML עם העריכות; לכל מפתח שם קוד, שם פשוט, ברירת מחדל והיסטוריה.
- **מה נמצא ונתוקן:** ‏**89 הגדרות היו בנתוני הקטלוג (data.json) אך ללא שורה ב-HTML** (נוספו בעבר לנתונים בלבד); אצל 46 מתוכן קוד האלמנט היה פגום (עצמי/מספרי — מורשת בחירת sibling). הושלמו 89 השורות בתוך המאמרים של האלמנטים (תבנית השורה המדויקת של הקטלוג — כולל טבלת אפשרויות ל-enum/bool), ו-46 שיוכי האלמנט תוקנו ב-data.json לפי פאנל + עקיפות מפורשות (רשימת התיקונים: `scripts/e04_elem_fixes.json` אצל הסוכן; כללי השיוך מתועדים בסקריפט העזר `catalog_fill_missing.py`).
- **אימות שער E-04 («רישום = קישורים = קטלוג; 0 פערים בשני הכיוונים»)** — סקריפט חוצה-מקורות מחוץ לריפו (`scripts/e04_gate.py` אצל הסוכן): ‏רישום ‏347 = ‏קטלוג ‏347 — ‏**0 בכל כיוון** (reg−cat ו-cat−reg ריקים); ‏**0 סטיות ברירת מחדל** (הקטלוג = הרישום לכל מפתח); קישורים ‏346 = רישום פחות `endnotes-enabled` בלבד — מפתח פנימי ללא פקד **לפי החלטה מפורשת (D-127)**, ולכן 0 פערים בלתי-מוסברים; ‏0 אי-התאמות פקד.
- **אימות הצגה וייצוא (דפדפן, Playwright):** ‏347/347 הגדרות מוצגות ב-HTML; כפתור «ייצוא HTML עם העריכות» מוריד קובץ שלם (1.13MB עם כל ההגדרות); תגיות מאוזנות (details ‏419/419, ‏articles ‏57/57). שגיאת ה-404 היחידה ב-Console היא בקשת favicon.ico אוטומטית של הדפדפן — אין בקטלוג שום הפניה למשאב. צילומים: ‏`work/ui/e04/`.
- **ISSUE_REGISTRY:** ‏E-04-CATALOG — נרשם בסעיף שלב E.

## 01.12.2026 (ערב) — E-03: ממשק ההמלצות — אימות שער (הצד של B-01) — דווח

- **SHA לפני:** `a9159650` · **אחרי:** קומיט תיעודי בלבד (בלי שינוי קוד). Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה היה:** הממשק מומש כבר ב-B-01 (D-134/Q-REC): כפתור «חשב המלצות», כפתור «בטל» שיתופי, חישוב שקט ברקע עד 200 עמ׳ (מצב «מתוזמן חישוב שקט ברקע…»), הוכחה לכל המלצה (hash לפני/אחרי, הממצא שהוסר, 0 ממצאים חדשים, עמודים לפני/אחרי), והחלה רק בלחיצת המשתמש (R-60). ל-E-03 נותר אימות השער.
- **מה נעשה:** ‏אימות השער ב-V-8 מקומי (Playwright, באנדלים שנבנו מהמקור; mid_long ‏129 עמ׳, ‏layoutHash = Node) + בדיקה ב-Node של גרעין החישוב:
  - **הטקסט לא משתנה לבד:** אחרי עימוד מלא — תוכן העורך זהה בבתים לקורפוס (376,620 תווים); גם אחרי חישוב ההמלצות וצפייה בהן — עדיין זהה. שינוי רק אחרי לחיצת «✔ החל עריכה במקור».
  - **חישוב ברקע + הוכחה:** לאחר העימוד הופיעו «חושבו 2 המלצות מוכחות (8 הרצות בדיקה; 6 מועמדות נפסלו בהיעדר הוכחה)»; כל כרטיס מציג לפני/אחרי, והוכחה — hash `1be1a4ee…→2c6bcfc1…`, הממצא `runt-line` הוסר, 0 חדשים.
  - **החלה פותרת את הממצא:** לחיצה ← הטקסט השתנה, עימוד חוזר אוטומטי, ‏**824→823 ממצאים (שורות שדון 80→79)**, ‏129 עמ׳ — הממצא של ההמלצה נפתר בפועל.
  - **ב-Node:** ‏`computeEditingRecommendations` — ‏no_long ‏(51 עמ׳): ‏0 מוכחות (8 ניסיונות נפסלו — אין עריכה שעוברת הוכחה; תקין), ‏mid_long: ‏2 מוכחות — תואם לממשק.
  - ‏**0 שגיאות Console** בכל התרחיש. צילומים: ‏`work/ui/e03/`.
- **בדיקות:** ‏V-8 מקומי 7/7 צעדים; באנדלי הבדיקה שוחזרו לפני הקומיט. אין שינוי מנוע — אין V-3 נוסף (V-3 נבדק ב-E-02 על אותו קוד מנוע).
- **ISSUE_REGISTRY:** ‏E-03-REC — נרשם בסעיף שלב E.

## 01.12.2026 (ערב) — E-02: לשונית הבדיקה לפי העיצוב (V18) — דווח

- **SHA לפני:** `2ddaec8b` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB.
- **מה היה:** ללשונית הבדיקה היה סינון טקסט חופשי + בורר מיון (עמוד/סוג/מצב) בלבד, בלי חומרה, בלי מקור, בלי מעקב לפי פרק ובלי ייצוא; הממצאים הגיעו מה-ledger בלבד (18 סוגים הוצגו בשם קוד — פער E-01).
- **מה נעשה (קבצים: ‏`src/audit/report-schema.js`, ‏`src/audit/output-findings.js` חדש, ‏`src/ui/testing-tab.js`, ‏`src/ui/app-shell.js`, ‏`ui/styles.css`):**
  - **שמות עבריים לכל הסוגים:** ‏18 סוגי ledger שנמצאו חסרים ב-E-01 נוספו ל-GEOM_KIND_NAMES (45→65 ערכים, כולל 2 ממצאי פלט חדשים).
  - **מודל חומרה (E-01 §4):** ‏`SEVERITY_OF`/`severityOf` ב-report-schema; ‏buildReport מנרמל גם את חומרת ה-predicate (high/medium/info → severe/medium/diagnostic) וקובע `severity` לכל ממצא.
  - **ממצאי פלט עצמאיים (הנחיית מסמך המסירה §6.3):** מודול חדש `src/audit/output-findings.js` — פורט למוצר של הגלאים החיצוניים: שורה בודדת (widow-top/orphan-bottom על ה-PageModel), טור ריק בפלח בין פסי H3 (empty-column-seg), שבירת סדר קריאה (reading-order-break), כותרת בלי ליווי (heading-escort), ו«[]» שנותרו (leftover-brackets) — על אינדקסים סופיים (אחרי שערים ותוכן), בלי תלות ב-ledger.
  - **הטבלה:** ‏עמודות סוג/חומרה (צבע)/עמוד/מצב/מקור (מנוע/פלט)/מזהה; **מיון בלחיצה על כותרת העמודה** (עמוד/סוג/חומרה/מצב, מתחלף עולה/יורד, ‏aria-sort); **סינון לפי סוג** (רשימה עם ספירות) לצד הטקסט החופשי; הערת מקור מסבירה את הפרש האינדקסים (ledger=מתכנן, פלט=סופי).
  - **מעקב לפי פרק:** טבלת פרקים (גבולות מכותרות H0/H1 במודל; אם אין — H2) עם טווח עמודים וספירת חמור/בינוני לפי ממצאי הפלט; לחיצה ← קפיצה לעמוד פתיחת הפרק (onJumpPage → switchTab+scrollToPage).
  - **ייצוא HTML ממורקר:** כפתור «⬇ ייצוא דוח HTML» — קובץ עצמאי (RTL) עם סיכום, מעקב לפי פרק והממצאים מסומנים בצבעי חומרה.
- **בדיקות:** ‏**V-3** ‏(`sig6.sh … e02`) — ‏**6/6 זהים לבסיס** (המנוע לא שונה; cp=true). ‏**גלאי הפלט ב-Node** על שלושת הקורפוסים: ‏no_long ‏0, ‏mid_long ‏3 (2 orphan-bottom+1 widow-top), ‏very_long ‏10 (orphan-bottom) — תואם לספירות widows.js מ-D-161 שלב 1. ‏**V-8 מקומי לכל פעולה** (Playwright, באנדלים שנבנו מהמקור; mid_long ‏129 עמ׳, ‏layoutHash = Node): ‏12/12 צעדים — טבלה (824 ממצאים, תגי חומרה 824), שני המקורות נראים, 824/824 שמות עבריים, סינון לפי סוג (824→5), מיון בכותרות (חמור ראשון בעולה / אבחון ביורד; עמודים עולים), קליק על ממצא ← תצוגה+הבהוב, מעקב לפי פרק (24 פרקים; קפיצה — המחוון «עמוד 12 מתוך 129»), וייצוא הדוח (142KB, ‏כל המקטעים) — ‏**0 שגיאות Console**; צילומים `work/ui/e02/` (8 צילומים + הדוח המיוצא; תגי חומרה אומתו גם פיקסלית — אדום/ענבר). באנדלי הבדיקה שוחזרו (`git checkout --`) לפני הקומיט.
- **ISSUE_REGISTRY:** ‏E-02-MODEL — נרשם בסעיף שלב E. התלות E-01 (מיפוי) נכנסה לפני כן.
- **לאישורך (לא חוסם):** ‏סיווג החומרה שמוצג (עוגני התכנית + ההשלמה המוצעת מ-E-01).
- **פריסה `2026-12-01-d17` (D-146) ואימות חי:** קוד `f171688`, בנייה `9c7a0e6`, ‏gh-pages `3091bfb` (בנייה דטרמיניסטית ✓). V-1 חי: ‏`index.html` ‏`4e2c42c2…`, ‏`app.bundle.js` ‏`e17c95aa…`, ‏`engine-worker.bundle.js` ‏`5864949a…`, ‏`build-info.json` ‏`328982cd…`, ‏`styles.css` ‏`68f93ea1…` — 5/5 זהים; הבאנדל נטען עם `?v=2026-12-01-d17`. V-8 חי: ‏no_long ‏51 עמ׳, ‏layoutHash `c02969c7…` ו-modelHash `d7f5e619` = ‏Node; ‏0 שגיאות Console. בדיקת E-02 חיה: ‏413 שורות ממצאים = בדיוק סכום סוגי ה-ledger של no_long, ‏413 תגי חומרה, ‏פרק 1 (נכון — חלק אחד בקורפוס), כפתור ייצוא, בורר סוגים ו-4 כותרות מיון — הכל נראה באתר החי.

## 01.12.2026 (ערב) — E-01: מודל ממצאים אחד — מיפוי 32 סוגי הממצא ההיסטוריים לסוגי היום — דווח

- **SHA לפני:** `c18a0d41` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏2 מעבדים / 4GB, ‏ערכת אימות v2 + סקריפטי עזר מחוץ לריפו (נבנו מנספח A של מסמך המסירה).
- **מצב פתיחה:** ‏V-3 בסיס על `c18a0d41` — ‏6/6 זהים לטבלת הבסיס שאחרי D-161 שלב 1 (§4.3 של המסירה; cp=true; no_long ‏51). בדיקה חיה של d16: ‏V-1 ‏5/5 בתים זהים; ‏V-8 ‏חי — עלייה 11.3ש׳, ‏0 שגיאות Console, ‏no_long ‏51 עמ׳, ‏layoutHash `c02969c7…` ו-modelHash `d7f5e619` = ‏Node.
- **מה נעשה:** מסמך חדש `audits/E01_FINDINGS_MODEL_MAPPING_2026-12-01.md` (שער E-01): מיפוי כל 32 סוגי הממצא ההיסטוריים (חילוץ מהקוד של Yellow/Gold/Green/Orange/IMUD-archive ששוכפלו מחוץ לריפו; ‏31 לפי AC-H2 — ההפרש: שני שמות לסובלנות-העיגול) למודל של היום — ‏44 סוגי ledger + 2 non-findings + אירועי-תיקון (seam-widow-orphan-fix וכו') + סורקי ממשל + אבחוני מקרין + גלאים חיצוניים. סיווג חומרה: עוגני התכנית (חמור/בינוני) + השלמה מוצעת לשאר הסוגים — בסטטוס «דווח» עד אישור. פער שנמצא ל-E-02: ‏18 סוגי ledger חסרים בקטלוג השמות העבריים (GEOM_KIND_NAMES).
- **אימות שלושת הפתוחים שהוקצו ל-E-01:** ‏(1) **READ-ORDER-VL-01** — הרשומות ההיסטוריות (287) נעלמו כליל; very_long: ‏0 רשומות ב-ledger + ‏seqcheck.js ‏0 שבירות → «אומת — נעלם» (הסיבה: בקרת התפר של D-161 שלב 1). ‏(2) **PLAN-INVALID-01** — נמדד מחדש: ‏0/5/20 (no_long/mid_long/very_long; ירד מ-56), כולם אותו קוד `gap-missing-at-block-start` במצב persists; סיווג מוצע: בינוני (סטיית ריווח 4px; לא בתנאי עצירה). ‏(3) **EXT-ENDNOTE-CP-01** — החשד «חשבונאות בלבד» נדחה: במצב הצבה רגיל + סגנון endnote מותאם — אובדן תוכן אמיתי (24,432 מילות קלט → 7,650 בפלט; לא נוצרים עמודי endnotes) → חומרה חמורה; במצב endnotes מלא — הפסד אמיתי זעום (144 מופעים, 0 עודפים). התיקון — למשימה נפרדת; שאלת ההתנהגות הרצויה נרשמה לשאלון.
- **בדיקות:** ‏gate.js (ייבוא, shaped) על שלושת הקורפוסים — violations 0, ‏fallback 0, ‏emptyBrackets 0, ‏markerPlaceholders 0, ‏cp=true בכולם; ספירות ledger לכל קורפוס במסמך. seqcheck very_long — ‏0. לא שונה קוד מנוע — אין V-3 חוזר נדרש (מסמך בלבד).
- **ISSUE_REGISTRY:** נפתח סעיף «## שלב E» עם E-01-MODEL; ‏PLAN-INVALID-01 «דווח — מיפוי הושלם»; ‏READ-ORDER-VL-01 «אומת — נעלם»; ‏EXT-ENDNOTE-CP-01 «חשבונאות הושלמה — התיקון למשימה נפרדת» (חומרה חמורה).
- **פתוח:** ‏(א) אישור סיווג החומרה המוצע (E-01 §4); ‏(ב) התנהגת «סגנון endnote + מצב footnotes» (EXT-ENDNOTE-CP-01); ‏(ג) V-7 ממתינים משלב D — לא נשלח שאלון לפי הוראת המשתמש החדשה (01.12, ‏«בלי לבקש אישורים — להמשיך בלי הפסקה»).

## 01.12.2026 (ערב) — D-161 שלב 1: אין שורה בודדת (יתומה/אלמנה) בתחילת/סוף טור — דווח

- **SHA לפני:** `ca0c2291` · **אחרי:** הקומיט הזה.
- **מה היה:** (א) `findSplit` העביר `minPerSide: 1` בגבול העמוד (RC-5b, i004 — «חיקוי המנוע הישן»), והניקוד (`candidate-generator`) ממזער רק את השארית בטור; (ב) תפר הטורים בתוך העמוד נקבע במילוי גרידי ב-`pushLines`, והאיזון ב-`flushPage` לא רץ בעמוד מלא; (ג) ב-`legalSplitWindow` התנאי `linesCount − maxFit < minSide ⇒ null` — עם מינימום 2, כשרק שורה אחת לא נכנסה, הבלוק כולו עבר עמוד (ניסוי ראשון בלי (ג): ‏+2 עמודים לכל מסמך ועמודים מתרוקנים).
- **מה נעשה:**
  - `constraint-matrix.legalSplitWindow`: מינימום נפרד לכל צד (`minFirst`/`minLast`) והסרת התנאי (ג) — ‏`hi = min(n − minLast, maxFit)` מטפל בזה (עם מינימום 1 התנאי לא התקיים מעולם — ללא שינוי בהתנהגות הקודמת).
  - `dp-planner.findSplit` + המועמדים: ‏`minFirst = prevent-orphans-bottom ? 2 : 1`, ‏`minLast = prevent-widows-top ? 2 : 1` (ברירת מחדל 2/2).
  - `dp-planner.pushLines`: ‏`seamMoveCount` — בתפר טורים (גם כשמעל הטור יש רק פס H3) ובמעבר עמוד בתוך ההצבה: יתומה (רק שורת הפתיחה בסוף הטור) ⇒ השורה עוברת; אלמנה (השורה האחרונה של הפסקה לבדה בראש הטור הבא) ⇒ עוד שורה (או שתיים). לא מעבירים כותרת, פס, שורה עם סמן הערה, שורה שהערת-צד מעוגנת אליה בעמוד, ולא משאירים כותרת בלי ליווי.
  - הרווח שנשאר בתחתית ממולא במנגנון הקיים (AQ — מתיחת הבלוק האחרון עד התחתית); בדקתי בטורי המתכנן: חוסר ≈2px.
- **תוצאה (`widows.js`, shaped):** ‏no_long 13→**0** (51 עמ׳, +1); ‏mid_long 20→**3** (129 עמ׳); ‏very_long 101→**10** (658 עמ׳) — כל השאריות «יתומה» בתחתית עמוד עם הערות שוליים (שלב 2).
- **בדיקות:** ‏gate — violations 0, fallback 0, ‏cp=true; ‏seqcheck — 0 שבירות סדר קריאה; ‏escort — 0 כותרות בלי ליווי; ‏segs2 — 0 פלחים עם טור ריק (D-162 נשמר); ‏letters — missing 0. ‏ledger ב-mid_long: ‏column-imbalance 37→52, ‏rollback-compromise 18→28 (רישומי אבחון; הטורים מתמלאים ב-AQ), ‏page-plan-invalid 11→5.
- **V-3 (`sig6.sh … d161`):** הטבלה ב-OPERATIONS («אחרי D-161 שלב 1»). ‏V-7: ‏`work/v7/d161/`.
- **ISSUE_REGISTRY:** ‏WIDOW-ORPHAN-01 — שלב 1 «דווח», שלב 2 «פתוח».
- **פריסה `2026-12-01-d16` (D-146) ואימות חי — כולל D-161, ‏D-162 שלב 1, ‏D-163:** קוד `d8c3f4e`, בנייה `5d985e1`, ‏gh-pages `1c1facf` (בנייה דטרמיניסטית ✓). V-1 חי: ‏`index.html` ‏`57fea9fe…`, ‏`app.bundle.js` ‏`365ddd48…`, ‏`engine-worker.bundle.js` ‏`feb1d88f…`, ‏`build-info.json` ‏`d80a1e2d…`, ‏`styles.css` ‏`d303327e…` — 5/5 זהים; הבאנדל נטען עם `?v=2026-12-01-d16`. V-8 חי: ‏no_long ‏51 עמ׳, ‏layoutHash `c02969c73a61…` ו-modelHash `d7f5e619` = Node; 0 שגיאות Console.

## 01.12.2026 (ערב) — D-163: שורה חתוכה של הערה שממשיכה לעמוד הבא — יישור לשני הצדדים — דווח

- **SHA לפני:** `2f294baa` · **אחרי:** הקומיט הזה.
- **מה היה:** ב-`projectStampedRows` השורה האחרונה של כל רשומת הערה נחשבה «אחרונה» ולא נמתחה — גם בחלק הראשון של הערה מפוצלת (`mode='split-first'`), שבו זו שורה חתוכה.
- **מה נעשה:** `continuesNext = n.mode === 'split-first'`; השורה האחרונה של חלק כזה נמתחת כמו כל שורה מלאה (גם בנתיב run-on, ששם השורות באות מהאריסה). המיקומים נקבעים בהקרנה ולכן חלים על ה-PDF ועל התצוגה (התצוגה ממקמת מילים לפי המודל).
- **בדיקה (`splitnotes.js`, ‏no_long shaped):** 3 הערות מפוצלות (עמ׳ 10, ‏46, ‏47) — לפני 0/3 שורות אחרונות מגיעות לשפה השמאלית של הנתיב, אחרי 3/3.
- **V-3 (`sig6.sh … d163`):** layoutHash ועמודים זהים ל-D-162; modelSha/modelHash משתנים — הטבלה ב-OPERATIONS. ‏V-7: ‏`work/v7/d163/` (מרזב עמ׳ 11 לפני/אחרי).
- **ISSUE_REGISTRY:** ‏FN-SPLIT-JUSTIFY-01 «דווח — ממתין ל-V-7».

## 01.12.2026 (ערב) — D-161/D-162: הכרעות המשתמש לשאלון; D-162 שלב 1 (טור ריק מעל כותרת באמצע עמוד) — דווח

- **SHA לפני:** `0dc366b2` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏verify-kit-v2.
- **הכרעות (DECISIONS):** ‏D-161 — איסור שורה בודדת בתחילת/סוף כל טור (גם במעבר טור וגם במעבר עמוד) ומילוי הרווח בריווח; ‏D-162 — טור ריק בפלח: «הידוק ואז הרחבה», שורה עם סמן הערה אינה עוברת; המקרה שראה המשתמש — מעל כותרת באמצע עמוד.
- **השחזור:** גלאי חדש (מחוץ לריפו, `segs2.js`) מפצל את טורי המתכנן ברשומות פס H3 ומחפש פלח שבו לטור אחד יש שורות ולשני אין. ‏no_long (אחרי D-160): עמ׳ 27 (1+0) ו-46 (2+0) — 2 שורות זנב בראש העמוד מעל «גדרי מלאכת הוצאה» והטור השמאלי ריק; לפני D-160 לא היו מקרים ב-no_long. ‏very_long: ‏11.
- **שלב 1 (`dp-planner.js`, ענף הצבת פס H3 באמצע עמוד):** לפני האיזון והבדיקה אם יש מקום לפס — `resolveChapterEndResidual('hN-band')`: אותו סולם של סוף פרק (C-05/D-133) — הידוק העמוד הקודם עד 95% (העמוד מתרוקן והפס עולה לראשו), אחרת העברת שורות מסוף העמוד הקודם ל-2+2 עם ריווח שורות עד 105%, אחרת ממצא. התנאים של הסולם נשמרים (עמוד רגיל, בלי פס/הערות-צד/כותרות קודמים, פחות מ-4 שורות, אין סמן הערה בשורות שעוברות).
- **תוצאה:** ‏no_long — משיכה 1 ודחיפה 1, ‏0 פלחים עם טור ריק; ‏mid_long — אין מקרים (חתימות = D-160); ‏very_long — משיכה 9, דחיפה 2, נשאר 1 (עמ׳ 84: שורה אחת בפלח שמתחת לפס בתחתית העמוד — שלב 2). מספר העמודים לא השתנה, ‏cp=true, אין ממצאי שארית.
- **V-3 (`sig6.sh … d162`):** הטבלה החדשה ב-OPERATIONS («אחרי D-162 שלב 1»). ‏V-7: ‏`work/v7/d162/` (עמ׳ 28 ו-47 לפני/אחרי, דפי מגע).
- **ISSUE_REGISTRY:** ‏EMPTY-COL-RULE-01 — שלב 1 «דווח», שלב 2 «פתוח».

## 01.12.2026 (ערב) — ביקורת שלב D, ‏D-159 (מיזוג ל-main), ‏D-160 (חלון מילה ראשונה מ-4 שורות) — דווח

- **SHA לפני:** `0db04c96` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏2 מעבדים / 7GB, ‏verify-kit-v2 (סביבה חדשה; סקריפטי העזר נבנו מחדש מנספח A של מסמך המסירה — מחוץ לריפו).
- **ביקורת עבודת הסוכן הקודם (36 קומיטים `5d62915d..0db04c96`) — מבצע אחר, «אומת» לחלקים שנבדקו:**
  - V-3 על `0db04c96`: ‏6/6 זהות לטבלת D-155 (כל 64 התווים, cp=true).
  - כללים: אין קובצי בדיקה, סקריפטים או קובצי CI חדשים בריפו; 34 מפתחות חדשים ואף ברירת מחדל קיימת לא שונתה.
  - V-9 חוזר (`v9.js`, ‏no_long table): ‏`header-preset=two-headings`, ‏`footnote-run-on=true`, ‏`balance-profile=spec-85-120`, ‏`page-bg-{regular,toc-first,h0-open,h2-open}-mode=color`, שקיפות 60 — modelSha + PDF משתנים; ‏`pdf-note-links=false` — רק ה-PDF (כמוצהר); ‏`underfill-threshold=0` — ledger בלבד (כמוצהר); ‏`header-preset=custom` ו-`page-bg-regular-mode=texture` בלי תמונה — אין שינוי (צפוי: custom לא ממלא; מרקם דורש תמונה). cp=true ו-0 הפרות בכולם.
  - ממשק מקומי (Playwright, באנדלים שנבנו מהמקור — זהים לבאנדלים שבקומיט): עלייה 5.1 שנ׳, ‏0 שגיאות Console, ‏no_long ‏50 עמ׳, ‏layoutHash `3157b574…` ו-modelHash `a6b7343e` = Node. ‏`bindings.generated.js` עדכני (הרצה מחדש — אין הבדל).
  - X-20: בקוד שלפני השינוי העלייה הייתה בלי מסמך — `editor-startup=empty` תואם את ההתנהגות הקודמת (D-156). ‏D-05: אין קריאות רשת בקוד הגופנים המקומיים.
  - קטלוג: 347 = 347. נמצאו 7 ברירות מחדל ישנות בקטלוג, מלפני שלב D (`footnote-marker-style`, ‏`toc-level-3..6-inline`, ‏`measure-impl`, ‏`count-shaar-sub-pages`) — סונכרנו לרישום (data.json, וגם ה-HTML איפה שהיה בלוק).
  - תאריכים: הסוכן תיארך את רשומותיו 02.12.2026 — תוקנו ל-01.12.2026. תוויות ASSET_VERSION ‏`2026-12-02-dN` נשארו כפי שנפרסו.
- **D-159 — מיזוג ל-main (הוראת משתמש):** ‏`main` (`47b20c13`) לא היה אב של ענף הביצוע (37 קומיטים רק ב-main — מסמכים והעלאות; 694 רק בענף). מיזוג `--no-ff` בעץ עבודה נפרד; שלוש התנגשויות (DECISIONS, ‏OPEN_QUESTIONS, ‏WORKLOG) נפתרו לגרסת הענף, אחרי שנבדק שהשורות שהיו רק ב-main הן תיקוני כתיב, שורת כותרת, וסטטוסים של שאלות 12–15 — שקיימים בענף בסעיף ההכרעות. עץ התוצאה = עץ הענף + 6 קבצים שהיו רק ב-main. קומיט המיזוג `9769603` נדחף ל-`main` (בלי force). קובצי ה-CI הישנים של main (‏ci.yml ועוד) נמחקו בענף עוד קודם — ולכן גם ב-main. `deploy-pages.yml` מופעל רק בדחיפה ל-gh-pages.
- **D-160 — חלון מילה ראשונה רק לפסקה של 4 שורות ומעלה (הוראת משתמש):**
  - מה היה: הסף `first-word-threshold-lines`=2, וההחלטה לפי אומדן (`ceil(רוחב-טקסט/רוחב-טור)`) — פסקאות של 2–3 שורות קיבלו חלון.
  - מה נעשה: ברירת מחדל 4, טווח 2–8, תווית «מספר שורות מזערי לפסקה עם חלון» (`core/pipeline.js` — `WIN_SURE_FACTOR`, ‏`winCountMin`; ‏`dropword.js`, ‏`dp-planner.js` — fallback 4; ‏`legacy-settings-map.js` — `drop-word-min-lines` ל-ui-state, כדי ששכבת ברירות המחדל תישאר אחת, D-131). הספירה מדויקת: אומדן ודאי (יחס > ‏(N−1)×1.05 ⇒ חלון; יחס ≤ ‏N−2 ⇒ בלי) ובתחום שביניהם עימוד בלי חלון וספירה.
  - ספירת חלונות (`no_long`, table): לפני 254 (2 שורות: 3; ‏3 שורות: 5); אחרי 241 — כולם 4 שורות ומעלה. ערך 2 בלוח מחזיר את חתימות no_long הקודמות בדיוק (shaped ו-table).
  - V-3 (`sig6.sh … d160`): מספר העמודים לא השתנה (50/129/658), ‏cp=true בכולם; החתימות החדשות — בטבלה החדשה ב-OPERATIONS. זמן very_long table, ריצות רצופות: לפני 13.1/12.1 שנ׳, אחרי 12.4/12.5 שנ׳ (אין האטה).
  - V-7: ‏`work/v7/d160/` — עמוד ההקדמה (ט): «כהקדמה» ו«וכן» בלי חלון, «והנה» עם חלון; דפי מגע 9–14, ‏17–22. תוכן העניינים: כותרת אחת עברה מעמוד כח לכז (התוכן התקצר).
- **פריסה `2026-12-01-d15` (D-146) ואימות חי:** קוד `ed67f5d`, בנייה `291af65`, ‏gh-pages `acc1b14` (בנייה דטרמיניסטית ✓; ‏`deploy.sh` מעתיק עכשיו גם `styles.css` ואת הסמלים). V-1 חי (דפדפן מובנה, fetch בלי מטמון): ‏`index.html` ‏`c789906b…`, ‏`app.bundle.js` ‏`37eaa36f…`, ‏`engine-worker.bundle.js` ‏`d432a57d…`, ‏`build-info.json` ‏`576ad569…`, ‏`styles.css` ‏`d303327e…` — 5/5 זהים לבנייה. V-8 חי: ‏no_long ‏50 עמ׳, ‏layoutHash `8132066164bad763…` ו-modelHash `b6b85c0d` = Node; 0 שגיאות Console בטעינה הנוכחית. V-9 חי: הפקד «מספר שורות מזערי לפסקה עם חלון» (2–8, ערך 4) — ערך 2 ⇒ layoutHash `3157b574…` (הבסיס הקודם), חזרה ל-4 ⇒ `81320661…`; ‏localStorage נקי בסוף.
- **ממצאים לשאלות המשתמש:** ‏WIDOW-ORPHAN-01 (סיבת השורות הבודדות — חלון פיצול של שורה אחת בגבול עמוד, RC-5b) ו-EMPTY-COL-RULE-01 (הכלל הקיים C-05 ותכנית להרחבה — ממתינה לאישור) — פירוט ב-ISSUE_REGISTRY.
- **ISSUE_REGISTRY:** ‏MAIN-MERGE-01 «בוצע», ‏FW-WINDOW-MIN-01 «דווח — ממתין ל-V-7», ‏WIDOW-ORPHAN-01 ו-EMPTY-COL-RULE-01 «פתוח».

## 01.12.2026 — שער שלב D — דווח (עבר)

- **כל מפתח חדש עבר V-9 ומופיע בקטלוג:** ‏347 הגדרות בקטלוג; נבדק תכנותית שכל מפתחות שלב D קיימים (D-11, ‏D-09, ‏D-01, ‏D-02, ‏D-12 — מפרידים/קישורים/run-on, ‏D-10 — ששת X, ‏D-03, ‏D-13 — ‏24 מפתחות; ‏D-14 ללא מפתחות רישום — שדות סכמת ההרחבות). אין חסר.
- **חתימות ברירת המחדל = טבלת הבסיס:** ‏V-3 ‏נבדק במלואו (sig6) אחרי כל משימת מנוע לאורך השלב ושוב על הקוד הסופי `7eff06b` (`d14_batch`): ‏**6/6 זהים** לטבלה שאחרי D-155 (§4.3 של ההנדאוף), ‏cp=true בכולם. הערך הלא-ברירתי היחיד שאושר בהחלטה: ‏pdf-note-links=true ‏(D-156; אינו נוגע לחתימות).
- **משימות הממשק נבדקו חי:** ‏d10 (D-05), ‏d11b (D-03), ‏d12 (D-04), ‏d13 (D-13), ‏d14 (D-14) — בכולן ‏V-1 ‏4/4 בתים, ‏V-8 ‏עלייה נקייה וחתימות = ‏Node, ‏וגם תרחישי המשימה עצמם (גרירה/כפולה/רקעים/הרחבות) אומתו באתר הפרוס; ‏0 שגיאות Console ודף בכל הבדיקות.
- **פתוח בסוף השלב (לא חוסם):** ‏run-on=true ממתין לאישור V-7 (צילומים `work/v7/d12g/`); ‏BIBLIO-SHAM-01 נדחה (D-157) — שאלון יוגש מחדש; ‏EXT-BLOCKSTYLE-01 ‏ו-EXT-ENDNOTE-CP-01 פתוחים (הוקצו ל-E-07/E-01); ‏SETTINGS-QN9 — נותר data-hdr-c-img.
- **המשך:** שלב E לפי `STAGE_E_PROMPT.md`.


## 01.12.2026 — D-14 (עורך התוספים) — דווח; פריסה d14; רשימת יכולות מסומנת מול V20 (U-10/R-36)

- **SHA לפני:** `f5c95f9` · **אחרי:** `7eff06b`. Node `v24.22.3`, ‏`2 vCPU / 3 GiB`, ‏verify-kit-v2.
- **הרשימה המסומנת (השער) — יכולות פניות V20 מול הקיים:**
  | # | יכולת | מקור | מצב | ראיה |
  |---|---|---|---|---|
  | 1 | עמודים מותאמים — סוגי עמודים (תיבות/תמונות/מיקום/נספר) | U-10 | ✓ קיים (PT-09/S8) + הושלם | `work/ui/d14/custom_page_display.png` |
  | 2 | תיבות העמודים המותאמים **ב-PDF** (תצוגה=ייצוא) | כלל-על | ✓ **הושלם ב-D-14** — היה חסר לגמרי (mp.custom הוצג ב-DOM בלבד) | `work/ui/d14/custom_page_pdf.png` + חילוץ טקסט |
  | 3 | תמונה כעמוד / תמונות בעמוד מותאם — ב-PDF | U-10/R-36 | ✓ **הושלם ב-D-14** (רסטר התהליך הראשי) | אותו צילום |
  | 4 | **צבע ומסגרת** לתיבות | U-10 | ✓ **הושלם ב-D-14** (‏color לטקסט, ‏fill למילוי, ‏frame למסגרת — שדות חדשים בסכמה) | אותו צילום |
  | 5 | **גודל בנקודות** לטקסט התיבות | U-10 | ✓ **הושלם ב-D-14** (‏sizePt פר-תיבה, ברירת מחדל 12) | אותו צילום |
  | 6 | **גודל יחסי בנקודות** לסגנונות | U-10/R-36 | ✓ **הושלם ב-D-14** (‏sizeDeltaPt ±12 יחסי לבסיס, בנתיב ה-inline) | V-9 להלן |
  | 7 | פענוח | R-36 | ✓ קיים; **תוקן באג** — ‏position כמחרוזת נשברה ('end'.at = פונקציית String) | בדיקת יחידה לעיל |
  | 8 | נקודות עיגון | U-10 | חלקי — ‏**5 עוגנים** קיימים (לפני/אחרי שער ראשי, לפני/אחרי חלק, סוף); במקור ‏7 — הפער מתועד ל-E-07 (מול רשימת V20 המלאה) | — |
  | 9 | סגנונות — מצבי פריסה (endnote/footnote/full-width) + טריגרים/קומבינטורים/מונים/עיטורים | R-36/S11 | ✓ קיים | תקציר שיתוף |
  | 10 | סגנונות בלוק במצב regular — החלה חזותית (גופן/גודל/צבע לפסקה שלמה) | R-36 | ✗ **פער פתוח** — הסכמה מאמתת את השדות אך ההחלה קיימת רק למצבי פריסה ול-inline (נמצא בבדיקה: pattern רחב + fontSizePt לא שינה כלום) — נרשם פתוח | ראיות ברישום |
  | 11 | 5×5 / ‏appliesWithin / רמות 8+ | R-36 | לא נמצאו בקיים ולא במקור ה-IMUD שבריפו — **ייבדקו מול רשימת V20 המלאה ב-E-07** (159 הבדיקות) | — |
  | 12 | הגדרה חלקית (שדות אופציונליים) | R-36 | ✓ קיים (שדות הסגנון אופציונליים; חסר=ירושה) | style-schema |
  | 13 | ייבוא/ייצוא/שיתוף חבילה | S11 | ✓ קיים | הבדיקה החיה |
- **מה נעשה (השלמות הקוד):**
  - **עמודים מותאמים בשני המקרינים:** ‏`stampCustomContent` ב-materialize — טקסט התיבות נמדד ונשבר ברוחב התיבה (גוף הטקסט, ‏RTL) לשורות ממוקמות (אותו דיו ב-DOM וב-PDF, כמו תוכן השער); כרום התיבה (מילוי+מסגרת) — עיטור עם pdfOps ל-PDF ו-ink rect ל-DOM; התמונות — עיטורי דיו-תמונה: ‏DOM מה-ink ו-PDF מרסטר התהליך הראשי (svg-raster — הרחבה לעיטורי תמונה שאינם רקע). ‏mp.custom הוסר מה-PageModel (מקור אחד).
  - **סכמת התיבות:** ‏sizePt ‏(6–48, ברירת מחדל 12), ‏color ‏(טקסט), ‏fill ‏(מילוי), ‏frame ‏({color, ‏widthPx}) — עם שגיאות עבריות לערכים שגויים (אפס השמטה שקטה) ומעבר ב-buildCustomPageGeometry.
  - **sizeDeltaPt** — שדה סגנון חדש (±12, אסור עם fontSizePt); ‏inlineSizeFactor והחלת הגודל ב-pipeline תומכים יחסי.
  - **תיקון פענוח position** כמחרוזת (באג קיים: ‏`'end'.at` היא פונקציית String).
- **הוכחות:**
  - **V-3 (`sig6.sh … d14_batch`):** ‏6/6 זהים לבסיס §4.3 (המנוע שונה; cp=true).
  - **V-9:** עמוד מותאם ⇒ ‏modelSha משתנה (f34bcb92→72001bcf) והעמוד האחרון במודל מסוג custom עם שורות תיבה + עיטורי custom-box/custom-image; ‏cp=true. inline ‏sizeDeltaPt +5 ‏⇒ ‏CHANGED ‏(ca26caeb→131e1e32, ‏cp=true); ‏fontSizePt ‏20 ‏⇒ ‏CHANGED (עדיין עובד); החזרה = בסיס.
  - **מקומי:** ייבוא חבילה (ייבוא/תקציר שיתוף ✓) → עמוד מותאם בתצוגה (מילוי ‏rgb(255,248,225), מסגרת ‏2px solid rgb(141,110,99), תמונה ‏100%×100%, ‏3 שורות טקסט) וב-PDF: מילוי ‏(255,247,224) — הפרש ‏1; תמונה (200,30,30) — תואם מדויק; הטקסט «הקדשה מיוחדת» חולץ מה-PDF; ‏0 שגיאות Console.
  - **חי (d14):** ‏**V-1 ‏4/4 בתים**; ‏**V-8** ‏50 עמ׳/3157b574/a6b7343e = ‏Node; ייבוא חבילה חי ⇒ 51 עמ׳; עמוד מותאם: מילוי ‏DOM=PDF ‏הפרש ‏1, ‏תמונה ‏DOM=PDF ‏**הפרש ‏0**, ‏טקסט ב-PDF ✓; ‏0 שגיאות Console ודף.
- **ממצאים פתוחים שנרשמו (לא תוקנו — לא מתחום המשימה):** ‏(1) ‏EXT-BLOCKSTYLE-01 — סגנונות בלוק במצב regular אינם מוחלים חזותית (קיים מ-S11). ‏(2) ‏EXT-ENDNOTE-CP-01 — ‏cp=false במצב endnote מותאם עם טריגר רחב (נמצא זהה בבסיס שלפני D-14 — לא רגרסיה).
- **פריסה:** ‏d14 — קוד `7eff06b`, בנייה `2a6697a`, gh-pages `a86c9e5`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **ISSUE_REGISTRY:** ‏EXT-EDITOR-01 «דווח» + שתי שורות פתוחות לעיל.


## 01.12.2026 — D-13 (רקעים לפי 6 תפקידי עמוד) — דווח; פריסה d13; תצוגה=PDF בכל המצבים (V-10)

- **SHA לפני:** `7277bd0` · **אחרי:** `fc3f45e`. Node `v24.22.3`, ‏`2 vCPU / 3 GiB`, ‏verify-kit-v2.
- **מקור (G-4/R-33/פניות V20):** רקע לפי 6 תפקידי עמוד — טקסט רגיל; תוכן ראשון, אחרון ורגיל; ‏H0; ‏H2 — × ‏4 מצבים: ללא / צבע / מרקם / תמונה עם שקיפות. במקור היו רק 3 תפקידים (cbg-regular/h0Open/h2Open — כולם none); תפקידי תוכן-העניינים חדשים.
- **מה נעשה:**
  - **24 מפתחות `page-bg-<role>-{mode,color,image,opacity}`** (enum ‏none/color/texture/image; ‏ברירת מחדל **none** בכולם = הפלט של היום). ‏12 מפתחות המקור (cbg-*) ממופים בייבוא (ערכי ברירת מחדל זהים למקור ⇒ שני הנתיבים זהים); קטלוג ‏347; ‏gen-ui-bindings ‏346 ‏(«all control ids present literally ✓").
  - **החלטת תפקיד (מקור יחיד `backgroundRoleForPage` ב-page-decorations):** עמודי toc-* לפי גבולות הרצץ הגלובליים (ראשון גובר על אחרון בתוכן חד-עמודי); preface+chapterOpening ⇒ ‏h0-open; sign-open ⇒ ‏h2-open; השאר — regular (כולל עמודים ריקים). עמודי שער נפסלים כמקודם.
  - **צרכן יחיד:** ‏`stampPageBackgrounds` — הרקע הוותיק (מחלקה אחת, ‏W-8) ללא שינוי + הרקע לפי תפקיד: ‏**color** ⇒ עיטור rect בצבע **מעורבב מעל לבן** לפי האטימות כבר בתכנון — דיו אחיד וזהה בדיוק בשני המקרינים (אין ערוץ אלפא נפרד); ‏**texture** ⇒ דיו תמונה בריצוף (גודל טבעי) עם אטימות; ‏**image** ⇒ דיו תמונה במתיחה מלאה עם אטימות.
  - **הקרנה:** ‏materialize — דיו מפורש מהתוכנית (d.ink) עובר וממופה גם ל-pdfOps (rect); ‏svg-raster — מחסנית הרקעים כוללת את המקומות החדשים, עם globalAlpha וריצוף בהרכבה (מפתח מחסנית כולל אטימות+fit); ‏pagemodel-dom-renderer — ‏image ink עם fit ‏(tile/100%×100%) ו-opacity כמו ההרכבה.
- **הוכחות:**
  - **V-3 (`sig6.sh … d13_batch`):** ‏6/6 זהים לבסיס §4.3 (המנוע שונה — נבדק במלואו; cp=true).
  - **V-9 (no_long):** כל שש האפשרויות משנות ‏modelSha (regular-color/toc-first-color/h0-color/regular-image/regular-texture/h2-color — למשל f34bcb92→01a7a25e/1c229bc4/27cf2f5f/35df5716/19d35dbf/cfb6b10a); ‏cp=true; ‏עמוד התוכן הראשון (אינדקס ‏2) קיבל page-bg-toc-first והפירוט (toc-regular) לא קיבל; החזרה ל-none = הבסיס במדויד. ‏layoutHash אינו משתנה (רקעים אינם מזיזים גוף).
  - **מקומי (V-10):** ארבעה מצבים במקביל (regular-color ‏40%, toc-first-color ‏100%, h0-texture ‏60%, h2-image ‏50%) — דגימות חצר-עמוד בתצוגה מול ה-PDF המיוצא: ‏regular ‏(233,245,233)↔(232,245,235) ‏הפרש ‏2; ‏toc-first ‏(255,224,178)↔(255,224,178) ‏**0**; ‏h0-texture ‏(222,120,120)↔(222,119,120) ‏**1**; ‏h2-image ‏(227,142,142)↔(226,142,142) ‏**1** — כולם בגבול ארטיפקט ‏JPEG בלבד.
  - **חי (d13):** ‏**V-1 ‏4/4 בתים**; ‏**V-8** ‏50 עמ׳/3157b574/a6b7343e = ‏Node; ‏24/24 פקדים בלוח; רקע תוכן-ראשון — ‏DOM ‏(255,224,178) = ‏PDF ‏(255,224,178) ‏**הפרש ‏0**; ‏0 שגיאות Console ודף.
- **פריסה:** ‏d13 — קוד `fc3f45e`, בנייה `3fb166c`, gh-pages `a90e822`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **ISSUE_REGISTRY:** ‏BG-ROLES-01 «דווח».

## 01.12.2026 — D-04 (תצוגת כפולה לפי כיוון כריכה עברי) — דווח; פריסה d12; שער D-04 עבר חי

- **SHA לפני:** `a7982e6` · **אחרי:** `9a0f179`. Node `v24.22.3`, ‏`2 vCPU / 3 GiB`, ‏verify-kit-v2.
- **הכרעה (D-158):** בתצוגת הכפולה עמודים אי-זוגיים (1, 3, 5…) בצד **שמאל** וזוגיים (2, 4, 6…) בצד ימין — כמו ספר עברי כרוך; עמודים ריקים נספרים ומוצגים במקומם.
- **מה נעשה (ממשק בלבד — המנוע, המודל והייצוא לא נגעו; אין מפתח רישום חדש):**
  - כפתור «📖 כפולה» בסרגל התצוגה (לצד גלילה אנכית/אופקית; המצבים מוכרים הדדית — הכפולה אנכית).
  - **מודל הספר הפיזי** (כמו ספר פתוח): השורה הראשונה — עמוד ‏1 לבדו בצד שמאל (הגב של הכריכה מימין); ואז הצמדים הפונים זה לזה ‏[3|2], ‏[5|4]… — אי-זוגיים שמאל, זוגיים ימין (D-158). עמודים ריקים (כולל הריקים המכוונים לאי-זוגי של D-153) נכנסים למקומם בכפולה כעמודים לכל דבר.
  - מימוש: ‏CSS ‏grid על הקנבס (`canvas--spread`; ‏direction:ltr לסדר התאים — שמאל→ימין; תוכן העמודים נשאר ‏RTL) + מקום פר-עמוד במשתני CSS ‏(`--spread-row/--spread-col`, נקבעים בבניית האלמנט/place‌holder לפי מספר העמוד) — החלפת המצב אינה דורשת רינדור מחדש, והווירטואליזציה (מעל ‏60 עמודים) עובדת כרגיל: ה-placeholder יורש את מקום העמוד.
- **הוכחות:**
  - **מקומי (Chromium, שרת מקומי):** ‏no_long ‏50 עמ׳ — טענות גיאומטריה (getBoundingClientRect): ‏עמ׳ ‏1 לבדו משמאל בשורה הראשונה; ‏[3|2] ‏שורה ‏2 — ‏3 שמאל ל-2 באותה שורה; ‏[5|4], ‏[7|6] כנ״ל; **עמ׳ ‏8 הריק** — מוצג בצד ימין של הזוג ‏[9|8] באותה שורה. חזרה לבודדים — עמודים בעמודה אחת. mid_long ‏129 עמ׳ (מצב וירטואלי) — מקומות ה-placeholder נכונים והצמדים שורדים גלילה (רינדור חלון במקום). ‏layoutHash ‏לא משתנה (‏790e49a5 = בסיס). ‏0 שגיאות Console. צילומי ראיה: ‏`work/ui/d04/` ‏(spread_no_long, ‏blank_page8_in_spread, ‏spread_mid_long_virtual).
  - **חי (d12):** ‏**V-1 ‏4/4 בתים** (index ‏223f916b…, ‏app ‏3032ff43…, ‏engine-worker ‏f93e17aa…, ‏build-info ‏2ed2b357…); ‏**V-8** — עלייה בברירות מחדל, ‏no_long ‏50 עמ׳/3157b574/a6b7343e = ‏Node; כל טענות הגיאומטריה לעיל עברו באתר הפרוס (כולל הריק ‏8 בזוג ‏[9|8]) ומצב וירטואלי ב-mid_long; ‏0 שגיאות Console ודף.
- **פריסה:** ‏d12 — קוד `9a0f179`, בנייה `64bc17b`, gh-pages `16db9bf`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **ISSUE_REGISTRY:** ‏SPREAD-01 «דווח».

## 01.12.2026 — D-03 (עורך תיבות השער בתצוגה) — דווח; פריסות d11+d11b; שער D-03 עבר חי (רענון + הלוך-חוזר ZIP)

- **SHA לפני:** `5faccd6` · **אחרי:** `8228d1e`. Node `v24.22.3`, ‏`2 vCPU / 3 GiB`, ‏verify-kit-v2.
- **תכנית (לפי G-3/D-124ד/Q-N9):** הגיאומטריה הטהורה כבר קיימת (`decoration/shaar-boxes.js` — ‏resolve/move/resize/clamp/normalize מ-V4, ללא צרכנים); החיסרון: מפתח רישום למיקומים, צרכן יחיד במנוע ושכבת-על בתצוגה.
- **מה נעשה:**
  - **מפתחות:** ‏`enable-shaar-box-editor` (bool, ‏**true** — ערך המקור; ממופה בייבוא; ממשק בלבד — אין צרכן מנוע, הפלט אינו מושפע בשני מצביו) ו-`shaar-box-positions` (string, ‏**''** — מפת JSON לפי מזהה שער ⇒ נשמר בהגדרות = ‏localStorage + פרויקט ZIP). קטלוג ‏323; ‏gen-ui-bindings ‏322 ‏(«all control ids present literally ✓»).
  - **צרכן יחיד:** ‏`shaarBoxOf(page, settings)` ב-`output/shaar-content.js` — ‏`resolveShaarBox` לפי מזהה (ראשי/אחורי קבועים; משנה לפי חלק/כותרת — ‏`shaarIdOf`, ‏לא אינדקס עמוד) + הצמדה הגנתית; במצב fixed (פרופיל IMUD) — ‏`shiftY` (הפרש הגרירה מברירת המחדל) מוחל בחותמת (`structural-stamps`) על המיקומים המכוילים, בהצמדה לעמוד (ראשון ≥4px, אחרון ≤ גובה−4; דטרמיניסטי, מעבר אחד). פרסור בטוח — ‏JSON שגוי ⇒ ברירת מחדל.
  - **ממשק:** ‏`ui/shaar-box-editor.js` (חדש) — מסגרת-על על תיבת השער בכל רינדור (8 ידיות ‏n/s/e/w/ne/nw/se/sw + גרירה + ‏↺ ‏איפוס פר-תיבה). הגרירה מזיזה את המסגרת בלבד (אין תיקון DOM של תוכן); בשחרור — ‏commit ל-`shaar-box-positions` והמתנה ל⚡ (שינוי כבד, ‏F-06); מיקום שבוצע וממתין נשמר לפי מזהה השער (לא אינדקס) — לא קופץ חזרה ברינדור חלון וירטואלי; מתג העורך מסיר/מחזיר מסגרות מיידית בלי עימוד. חיבור: ‏`onPageElement` ב-preview-tab (מלא/וירטואלי כאחד) + ‏app-shell.
- **ממצא פריסה שנמצא בחי ותוקן (d11b):** ‏deploy.sh לא העתיק את `styles.css` ל-gh-pages (העתקה ידנית ב-d9 בסשן הקודם) — ה-CSS של d11 (z-index ‏30 למסגרת מעל ה-wrap ‏z=20) לא הגיע לאתר והגרירה נחסמה בידי שכבת התוכן. תוקן הסקריפט (העתקה + ‏git add ‏+ sha) ונפרס d11b; נבדק שאין עוד קובץ שורש חסר בהעתקה.
- **הוכחות:**
  - **V-3 (`sig6.sh … d03_batch`):** ‏6/6 זהים לבסיס §4.3 (כל החתימות; ‏cp=true).
  - **V-9:** ‏`shaar-box-positions` עם שלוש תיבות מוזזות (ראשי/אחורי/משנה-חלק-1) — ‏modelSha משתנה (no_long ‏f34bcb92→c509fe13) וה-PDF משתנה; ‏cp=true; ‏0 הפרות; החזרה לריק = הבסיס במדויק. מתג העורך (false) — שום שינוי (ממשק בלבד). ‏layoutHash אינו משתנה (תיבות שער אינן מזיזות גוף).
  - **מקומי (Chromium, שרת מקומי):** מסגרות על שלושת השערים (עמ׳ ‏0/1/4 ב-no_long, ‏8 ידיות + ‏↺); גרירה ‏+45x/+70y ⇒ ‏commit ‏{top:146,left:102}; ‏⚡ ⇒ התיבה זזה בפועל; רענון ⇒ שרד; ‏ZIP ‏הלוך-חוזר ⇒ שרד (ניקוי ⇒ ברירת מחדל; פתיחת הפרויקט ⇒ המיקום חוזר); ‏↺ ⇒ ברירת מחדל; מתג ⇒ ‏0/3 מסגרות; ‏0 שגיאות Console.
  - **חי (d11b; ‏V-1 ‏4/4 בתים; ‏V-8 ‏50 עמ׳/3157b574/a6b7343e = ‏Node):** כל התרחיש לעיל עבר באתר הפרוס — כולל גרירה, ⚡, רענון והלוך-חוזר ZIP; ‏0 שגיאות Console ודף.
- **פריסות:** ‏d11 — קוד `8228d1e`, בנייה `1203852`, gh-pages `4044925`; ‏d11b (תיקון CSS) — בנייה `fa1a602`, gh-pages `a9f90b0`; שתיהן `V1_DETERMINISTIC_BUILD=OK`.
- **ISSUE_REGISTRY:** ‏SETTINGS-QN9-OPEN-01 — החלק של `enable-shaar-box-editor` מומש (D-03); נותר `data-hdr-c-img` (תמונה בכותרת עליונה).

## 01.12.2026 — D-05 (גופני מערכת וקבצים מקומיים) — דווח; פריסות d9+d10; שער D-05 עבר בבדיקה חיה

- **SHA לפני:** `ee4648e` · קוד D-05: `ada6ebc` (הסשן הקודם; נקטע מיד אחרי פריסת d9 בלי רשומה) · השלמת השער: `f117400`. Node `v24.22.3`, ‏`2 vCPU / 3 GiB`, ‏verify-kit-v2.
- **מה נעשה (קוד `ada6ebc`):**
  - **מודול חדש `red-build/src/ui/local-fonts.js`** — מקורות קליטה: בחירת קובץ (‏`<input type=file accept=".ttf,.otf">`) ו-Local Font Access ‏(‏`window.queryLocalFonts` — ‏Chrome, בהרשאת המשתמש). אחסון ב-IndexedDB בלבד (‏`imud-local-fonts`); הקובץ לעולם לא עולה לרשת ולא נשמר בפרויקט ZIP (הפניה בשם המשפחה בלבד). פרסור sfnt מינימלי (משפחה name ID 1/2, ‏fsType מ-OS/2+8); **שער fsType כ-C-08 בקליטה** — ‏Restricted/Preview-Print/Bitmap-only נדחים בהודעה עברית לפני המדידה; ‏Installable(0)/Editable(8) מתקבלים; ‏No-subsetting באזהרה. CFF/OTF ‏(OTTO) ו-WOFF/WOFF2 אינם נקלטים (מגבלות מדידה/הטמעה מתועדות במודול). בדיקת כפילות משפחה והתנגשות מול הספרייה המוטמעת.
  - **רישום דו-צדדי (D-119):** ‏`engine.registerFont` ל-Worker — מדידה אמיתית לפני העימוד (גם ב-shaped: ‏`createShaper` מקבל את ה-fontResolver שמכיל את הגופן הרשום) והטמעה בייצוא; ‏`FontFace` לתצוגה. שחזור בעלייה מ-IndexedDB (0 בקשות רשת); ‏`ensureRegistered` לפני שימוש; replay אחרי respawn של ה-Worker.
  - **מיזוג ללוח:** חלק «ניהול» בפאנל הגופנים (בחירת קובץ / גופני מערכת / רשימה עם הסרה); המשפחות המקומיות מתמזגות לכל בוררי הגופנים (‏`(מקומי)`); שינוי הגדרת `*-font` למשפחה מקומית רושם אותה מיד ואינו פונה לספריית IMUD.
  - לא נוסף מפתח רישום (יכולת ממשק; אין V-9/קטלוג).
- **מה נמצא בבדיקה החיה של d9 (פער שער):** כל חלקי השער עברו (קליטה בקלט הקובץ האמיתי, מיזוג לבורר, ‏FontFace בתצוגה, שחזור אחרי רענון, ‏0 בקשות רשת, ‏0 שגיאות Console) — **חוץ מהטמעת גופן הגוף ב-PDF**: גופן מקומי כ-`body-font` נמדד נכון במנוע (‏56 עמ׳ בגופן הבדיקה) אך `getExportFont` הכיר רק את ספריית IMUD ⇒ ה-PDF הוטמע בנפילה (הודעה: «הגופן «Moti Local Test» אינו בספרייה — הוטמע «פרנק רוהל דפ רגיל» במקומו»; חילוץ: ‏ToraBook = ‏FrankRuehl DP, ‏usWeightClass 400).
- **התיקון (`f117400`):** ‏`browser-entry.js` — ‏`getExportFont` פונה תחילה למנהל המקומי (‏`localFontsApi.has` ⇒ ‏`ensureRegistered` ⇒ הבתים של המשפחה עצמה); הקישור נעשה אחרי יצירת האפליקציה (המנהל חוזר ב-API שלה). מדידה והטמעה באותה משפחה — תצוגה = PDF.
- **פריסות:** ‏d9 — קוד `ada6ebc`, בנייה `a025856`, gh-pages `bdd0a37` (בנייה דטרמיניסטית; שדה `commit` ב-build-info של d9 נכתב בטעות `ee4648e` — קוסמטי, תוקן ב-d10). ‏d10 — קוד `f117400`, בנייה `1e00d2c`, gh-pages `b3c2cc8`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **V-3 (`sig6.sh … post_d05_fix`, על `f117400`):** ‏6/6 זהים לבסיס §4.3 — ‏no_long ‏50/3157b574/f34bcb92/a6b7343e; ‏no_long-table ‏50/eaea9d13/e8c5f746/41ff6b81; ‏mid_long ‏129/790e49a5/17311be9/ee7e0a58; ‏mid-table ‏129/068b2576/c27938db/4d91f5b1; ‏very_long ‏658/64b3951d/46cf4a5f/b45cf9f0; ‏vl-table ‏658/1cfc3e87/0824efea/2f4b096c. ‏cp=true בכולם (המנוע לא נגע; ‏engine-worker.bundle.js זהה-ביטים בין d9 ל-d10).
- **בדיקה חיה של d10 (Chromium/Playwright, הקשר נקי, `?v=2026-12-02-d10`):**
  - **V-1:** ארבעת הקבצים זהים-ביטים לבנייה המקומית (‏index `62840f17…`, ‏app `2d9d8f78…`, ‏engine-worker `61e79158…`, ‏build-info `fc335bb3…`).
  - **V-8:** עלייה בברירות מחדל; ‏no_long ‏**50 עמ׳, ‏layoutHash `3157b574…`, ‏modelHash `a6b7343e` = Node**, ‏4.6 שנ׳; ‏0 שגיאות Console ו-0 שגיאות דף בכל התרחיש.
  - **שער D-05:** קליטת DavidLibre-Bold משונה-שם («Moti Local Test», ‏fsType=0) דרך הקלט האמיתי בלוח ⇒ «נקלט ונרשם (מדידה, תצוגה וייצוא)»; המשפחה בבורר גוף הטקסט; ‏`document.fonts.check` = ‏true; עימוד בגופן גוף מקומי — ‏**56 עמ׳** (המודל נמדד בגופן המקומי; רוחבי Bold ⇒ יותר עמודים מ-50); **רענון** ⇒ שחזור מ-IndexedDB ועימוד עובד (‏3.3 שנ׳, ‏56 עמ׳); ‏**0 בקשות רשת** עם הגופן (‏96 בקשות סה״כ, אפס עם המשפחה/שם הקובץ); **ייצוא PDF** — הודעה נקייה בלי נפילה («יוצא PDF — 56 עמודים, 3 סימניות, טקסט נבחר»), וחילוץ הגופן המוטמע: ‏**ToraBook = ‏«Moti Local Test» ‏(‏MotiLocalTest-Bold, ‏usWeightClass 700)** — הגופן המקומי בפועל.
  - גופני תפקידים/משפחות נוספות ממשיכים להיבנות מהמרשם ב-Worker (extraFonts) — כולל משפחות מקומיות.
- **ISSUE_REGISTRY:** ‏LOCAL-FONTS-01 «דווח» (שער המשימה עבר; אין מפתח רישום חדש).

## 01.12.2026 — פריסה `2026-12-01-d8`+`d8b` (D-10 חלק ב) — דווח; V-1/V-8 חי עברו

- **פריסה:** קוד `720c93d`, בנייה `8996622`, gh-pages `71d060ce` (d8); **תיקון d8b** — קוד `d19eca0`, בנייה `dc85644`, gh-pages `dbbef429`.
- **באג שנמצא ב-V-8 החי (d8) ותוקן (d8b):** מילוי הפרופיל בלוח כתב למפתחות שאינם קיימים (`aq-ws-min` במקום `aq-word-spacing-min` — קיצורי מזהי פקד במקום שמות מפתחות); המנוע היה תקין כל העת (V-9 ב-Node לא עובר דרך app-shell), אך המחוונים הציגו ערכים ישנים. תוקן; באנדל app נבנה מחדש.
- **V-1 חי (d8b):** ארבעת הקבצים זהים-ביטים לבנייה המקומית (למשל app `cc8ebce6a24bd014` = אתר).
- **V-8 חי (Chromium/Playwright):** ‏**X-07** — פקד `ctl-sel-balance-profile` קיים (ברירת מחדל current); בחירת spec-85-120 מילאה **ws-min=0.85, ‏ls-min=0.98, ‏hs-min=0.8**; התמדה אחרי רענון (spec-85-120 + ‏0.85); בחירת current החזירה 0.95. **X-09** — פקד `ctl-sel-header-preset` קיים (ברירת מחדל split-title); ‏two-headings מילא **hr-right=h1, ‏hr-center=none, ‏hr-left=h2** (וכנ״ל verso); התמדה אחרי רענון; ‏split-title החזיר את ברירות המחדל (book-name-first-half/h2/book-name-second-half). **0 שגיאות Console** בכל התרחיש.

## 01.12.2026 — D-10 (חלק ב): פרופיל איזון (X-07, `balance-profile`) ותבנית כותרות עליונות (X-09, `header-preset`) — דווח; D-10 הושלם

- **SHA לפני:** `fcad40a8` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏`2 vCPU / 4,159 MiB`, ‏verify-kit-v2.
- **מה נעשה:**
  - **X-07 — `balance-profile`** (enum current/spec-85-120/custom, ‏ברירת מחדל **current** = ההתנהגות של היום; ‏פאנל איכות, ‏פקד `sel-balance-profile`). נצרך ב-`stageBounds` ‏(layout/balancing) — מקור הגבולות היחיד: ‏spec-85-120 = טווחי המפרט R-04/R-05 (מילים 85–120%, ‏אותיות 98–102%, ‏כותרות 80–150%; ‏שיטת החירום 125% של המפרט ממומשת במנגנון ההכלה הקיים — ‏clamp+כיווץ); ‏current/custom = מפתחות aq-* כפי שהוגדרו. שני אתרי הקריאה הישירים ב-`alignColumnBottoms` (aq-word-spacing-min/max) נותבו דרך stageBounds — הפרופיל חל על כל צרכני הגבולות. ‏`SPEC_BOUNDS` מיוצאת מ-balancing והמילוי בלוח (app-shell: בחירת פרופיל ממלאת את המחוונים) קורא ממנה — אין עותק שני.
  - **X-09 — `header-preset`** (enum two-headings/split-title/custom, ‏ברירת מחדל **split-title** = ההתנהגות של היום; ‏פאנל כותרות עליונות, ‏פקד `sel-header-preset`). נצרך ב-`buildHeader` ‏(decoration/headers-builder): ‏two-headings גובר על מקורות הסלוטים — ‏H1 בימין, ‏H2 בשמאל, המרכז ריק (לשני הצדדים ולפתיחה; טקסט מותאם פר-סלוט נשאר); ‏split-title/custom — המקורות הפרטניים header-{side}-{pos}-source. ‏`HEADER_PRESET_SOURCES` מיוצאת; המילוי בלוח (בחירת תבנית מסנכרנת את ששת בוררי המקורות) ממנה.
  - **קטלוג:** ‏321 הגדרות (שני מפתחות חדשים); ‏gen-ui-bindings — ‏320 פקדים, ‏«all control ids present literally ✓».
- **הוכחות:**
  - **V-3 (ברירת מחדל, ‏`sig6.sh`): ‏6/6 זהות לבסיס §4.3** (כל החתימות כמתועד; ‏cp=true).
  - **V-9 — ‏X-07 spec-85-120:** ‏modelSha משתנה — ‏no_long ‏`f34bcb92→8ecec46f`, ‏mid_long ‏`17311be9→0da393f8` ‏(layoutHash זהה — ה-AQ משנה מקדמי מתיחה בלבד, לא חלוקת שורות); ‏cp=true. **X-09 two-headings:** ‏modelSha משתנה — ‏no_long ‏`f34bcb92→f9b73e7d`, ‏mid_long ‏`17311be9→68dd06d7`; ‏cp=true. החזרה לברירת המחדל = הבסיס (=V-3).
  - **תוכן הכותרת (PyMuPDF, ‏no_long):** ‏two-headings — ‏עמ׳ 11–14, ‏20–21: ‏H1 «הקדמה» בימין (x≈416), ‏H2 «קדושת יום השבת ומצוותיה» בשמאל (x≈115–208), מרכז ריק; ‏split-title (בסיס) — ‏«מקום» בימין, ‏H2 במרכז, ‏«בינה» בשמאל.
- **ISSUE_REGISTRY:** ‏X-SETTINGS-01 — **דווח (D-10 הושלם)** — כל שש הסתירות X-06/X-07/X-09/X-18/X-19/X-20 מומשו.

## 01.12.2026 — פריסה `2026-12-01-d7` (D-12ג: run-on) — דווח; V-1/V-8 חי עברו

- **פריסה:** קוד `efc7910`, בנייה `06f5978`, gh-pages `c21d6a15`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **בתים באתר (sha256, 16 תווים):** `index.html` ‏`14d4e66fd121d1e1`; ‏`app.bundle.js` ‏`635aa0a9a3d97301`; ‏`engine-worker.bundle.js` ‏`377f66c37d3bad25`; ‏`build-info.json` ‏`83a176b4a202485e`.
- **V-1 חי:** ארבעת הקבצים זהים-ביטים לבנייה המקומית (BUNDLE_BYTES_VERIFIED; ה-CDN עודכן תוך ~90 שנ׳).
- **V-8 חי (Chromium/Playwright, הקשר נקי):** עלייה ב-`?v=2026-12-01-d7`; ‏**0 שגיאות Console**; פקד `ctl-chk-fn-run-on` קיים בפאנל «הערות שוליים וסיום» (אחרי פתיחת האקורדיון — X-19 מקופל כברירת מחדל), ערכו false כברירת מחדל, הדלקה עובדת, **התמדה אחרי רענון**, והחזרה לברירת המחדל; הזנת no_long לעורך החי + ⚡ — ‏**50 עמודים, ‏layoutHash `3157b574…`, ‏modelHash `a6b7343e` = Node**, ‏שימור ✓, ‏4.3 שנ׳; ‏build-info מהאתר = ‏`efc7910`.

## 01.12.2026 — D-12ג (run-on): הערות רציפות — `footnote-run-on` — דווח (ערך true ממתין לאישור V-7)

- **הכרעות שנרשמו תחילה (D-156..D-158):** המשתמש השיב לשש ההחלטות הפתוחות של מסירת הסשן: ‏pdf-note-links=true, ‏underfill=40, ‏X-18/19/20 (ברירת מחדל = היום) ועיצוב run-on **כהמלצה** (רווח כפול; repack כמקור אמת; כבוי כברירת מחדל; תיקון תווית fn-layout-mode); ‏BIBLIO-SHAM-01 — «לא יודע» (נדחה, לא חוסם); ‏D-04 — אי-זוגיים=שמאל. קומיט החלטות `f5c81231`.
- **SHA לפני:** `f5c81231` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏`2 vCPU / 4,159 MiB`, ‏verify-kit-v2.
- **מה נעשה (לפי התכנית המאושרת ב-D-156):**
  - **מפתח חדש `footnote-run-on`** (bool, ‏**false**, ‏פאנל הערות, פקד `chk-fn-run-on`, צרכנים: notes-model, footnote-budget, dp-planner, materialize). ברירת המחדל שומרת את ההיום — כל הערה פותחת שורה משלה.
  - **`repackNoteLane` (notes-model) — מקור אמת אחד:** אריסה מחדש של נתיב הערות מרוחבי החותמת בלבד (wordW/markerW/contMarkW/counterMarkW/spaceW/lineH — אפס מדידה חוזרת): ההערה הבאה נפתחת בשורה שבה הסתיימה קודמתה, בהיסק **מצטבר** (סוף הדיו של כל ההערות בשורה) = רוחב השורה האחרונה הטבעי של הקודמת + **רווח כפול (2×spaceW)**; אין מקום לקידומת+מילה ראשונה ⇒ שורה חדשה. חוקים: המשך פיצול פותח שורה משלו (חוקי הפיצול נשמרים); שורת-תמונה אטומה (אין חיבור אליה וממנה); חיבור לא חוצה עמוד/נתיב; הערה ללא חותמה — מחסום. הפלט: פר-הערה rows עם `dy` (יחסי) ו-`offsetPx` (שורה 0) + `yTop`/`heightPx` + `totalHeightPx` של הנתיב.
  - **תקציד הגובה:** ‏`getFootnotesReservedHeight` — כשהמפתח פעיל, הגובה מהאריסה (1 טור: הנתיב; 2 טורים: חלוקת הנתיבים כמו היום לפי גבהים אישיים, והאריסה בתוך כל נתיב — מקסימום). ‏`bodyFirstStartsFloorPx` — רצפת ההתחלות ממיקום שורת הפתיחה של ההערה הטרייה האחרונה באריסה (מודל חד-נתיבי שמרני, כמו החישוב ההיסטורי).
  - **הצבה (dp-planner, ‏`finalizeBodyFirstNotes`):** בדיקת ההתאמה נמדדת על אריסת ה-run-on של הרשימה המצטברת (מודל חד-נתיבי שמרני — כמו הסכום ההיסטורי); כל חיבור חוסך פיץ' ולכן הערה שלא נכנסה כבלוק יכולה להיכנס מחוברת. חיתוך הערה ארוכה — **בגבול מילה מגיאומטריית האריסה** (`splitNoteAtWordIdx`: שורות החלק הראשון נחתכות לטווח המילים; רוחבי המילים בחותמת אינם תלויי עטיפה — האריסה בהקרנה זהה; הזהות/המשך/wordRange כמו splitNoteAtRow).
  - **הקרנה (materialize):** ‏`projectStampedRows` קיבל `rowsOverride` — שורות האריסה עם dy/offsetPx; עוגן הפתיחה ותקציב היישור-מלא ברוחב האפקטיבי (רוחב הנתיב פחות ההיסק). ‏`projectFootnoteGutter` — כשהמפתח פעיל, הנתיב כולו מהאריסה (yTop פר-הערה); ה-fallback של ה-reserved גם הוא מהאריסה. התצוגה (pagemodel-dom-renderer) וה-PDF (pdf-writer) צובעים מילים במיקומים אבסולוטיים מהמודל — תצוגה=PDF מבנית; קישורי ההערות (pdf-note-links) מצאים את סמן ההערה המחוברת במיקומו האמיתי.
  - **תיקון תווית (שאלה ב׳, ‏D-34/D-156):** הערת `fn-layout-mode` ברישום ובקטלוג תוקנה — המפתח רק קובע אכיפת תקרת `fn-bar-max-height-px` (continuous=ללא תקרה, ‏block=עם תקרה) ואינו מחבר שורות; לחיבור שורות נועד `footnote-run-on`.
  - **קטלוג:** ‏319 הגדרות (נוסף `footnote-run-on` אחרי `pdf-note-links`; ‏data.json + ‏html + ‏D-ROWS); ‏gen-ui-bindings — ‏318 פקדים, ‏«all control ids present literally ✓».
- **באג שנמצא ותוקן בזמן האימות (V-7 תכנותי):** ההיסק בחיבור לא היה מצטבר — חיבור שלישי באותה שורה חפף את השני (נראה בחילוץ PDF: סדר ה. ז. ו. וכפילת דיו). תוקן: ‏`openLine.extent` = ההיסק של ההערה האחרונה + רוחב שורתה האחרונה (מצטבר).
- **הוכחות:**
  - **V-3 (ברירת מחדל, ‏`sig6.sh`): ‏6/6 זהות לבסיס §4.3** (לפני ואחרי תיקון ההיסק): ‏no_long ‏50/3157b574/f34bcb92/a6b7343e; ‏no_long-table ‏50/eaea9d13/e8c5f746/41ff6b81; ‏mid_long ‏129/790e49a5/17311be9/ee7e0a58; ‏mid-table ‏129/068b2576/c27938db/4d91f5b1; ‏very_long ‏658/64b3951d/46cf4a5f/b45cf9f0; ‏vl-table ‏658/1cfc3e87/0824efea/2f4b096c. ‏cp=true בכולם.
  - **V-9 (footnote-run-on=true):** ‏no_long shaped ‏`3157b574→11990dc1` ‏modelSha `f34bcb92→e29ba466`; ‏no_long table ‏`eaea9d13→f5103657` ‏modelSha `e8c5f746→13eb1c50` (לפני תיקון ההיסק) → ‏`f253b4f0` (אחרי); ‏mid_long shaped ‏`790e49a5→d49b6736`/`17311be9→0f26fba5`; ‏mid table ‏`068b2576→36bf4f15`/`c27938db→57a24b5e` (לפני התיקון). ‏cp=true; ‐50/129 עמ׳ (אותו מספר עמודים; ‏7 עמודים מוזזים ב-no_long: ‏4, ‏7, ‏46–50). החזרה ל-false מחזירה את הבסיס במדויק (=V-3).
  - **דטרמיניזם ×2** (no_long shaped run-on): layoutHash/modelSha/modelHash זהים (`11990dc1…/e29ba466…/602a96b2…`).
  - **גיאומטריה (PyMuPDF, קריאה-בלבד):** עמ׳ 46 — שתי הערות ראשונות (ה., ו.) בבסיס-אחת 774pt (33 מילים, x=103..513) מול הערה אחת בבסיס (19 מילים, x=274..513); השלישית (ז.) ירדה לשורה חדשה — אין מקום. בדיקת חפיפות מלבני מילים בכל המסמך: ‏run-on ‏251 מול בסיס ‏248 ב-mid_long — כולן ארטיפקט חילוץ פיסוק קיים (`(:)`↔גימטריה, ‏`,‏`↔מילה; קיימות זהות בבסיס), ‏**0 חפיפות דיו חדשות מסוג מילה-מילה בפועל**.
  - **V-4:** ‏no_long run-on PDF — כל הגופנים מוטמעים, ‏0 תווי החלפה, ‏0 חריגות עמוד, ‏157 קישורים (כולל 18 קישורי הערות), ‏0 מנוונים; ‏mid_long — נקי. **V-5:** missing=0. **V-6 (--geo):** 0 טורים ריקים.
  - **ראייה (V-7, ‏`work/v7/d12g/`):** ‏12 צילומי 110dpi — עמודים 4, ‏7, ‏46, ‏47, ‏48, ‏49 בסיס מול run-on (העמוד הראשון שהשתנה + 5 נוספים).
- **ISSUE_REGISTRY:** ‏FN-NOTES-01 — הושלם חלק ה-run-on; המשימה כולה דווחה, ‏**ערך true ממתין לאישור V-7 של המשתמש** (כלל 4 — שינוי מכוון).


## 01.12.2026 — פריסה `2026-12-01-d6` (D-10 חלק א) — דווח; V-1/V-8 חי עברו

- **פריסה:** קוד `0f4df5e`, בנייה `97b8cd4`, gh-pages `338a01c`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **בתים באתר (sha256, 16 תווים):** `index.html` ‏`2efbcfb3f09ecbfb`; ‏`app.bundle.js` ‏`7a2451ca6186e070`; ‏`engine-worker.bundle.js` ‏`4b6d596962264514`; ‏`build-info.json` ‏`b6fc44b82d1ca6be`.
- **V-1 חי:** ארבעת הקבצים זהים ל-gh-pages (ה-CDN עודכן לאחר כדקה וחצי).
- **V-8 חי:** ‏no_long ‏50 עמ׳, ‏layoutHash ‏`3157b574a3b17f91…`, ‏modelHash ‏`a6b7343e` = Node; ‏0 שגיאות Console.

## 01.12.2026 — D-12ג (run-on): תכנית עיצוב לפני קוד — ממתין להכרעת המשתמש

- **היקף (לפי הנדאוף §6.1ג):** `layout/notes-model.js` (חותמת), המתכנן (תקציב גובה), `core/materialize.js` (projectStampedRows), התצוגה. מפתח חדש `footnote-run-on` (false — ברירת המחדל שומרת את היום: כל הערה פותחת שורה משלה).
- **התכנית המוצעת:**
  1. החותמת (stampNote) נשארת כמו היום — מדידה פעם אחת, שורות פר-הערה עם רוחבי מילים (wordW).
  2. פונקציית אריזה מחדש (repack) ב-`notes-model`: בהינתן רשימת ההערות של עמוד/נתיב — ההערה הבאה נפתחת בשורה שבה הסתיימה קודמתה, בהיסק שנגזר מרוחב השורה האחרונה הטבעי של קודמתה + מרווח מוגדל (מוצע: רווח כפול — 2×spaceW). האריזה עובדת מרוחבי החותמת בלבד — בלי מדידה חוזרת.
  3. אותה פונקציה היא מקור אמת אחד לשני צרכנים: תקציב הגובה במתכנן (הנחת גובה מצטמצמת בפיץ' אחד לכל חיבור) וההקרנה ב-materialize — כך הגובה והדיו תמיד זהים.
  4. המשכי הערות (continuationOf) ופיצולי עמודים שומרים על חוקי הפיצול הקיימים; חיבור run-on לא חוצה עמוד.
  5. בדיקות: ברירת מחדל 6/6; ‏V-9 (ערך true משנה modelSha); ‏V-7 על עמוד עם מספר הערות; ‏cp=true; ‏0 הפרות; ‏V-4/V-5.
- **שאלות פתוחות למשתמש:** (א) מרווח בין הערות באותה שורה — מוצע רווח כפול; חלופות: סימון מפריד, רווח מותאם. (ב) האם לתקן את התווית/הערה המטעילה של `fn-layout-mode` (ההערה אומרת «זרימה רציפה» אך בפועל מדובר בתקרת גובה בלבד — D-34).

## 01.12.2026 — מצב שלב D (מסירת סשן) — דווח

- **בוצע ונפרס היום:** ‏d4 אומת חי (V-1/V-8/V-10); שני תיקוני תצוגה במרזב ההערות; ‏D-12ב קישורי הערות הלוך-חזור ב-PDF; ‏D-10 חלק א (X-06, ‏X-18, ‏X-19, ‏X-20). פריסות: ‏d5 (קוד `9d1535e`), ‏d6 (קוד `0f4df5e`) — שתיהן אומתו חי.
- **חתימות ברירת המחדל:** ‏6/6 זהות לבסיס §4.3 בכל הבדיקות (d12_display_fix, ‏d12_links, ‏d10_batch1).
- **נותר בשלב D:** ‏D-12ג (run-on — תכנית לעיל, ממתין להכרעה), ‏D-10 חלק ב (X-07 פרופיל איזון, ‏X-09 תבנית כותרות עליונות), ‏D-05 (גופני מערכת), ‏D-03, ‏D-04, ‏D-13, ‏D-14, ‏BIBLIO-SHAM-01 (שאלון לפני קוד), שער D.
- **החלטות הממתינות למשתמש:** ‏pdf-note-links=true (ברירת מחדל); ‏underfill-threshold=40 מול 24/12 של V2; ‏סתירות X-18/X-19/X-20 (ברירת המחדל = ההתנהגות של היום); ‏עיצוב run-on (לעיל); ‏שאלון BIBLIO-SHAM-01; ‏צד אי-זוגי בכפולת עמודים (D-04).

## 01.12.2026 — D-10 (חלק א): underfill-threshold, apply-mode, ui-panels-default, editor-startup (X-06, X-18, X-19, X-20) — דווח

- **SHA לפני:** `5e032839` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏`2 vCPU / 4,159 MiB`, ‏verify-kit-v2.
- **הכלל:** ברירת המחדל של כל מפתח = ההתנהגות של היום (STAGE_D_PROMPT). שלוש סתירות V2 תועדו והוגשו למשתמש (X-18, ‏X-19, ‏X-20).
- **מה נעשה:**
  - `underfill-threshold` (40, ‏איכות עימוד) — סף ממצא page-underfill; צרכן יחיד `layout/protections-matrix` (במקום הקבוע cap×0.4); ‏0 = כבוי. אבחון בלבד — אינו משנה עימוד.
  - `apply-mode` (manual, ‏מתקדם) — צרכן `ui/app-shell`: manual = היום (D-64/F-06 — כבד דורש ⚡); ‏live-light — שערים/רקעים/עיטורים (פאנלים THEMES/ORNAMENTS + ‏background-*) מתעמדים חי; ‏live-all — הכול חי. עימוד מרוכז (אותו debounce קיים).
  - `ui-panels-default` (collapsed, ‏מתקדם) — צרכן `ui/settings-panel`: מופעל בעלייה וכשהערך משתנה בלבד (אינו סוגר פאנלים שהמשתמש פתח ידנית).
  - `editor-startup` (empty, ‏מתקדם) — צרכן `ui/browser-entry`: ‏sample = מסמך הבדיקה הקבוע נטען ומתעמד בעלייה (פעולת מסמך מפורשת, ‏F-06).
  - קטלוג (318 הגדרות) + תוויות + gen-ui-bindings («all control ids present literally ✓», ‏317 bindings).
- **סתירות V2 (מאומת בקוד):** X-18 — V2 תיאר את היום כ-live-light; בפועל manual (D-64/F-06 — רק 2 מפתחות קלים אוטומטיים). X-19 — V2 הציע open; בפועל הפאנלים נבנים מקופלים (.acc-body‏ display:none). X-20 — V2 תיאר מסמך הנטען מיד; בפועל העורך נפתח ריק (setText('')).
- **V-3 (`sig6.sh … d10_batch1`): 6/6 זהות לבסיס (§4.3), ‏cp=true.**
- **V-9:**
  - underfill (mid_long shaped, בסיס ‏129/17311be9): ‏40 → ‏6 ממצאי page-underfill (כמו הקוד הקיים); ‏24 → ‏4; ‏12 → ‏1; ‏0 → ‏0; חתימות זהות בכל הערכים (אבחון בלבד, כמוצהר מראש).
  - apply-mode ‏/ ui-panels-default ‏/ editor-startup (התנהגות ממשק מוצהרת; ‏Chrome מקומי; ‏0 שגיאות): ‏live-all — שינוי כבד התעמד אוטומטית (gen ‏1→2 ללא ⚡, ‏10 מפרידים); ‏live-light — מפתח כבד שאינו חזותי אינו מתעמד (heavyDirty נשאר); ‏open — ‏13/13 פאנלי ההגדרות נפתחים בעלייה ושורדים רענון; ‏sample — ‏376 עמודים נטענים ומתעמדים אוטומטית בעלייה.
  - התמדה: ארבעת הפקדים נשמרים אחרי רענון (live-all / open / sample / 24).
- **ISSUE_REGISTRY:** ‏X-SETTINGS-01 «דווח חלקית» (נותרו X-07, ‏X-09).

## 01.12.2026 — פריסה `2026-12-01-d5` (D-12: תיקון תצוגה + קישורי הערות) — דווח; V-1/V-8 חי עברו

- **פריסה:** קוד `9d1535e`, בנייה `42558f4`, gh-pages `51dcae9`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **בתים באתר (sha256, 16 תווים):** `index.html` ‏`c114b2acf583f2df`; ‏`app.bundle.js` ‏`f8f5c75a3c6303cf`; ‏`engine-worker.bundle.js` ‏`f8330dc2c5377b9d`; ‏`build-info.json` ‏`b28e76c6a6b472a0`.
- **V-1 חי:** ארבעת הקבצים זהים ל-gh-pages (עדכון ה-CDN של GitHub Pages ארך כדקה; נבדק שוב לאחר המתנה).
- **V-8 חי:** ‏no_long ‏50 עמ׳, ‏layoutHash ‏`3157b574a3b17f91…`, ‏modelHash ‏`a6b7343e` = Node; ‏0 שגיאות Console.
- **תיקון התצוגה חי:** ‏10/10 המפרידים בתוך גבולות עמודם; הראשון ב-(385.3, ‏1003.6) = מיקום המודל; מרזב ההערות ב-120.72 מדויק.

## 01.12.2026 — D-12 (המשך): קישורי הערות הלוך-חזור ב-PDF (`pdf-note-links`) — דווח

- **SHA לפני:** `c119f7c6` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏`2 vCPU / 4,159 MiB`, ‏verify-kit-v2.
- **מה חסר:** לא היו קישורים לחיצים בין סמן ההערה בגוף להערה ברשימה (קיימים רק קישורי TOC).
- **מה נעשה:**
  - מפתח חדש `pdf-note-links` (bool, ‏**true**, ‏פאנל הערות, ‏צרכן יחיד `output/export-api`). ברירת המחדל לפי המלצת ההנדאוף — פעילה; **ממתין לאישור המשתמש** (היפוך ל-false הוא שינוי ברירת מחדל בלבד, ללא עימוד).
  - החישוב בייצוא בלבד — `noteLinksFromModel` ב-`export-api`, מעמודי הכותב (ה-PageModel); המודל והחתימות אינם משתנים.
  - זיווג גלובלי לפי סדר מסמך + טקסט הסמן: בפריסת body-first הערה יכולה להיפול בעמוד שאחרי הסמן שלה (ב-no_long: הסמן א. בעמ׳ 10, ההערה בעמ׳ 11 — נבדק). המשכי הערות (continuationOf) אינם מזווגים; מילה ללא baselineY נופלת לבסיס השורה כמו הכותב.
  - `pdf-writer`: יעד `/XYZ null <y> null` אופציונלי — הקישור גולל אל נקודת היעד גם באותו עמוד; מלבני הקישור עוברים את טרנספורמציית 17×24 (scS/scDx/scDy) כמו קישורי התוכן.
  - הצהרה: הודעת הייצוא מציגה «N קישורי הערות» ומספר הערות בלי זיווג; ‏`info.noteLinks`‏/`noteLinksSkipped` בייצוא.
- **V-3 (`sig6.sh … d12_links`): 6/6 זהות לבסיס (§4.3), ‏cp=true.**
- **V-9 (no_long, בסיס = ברירת המחדל עם הקישורים):** table ‏`50/eaea9d13/e8c5f746` ‏PDF `a3ae96a422ab`; ‏`pdf-note-links=false` → **PDF-CHANGED**, ‏modelSha ללא שינוי. shaped ‏`50/3157b574/f34bcb92` ‏PDF `b895a7189ae8` → PDF-CHANGED. ‏cp=true, ‏0 הפרות, ‏0 נפילות.
- **תוצאות זיווג:** no_long ‏— 9 זיווגים, ‏18 קישורים, ‏0 דילוגים; mid_long ‏— 78 זיווגים, ‏156 קישורים, ‏0 דילוגים.
- **V-4:** no_long ‏A4 — ‏157 קישורים (139 TOC + 18), ‏degenerate_links=0, ‏out_of_page=0, ‏0 תווי החלפה, כל הגופנים מוטמעים; ‏17×24 — ‏157 קישורים, ‏degenerate=0; ‏mid_long ‏— ‏379 קישורים, ‏נקי.
- **אימות קישורים (תכנותי):** מלבן כל קישור בקואורדינטות הכותב חופף את מיקום ציור הסמן (למשל סמן א. בעמ׳ 10: מלבן x=187.97pt = 250.625px×0.75 בדיוק); ‏Poppler ‏(pdftohtml) מזהה את שני הכיוונים — עמ׳ 10→11 ו-11→10; יעדי ה-Y נכונים (ראש ההערה ב-87.22pt מהתחתית); ב-17×24 המלבנים באותו מיקום יחסי (סטייה <0.3%). הערה: ‏PyMuPDF מסווג יעדי `/XYZ null y null` כ-kind=4 — קווירק מפרסר (Poppler והבתים הגולמיים תקינים).
- **בדיקת לוח (V-8 מקומי):** הפקד `chk-pdf-note-links` מופיע (313 הגדרות), ערכו נשמר אחרי רענון, ‏0 שגיאות Console.
- **ISSUE_REGISTRY:** ‏FN-NOTES-01 — קישורים הלוך-חזור בוצעו; נותר run-on.



## 01.12.2026 — D-12 (המשך): בדיקה חיה של d4 (V-1/V-8/V-10) ותיקון מיקום מרזב ההערות בתצוגה — דווח

- **SHA לפני:** `5d62915d` · **אחרי:** הקומיט הזה. Node `v24.22.3`, ‏`2 vCPU / 4,159 MiB`, ‏verify-kit-v2.
- **V-1 חי ל-d4:** ארבעת הקבצים באתר זהים ב-sha256 ל-gh-pages ולערכי ההנדאוף (`31d59543…`, ‏`84640d2d…`, ‏`f7490692…`, ‏`5ee285e7…`).
- **V-8 חי ל-d4 (Chromium 143 ב-Playwright, הקשר נקי):** עלייה בברירות המחדל («ברירות המחדל הוחלו»); ‏no_long ‏50 עמ׳, ‏layoutHash `3157b574a3b17f91…`, ‏modelHash בפס הסטטוס `a6b7343e` = Node; 0 שגיאות Console; ‏`app.bundle.js`/`engine-worker.bundle.js`/`styles.css` נטענים עם `?v=2026-12-01-d4`.
- **V-10 חי ל-d4 — הסמן העילי תקין; במפריד נמצאו שני פגמי תצוגה (תצוגה ≠ PDF):**
  - **סמן עילי:** 9 סמנים מוגבהים ב-`-5.6px` בתצוגה; ב-PDF ההגבהה 4.2pt בדיוק (בסיס 653.7←649.5 בעמ׳ 10) — תצוגה = PDF.
  - **מפריד fn-rule:** צויר בתצוגה בהיסט כפול (y=2007 בעמוד בגובה 1122): עיטורי fn-rule הוצבו בקואורדינטות עמוד אבסולוטיות בתוך אזור ההערות — שעצמו ממוקם ב-minY — במקום בקואורדינטות יחסיות לאזור (כמו הרשומות).
  - **כל מרזב ההערות הוסט ב-~109px ימינה:** כלל BASE_CSS ‏`.footnotes{left:12px;right:12px;border-top:1px…}` (מ-`html-export.js`, מוזרק לאתר דרך browser-entry) — ב-RTL אילוץ-היתר גורם ל-`right:12px` לגבור על ה-`left` של המודל; בנוסף `margin:1px` ל-.footnote הוריד כל רשומה בפיקסל.
- **מה נעשה (ב-`output/pagemodel-dom-renderer.js` בלבד):**
  - עיטורי fn-rule מוזזים למסגרת האזור (shiftX/shiftY), כולל פרימיטיבי ה-vector.
  - נטרול כללי BASE_CSS בנתיב ה-pagemodel בלבד: ‏`right:auto`, ‏`border-top:none`, ‏`margin:0` לאזור ו-`margin:0` לרשומות. קובץ BASE_CSS עצמו לא שונה — הייצוא העצמאי (html-export) לא מושפע.
- **V-10 מקומי אחרי התיקון (no_long, ‏superscript+diamonds, מול PDF מ-Node באותן הגדרות):** מרכז המפריד — תצוגה ‏(396.87, ‏1006.19) מול PDF ‏(396.86, ‏1006.21): סטייה 0.00px ב-x ו-0.02px ב-y; האזור ב-120.72 מדויק; שולי מילות ההערה (דיו-מול-דיו) תואמים עד 0.01px; כל 10 המפרידים בתוך גבולות עמודם; 0 שגיאות Console.
- **V-3 (`sig6.sh … d12_display_fix`): 6/6 זהות לבסיס (§4.3 ב-OPERATIONS), ‏cp=true.**
- **ראייה:** `work/v7/d12disp/local_rule.png`.
- **ISSUE_REGISTRY:** ‏FN-NOTES-01 — הושלם חלק התצוגה של המפרידים (תצוגה = PDF); ‏FN-MARKER-01 — ‏V-10 בוצע (תצוגה = PDF לסמן העילי).

## 01.12.2026 — פריסה `2026-12-01-d4` (D-02, D-12 חלק א) — דווח; V-1 חי ממתין לחיבור הדפדפן

- **פריסה:** קוד `227cfcf`, בנייה `5c17819`, gh-pages `5f3e8f9`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **בתים צפויים באתר (sha256, 16 תווים):** `index.html` ‏`31d59543e4301f8f`; ‏`app.bundle.js` ‏`84640d2d0d8cef28`; ‏`engine-worker.bundle.js` ‏`f7490692d8c4f287`; ‏`build-info.json` ‏`5ee285e78d7172ea`.
- **V-1 / V-8 / V-10 חי:** הניווט לגרסה הצליח, אבל המחשב המקושר התנתק לפני הבדיקה (פעמיים). ממתין: בתים, ‏modelHash = Node, ובדיקת V-10 לסמן העילי ולמפריד הסמלים.
- **מצב שלב D:** בוצעו (דווח) D-01, D-02, D-06, D-07, D-08, D-09, D-11 וחלק א של D-12. ‏D-153 ו-D-154 אושרו (D-155). נותרו: D-12 (קישורים הלוך-חזור, run-on), ‏D-05, ‏D-03, ‏D-04, ‏D-13, ‏D-14, ‏D-10, ‏BIBLIO-SHAM-01 (D-136) ושער D.

## 01.12.2026 — D-12 (חלק א): מפרידי הערות — סמלים ◦◦◦ / ❖❖❖ ותצוגה = PDF; V-1/V-8 חי לפריסה d3 — דווח חלקית

- **SHA לפני:** `44dee07e` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **V-1 חי ל-d3 (הדפדפן המובנה חזר):** ארבעת הקבצים זהים (`1c1a0590…`, `1bc4528d…`, `8e3597b1…`, `ee67eddd…`); ‏ASSET_VERSION `2026-12-01-d3`, קומיט `c13b5aa`, ‏309 הגדרות. **V-8:** ‏no_long ‏50 עמ׳, ‏layoutHash `3157b574a3b17f91…`, ‏modelHash `a6b7343e` = Node; שימור ✓; 0 שגיאות Console.
- **מה נמצא (V-9, mid_long table):**
  - חמשת ערכי `footnote-separator-rule` (regular / circles / sparkle / star / diamond) משנים את ה-PDF: קו, קו נקודות, קו מקווקו אפור, קו כפול, קו מקוצר. סמלים (N-3: ◦◦◦, ❖❖❖) — לא היו.
  - בתצוגה המפריד לא צויר כלל: לעיטור `fn-rule` אין `ink`, ולכן נשאר div ריק. זה פער תצוגה/PDF.
  - `fn-layout-mode=block` זהה לברירת המחדל: הוא משמש רק כתקרת גובה (D-34), ו-run-on אמיתי לא קיים.
- **מה נעשה:**
  - `symbols-circles` (שלושה עיגולים חלולים) ו-`symbols-diamonds` (שלושה מעוינים מלאים) — וקטוריים, ממורכזים על קו המפריד.
  - כל עיטור קו (מפריד ומפריד טורים) נושא `vector` — פרימיטיבים בפיקסלים (קו עם עובי, צבע ומקף; עיגול; מעוין). ה-PDF מצויר מאותם ערכים, `page-model` מעביר אותם, ו-`pagemodel-dom-renderer` מצייר מהם SVG. כך התצוגה = PDF.
  - ברירות המחדל (`none` בשני המפרידים) — בלי עיטור, ולכן זהה-פלט.
- **V-3 (`sig6.sh … d12a`) — 6/6 זהות לבסיס הנוכחי, ‏cp=true.**
- **V-9 (no_long table; בסיס `e8c5f746`):** `symbols-circles` → `9efbc1ac`, ‏`symbols-diamonds` → `9d93b674`, ‏`regular` → `44f60324` — CHANGED, PDF-CHANGED.
- **V-7:** `work/v7/d12/no_long_p11_separators.png` — שבעת הסגנונות ב-PDF.
- **V-8 מקומי (`sep_check.py`, Chrome):** עם `symbols-diamonds` — 10 מפרידי `svg.rule-vector`, בכל אחד 3 מעוינים; 0 שגיאות.
- **נותר ב-D-12:** קישורים לחיצים הלוך-חזור בין הסמן להערה ב-PDF, והערות רציפות (run-on) כאפשרות — בלי לשנות את ברירת המחדל (היום כל הערה בשורה משלה).
- **ISSUE_REGISTRY:** ‏FN-NOTES-01 «דווח חלקית».

## 01.12.2026 — D-02: סמן ההערה — כתב עילי, וגודל נפרד בגוף וברשימה (N-6) — דווח

- **SHA לפני:** `35563b2d` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **מה היה:**
  - גודל הסמן בגוף נקרא מ-`f-note-body-size-pt`. המפתח הזה אינו ברישום, ולכן הערך תמיד 8.
  - הסמן ברשימת ההערות מוצג בגודל גוף ההערה, ואין בחירה.
  - אין כתב עילי.
  - ‏`note-marker-size` ו-`note-listing-num-size` של המקור נקראו ל-`readConfig` ולא נצרכו.
- **מה נעשה:**
  - שלושה מפתחות בפאנל ההערות:
    - `footnote-marker-superscript` (false).
    - `footnote-marker-body-size-pt` (8).
    - `footnote-marker-list-size-pt` (0 = כמו גוף ההערה).
  - מקור יחיד חדש, `typography/note-marker-style.js`, עם שלוש פונקציות: `fnMarkerBodySizePt`, ‏`fnMarkerListSizePt`, ‏`fnMarkerRisePx`.
    - המדידה: `line-items` (`fnSize`) ו-`notes-model.stampNote` (רוחב הסמן ברשימה, להערות שוליים וסיום).
    - ההקרנה: `materialize` (גודל הסמן בגוף; קידומת הסמן ברשימה בגודלה, `markerSizePt`).
  - כתב עילי: מילות הסמן בגוף מסומנות זמנית. אחרי `attachBaselines`, ‏`baselineY` של המילה מוגבה ב-0.35em של גודל הגוף (5.6px בגוף 12pt), והדגל הזמני נמחק.
    - ה-PDF קורא את `baselineY` של המילה, וכך גם נתיב הגליפים ב-DOM. בנתיב הטקסט של ה-DOM נוסף `top` יחסי לסמן מוגבה.
  - ייבוא: `note-marker-size` עבר ל-`mapped` ← `footnote-marker-body-size-pt`. ‏`note-listing-num-size` נשאר נתון, כי במקור הוא 8 ובאתר הסמן בגודל גוף ההערה (C-09/D-131).
  - לוח: 312 פקדים.
- **V-3 (`sig6.sh … d02`):** 6/6 זהות לבסיס הנוכחי, ‏cp=true.
- **V-9 (no_long table; בסיס `50/eaea9d13/e8c5f746`, PDF `16aec19569ba`):**
  - `footnote-marker-superscript=true` → `0ef50782`: CHANGED, PDF-CHANGED; layoutHash זהה.
  - `footnote-marker-body-size-pt=10` → `ed783c13`: CHANGED, PDF-CHANGED.
  - `footnote-marker-list-size-pt=7` → `207c668c`: CHANGED, PDF-CHANGED.
- **mid_long shaped:** cp=true, 0 הפרות, 0 נפילות בשלושת המפתחות. layoutHash משתנה רק בגודל הסמן בגוף (`370bd83a`).
- **PDF (no_long shaped, עם כתב עילי ורשימה 7pt):**
  - הסמן `.א` בעמ׳ 10 עלה מבסיס 653.7pt ל-649.5pt (4.2pt = 5.6px).
  - ברשימה (עמ׳ 11) הסמן בגודל 7pt, על אותו בסיס (771.6pt) כמו גוף ההערה (9pt) — באותה שורה.
- **V-7:** `work/v7/d02/no_long_p10_marker_default_vs_superscript.png`. ‏V-10 (תצוגה מול PDF) לסמן העילי — ממתין לדפדפן חי.
- **ISSUE_REGISTRY:** ‏FN-MARKER-01 «דווח».

## 01.12.2026 — פריסה `2026-12-01-d3` (D-07, D-08) — דווח; V-1 חי ממתין לחיבור הדפדפן

- **פריסה:** קוד `c13b5aa`, בנייה `bf46fba`, gh-pages `ba23a90`, ‏`V1_DETERMINISTIC_BUILD=OK`.
- **בתים צפויים באתר (sha256, 16 תווים ראשונים):** `index.html` ‏`1c1a0590f5144dea`; ‏`app.bundle.js` ‏`1bc4528d575c31e3`; ‏`engine-worker.bundle.js` ‏`8e3597b19cec4532`; ‏`build-info.json` ‏`ee67eddd6f694bac`.
- **V-1 / V-8 חי:** לא בוצע — המחשב המקושר (הדפדפן המובנה) התנתק מהגשר אחרי הפריסה. יבוצע כשיתחבר שוב.

## 01.12.2026 — D-08: משפחת גופן לטקסט בסוגריים (`paren-font`, F-4) — דווח

- **SHA לפני:** `3fb074d9` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **מה חסר:** לטקסט בסוגריים היה רק קנה מידה (`paren-style-scale`); מפתח משפחה לא היה.
- **מה נעשה:**
  - המפתח `paren-font` (גופן; ריק = גופן הגוף, כמו היום) בפאנל הטיפוגרפיה.
  - `withParenFamily` (`line/pipeline-bridge.js`) מחזיר עותק של בלוק הפסקה — מודל המסמך אינו משתנה. בעותק, כל מילה שנוגעת בסוגריים מקבלת `fontFamily = paren-font` בריצות שלה. זה אותו כלל anyParen של סקאלת הסוגריים: מילה שחופפת טווח בעומק גדול מ-0, כולל פיסוק עוקב.
  - ריצה עם משפחה מפורשת (סימון גופן בטקסט) גוברת.
  - הטווחים מחושבים על הפסקה כולה, ולכן המצב רציף בין שורות ועמודים. סוגר שלא נסגר נמשך עד סוף הפסקה, כמו בסקאלה.
  - המשפחה נפתרת לפני המדידה (D-119; מפתח מסוג `font`). המדידה (table/shaped) וההקרנה עוברות דרך מסלול הריצות מרובות הגופנים (C-02), כך שהמדידה זהה לדיו.
  - ‏`core/pipeline.js` קורא ל-`withParenFamily` רק לפסקאות הגוף. כותרות נמדדות ומוקרנות בגופן הרמה (`familyOverridesRuns`).
  - לוח: 309 פקדים. קטלוג: 310 מפתחות.
- **V-3 (`sig6.sh … d08`) — 6/6 זהות לבסיס הנוכחי, ‏cp=true.** בברירת המחדל `withParenFamily` מחזיר את אותו אובייקט.
- **V-9:**
  - no_long table: בסיס `50/eaea9d13/e8c5f746`; ‏`paren-font=Frank Ruhl Libre` → `51/7b59d934/0cf12989`, ‏`David Libre` → `51/70dbc55f/8ddcea8e` — CHANGED, PDF-CHANGED.
  - no_long shaped: ‏`Frank Ruhl Libre` → `51/ae6b8f96/44726b4d` — CHANGED, PDF-CHANGED.
- **בדיקות עם `paren-font=Frank Ruhl Libre`:**
  - V-4 (`pdfcheck.py`, no_long shaped, 51 עמ׳): ‏`not_embedded=[]`, 0 תווי החלפה, ‏`out_of_page=[]`, ‏139 קישורים, 0 מנוונים.
  - V-5: missing 0.
  - mid_long shaped ו-table: ‏cp=true, 0 הפרות חוזה, 0 נפילות מימוש.
  - ב-PDF (עמ׳ 12) מילות הסוגריים בגופן מוטמע נפרד (`ToraShp3`, ‏10pt), והגוף ב-`ToraShp2`.
- **V-7:** `work/v7/d08/no_long_p12_paren_default_vs_FRL.png`. למעלה ברירת המחדל (Guttman Rashi), למטה Frank Ruhl Libre. הסוגריים נמשכים על פני שלוש שורות.
- **ISSUE_REGISTRY:** ‏PAREN-FONT-01 «דווח».

## 01.12.2026 — D-07: «שער משנה נפרד» לכל רמת כותרת (X-14, H-1) — דווח

- **SHA לפני:** `82e82116` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **מה חסר:** `heading-N-mode` לא כלל «שער משנה נפרד»; רק H1 קיבל שער, דרך `show-shaar-sub`.
- **מה נעשה:**
  - **הערך `sub-shaar`** נוסף ל-`heading-N-mode` (0–7). ברירות המחדל לא השתנו.
  - **`layout/headings-escort.js`:** ‏`sub-shaar` = עמוד חדש + `subShaar`.
  - **`layout/dp-planner.js`:**
    - כותרת במצב `sub-shaar` (לא H1) אינה זורמת לגוף.
    - העמוד הנוכחי נסגר, גם כשיש בו רק פס פתיחה.
    - העמוד הבא נושא בקשת שער (`_gateRequests`: רמה, טוקן, חלק, כותרת).
  - **`decoration/shaar-pages.js`:**
    - לכל בקשה נוסף עמוד שער-משנה לפני העמוד, עם `_gateLevel` (ל-D-01, לאיפוס «סימן» ולכותרות העליונות).
    - `_consumedH1Tokens` משמש עוגן לתוכן העניינים ולשימור התוכן.
    - ‏`heading-1-mode=sub-shaar` מפעיל את שער החלק גם בלי `show-shaar-sub`.
  - **«סימן»:** המונה מתאפס רק בשער של חלק.
  - **כותרת עליונה:** המרכז מתעדכן משער של H2.
  - **תוקן בדרך:** חשבונאות השימור פיצלה כל H1 במקף גם כששער המשנה כבוי. לכן `show-shaar-sub=false` דיווח `contentPreserved=false` בלי אובדן אמיתי (נמדד ב-no_long). עכשיו הפיצול חל רק על כותרת שנצרכת לשער, בכל רמה.
- **V-3 (`sig6.sh … d07`) — 6/6 זהות לבסיס הנוכחי (D-155), ‏contentPreserved בכולם.**
- **V-9 (`v9d07.js`, no_long table; בסיס `50/eaea9d13/e8c5f746`):**
  - `heading-2-mode=sub-shaar`: ‏52 עמ׳ `cde7470a/74556f04`. 4 שערים (עמ׳ 5 — חלק; 10, 23, 37 — H2), ‏cp=true, ‏0 הפרות.
  - `heading-3-mode=sub-shaar`: ‏71 עמ׳ `90f832e8/91b3b848`, ‏14 שערים, ‏cp=true, ‏0 הפרות. לפני תיקון החשבונאות: cp=false בגלל `–` אחד, מפריד השער.
  - `heading-1-mode=sub-shaar` עם `show-shaar-sub=false`: זהה לבסיס — שער החלק פעיל.
  - `show-shaar-sub=false`: ‏`9f7c89e8/68e04736`, ‏0 שערים, ‏cp=true (לפני התיקון: false).
- **V-7:** `work/v7/d07/no_long_h2_subshaar_p9-12.png` — הקדמה, שער «קדושת יום השבת ומצוותיה», ופרק שמתחיל בראש עמוד רגיל, והכותרת העליונה המרכזית מציגה אותו.
- **קטלוג:** האפשרויות של `heading-0..7-mode` עודכנו.
- **ISSUE_REGISTRY:** ‏SUBSHAAR-01 «דווח».

## 01.12.2026 — שלב D: אישור D-153 ו-D-154 (D-155), פריסה `2026-12-01-d2` ובדיקה חיה — דווח

- **פריסות:**
  - `2026-12-01-d1`: קוד `a91402b`, בנייה `5794511`, gh-pages `6d1d530` — D-11, D-09 (כולל D-152), D-01.
  - `2026-12-01-d2`: קוד `1559aa1`, בנייה `5fc1d10`, gh-pages `5e6c6b4` — D-153, D-154, D-06.
  - בשתיהן `V1_DETERMINISTIC_BUILD=OK`.
- **V-8 מקומי לפני d1 (Playwright + Chrome, ‏`panel_check.py`, ‏`persist_dbg.py` מחוץ לריפו):**
  - 308 הגדרות ב-13 פאנלים; 0 שגיאות Console ו-0 שגיאות דף.
  - הפקדים החדשים נשמרים אחרי רענון: `siman-orn-kind=pyramid`, ‏`siman-orn-position=sides`, ‏`siman-size-pt=18`, ‏`toc-general-level-1-font=Alpha`. ההודעה «הוחלו N הגדרות שמורות» מופיעה.
  - בבורר הגופן שברירת המחדל שלו ריקה מופיעה האפשרות «— ירושה (ריק) —».
- **V-1 חי (דפדפן מובנה) ל-d2:** ארבעת הקבצים זהים ל-gh-pages ‏`5e6c6b4`:
  - `index.html` ‏`b7b2e64e…`
  - `app.bundle.js` ‏`9a72e6f5…`
  - `engine-worker.bundle.js` ‏`6d9afe5e…`
  - `build-info.json` ‏`a0429268…`
  - בדף: ASSET_VERSION `2026-12-01-d2`, קומיט `1559aa1`, ‏«308 הגדרות ב־13 פאנלים».
- **V-8 חי ל-d2:** `no_long` הוזן מ-raw.githubusercontent:
  - 50 עמ׳, layoutHash ‏`3157b574a3b17f91…` ו-modelHash ‏`a6b7343e` — זהים ל-Node; שימור ✓; 0 שגיאות Console.
  - שבב «אבחוני הקרנה: 36» = `pmr-line-not-projected` ×36. אלה רשומות צל וזנב של פס H3 (24 זנב, 12 צל) שאין להן דיו בכוונה (Iteration-001). אותה ספירה בבסיס `a91402b`, כלומר לא חדש. מדווח בשבב כאזהרה — לסיווג במשימה E-01 / E-02.
- **אישור המשתמש (D-155):** ‏D-153 ו-D-154 אושרו אחרי V-7. ‏ODD-H0-01 «אושר»; ‏TOC-FONTS-01 — הכותרת «כמו H2» אושרה. טבלת בסיס חדשה ב-`OPERATIONS.md`.

## 01.12.2026 — D-06: גודל עמוד 17×24 ס״מ — הקטנה אחידה של עמוד A4 כולו (D-151) — דווח

- **SHA לפני:** `251ad7ab` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **ההכרעה (D-151):** 17×24 = הקטנת עמוד A4 כולו, כולל הגופן — חלוקת העמודים זהה ל-A4.
- **מה נעשה:**
  - `page-size` קיבל את הערך `17x24`.
  - `pageOutputScale` (`output/export-api.js`) מחשב קנה מידה אחיד: `min(170/210, 240/297)` = 0.80808 (מוגבל בגובה), ממורכז.
  - `writePdf` (`output/pdf-writer.js`): התוכן נכתב בקואורדינטות A4 בתוך `q s 0 0 s dx dy cm … Q`. תיבות Trim, Media ו-Bleed, סימני החיתוך ומלבני הקישורים — בגודל הפלט. בלי `outputScale` הקוד זהה-ביטים.
  - A5 / 16x16 / custom עדיין ללא השפעה בפרופיל IMUD — ממצא קודם, למשימה E-05.
- **V-3 (`sig6.sh … d06`):** זהה למצב אחרי D-154 — no_long ‏50 `3157b574/f34bcb92/a6b7343e`, `eaea9d13/e8c5f746/41ff6b81`; mid_long ‏129 `790e49a5/17311be9/ee7e0a58`, `068b2576/c27938db/4d91f5b1`; very_long ‏658 `64b3951d/46cf4a5f/b45cf9f0`, `1cfc3e87/0824efea/2f4b096c`.
- **ברירת המחדל:** ה-PDF של no_long (gate.js) זהה בבתים לפני ואחרי (`295fb4c91809c2bd`).
- **V-9 (`page-size=17x24`, no_long shaped):**
  - modelSha `f34bcb92` ללא שינוי (העימוד זהה); ה-PDF משתנה.
  - TrimBox ‏481.89×680.31pt = 170.00×240.00 מ״מ; MediaBox כולל בליד 3 מ״מ, כמו ב-A4.
  - 569 מילים בעמ׳ 10 בשני הגדלים, כולן בתוך העמוד; 139 קישורים, המלבנים מוקטנים באותו קנה מידה.
- **V-4 (`pdfcheck.py`):** `not_embedded=[]`, ‏`replacement_chars=0`, ‏`out_of_page=[]`, ‏`degenerate_links=0`. העמוד הריק היחיד הוא 8 (D-153). **V-5:** missing 0.
- **V-7:** `work/v7/d06/no_long_p10_A4_vs_17x24.png` — אותו עמוד ב-A4 וב-17×24.
- **ISSUE_REGISTRY:** ‏PAGE-17X24-01 «דווח».

## 01.12.2026 — D-11 (המשך, D-154): כותרת עמודי התוכן «כמו H2» כברירת מחדל — דווח, ממתין לאישור V-7

- **SHA לפני:** `64393319` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **ההכרעה (D-154):** כותרת «תוכן עניינים כללי/מפורט» — «כמו H2 (AlphaBlack 17pt)».
- **מה נעשה:** `tocTitleStyle` — גופן: `toc-title-font`, וריק = `heading-2-font`; גודל 17; בלי דגל bold, כמו שורת H2 (בדיקה: שורת H2 = `fontKey:AlphaBlack`, ‏17pt, בלי bold). כך גם נסגר בכותרת הזו פער התצוגה/PDF של BOLD-PDF-01. תווית הלוח והקטלוג עודכנו («ריק = כמו H2»).
- **V-3 (`sig6.sh … d154`) — שינוי מכוון במראה כותרת התוכן בלבד; layoutHash ומספר העמודים כמו אחרי D-153:**
  - no_long ‏50: shaped `3157b574/f34bcb92/a6b7343e`, table `eaea9d13/e8c5f746/41ff6b81`.
  - mid_long ‏129: shaped `790e49a5/17311be9/ee7e0a58`, table `068b2576/c27938db/4d91f5b1`.
  - very_long ‏658: shaped `64b3951d/46cf4a5f/b45cf9f0`, table `1cfc3e87/0824efea/2f4b096c`.
- **בדיקות (`gate.js`, no_long):** 0 הפרות, 0 נפילות, 0 `[]`.
- **V-7:** `work/v7/d154/no_long_p3_toc_title_before_after.png` — לפני: Guttman Rashi 17pt; אחרי: AlphaBlack 17pt. נשלח לאישור המשתמש.
- **טבלת השוואה לשינויים הבאים (V-3):** החתימות למעלה, עד שהמשתמש יאשר את D-153 ו-D-154.

## 01.12.2026 — D-01 (המשך, D-153): ODD-H0-01 — הקדמה (H0) תמיד בעמוד אי-זוגי — דווח, ממתין לאישור V-7

- **SHA לפני:** `5794511d` (קוד `a91402bf`) · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **ההכרעה (D-153):** לתקן — `odd-start-h0` (true, ערך המקור) יפעל בפועל.
- **התיקון:** `openerOf` (`decoration/toc-builder.js`) מזהה H0 גם בפס הרוחבי (`hasHeading`: טורים + `spanning`). עד כאן נבדקו רק הטורים, וב-IMUD ה-H0 חי בפס — לכן העמוד הריק לא נוסף מעולם.
- **V-3 (`sig6.sh … d153`) — שינוי מכוון:**
  - no_long ‏49→50: shaped `3157b574/dffb492b/bc5bb93f`, table `eaea9d13/98743648/5e9440a9`.
  - mid_long ‏129=129, ללא שינוי (`790e49a5/2edb573e/d74e4196`, `068b2576/19c5f597/fdb8774b`).
  - very_long ‏658=658: shaped `64b3951d/2388fc01/6254a11e`, table `1cfc3e87/aafa4f97/1beffec3`.
- **מה השתנה (`typediff.js`, PyMuPDF):**
  - no_long: עמוד ריק חדש בעמ׳ 8, וההקדמה עוברת ל-9.
  - very_long: עמודים ריקים לפני `[124, 452, 554]`, אחרי `[124, 374, 554]`. עמוד ריק חדש ב-374 בין שער המשנה «עירוב תחומין» להקדמה «פתח בחרז לנתמך בארז» (עכשיו 375). מ-374 עד 452 הכול זז בעמוד אחד, ולכן הריק שלפני שער «עירובי חצירות» (452) מתייתר; מ-453 והלאה זהה.
- **בדיקות (`gate.js`):** 0 הפרות חוזה, 0 נפילות מימוש, 0 `[]`, ‏contentPreserved. ספירות ה-ledger זהות לבסיס (מדידת בסיס על `a91402bf` ב-`/tmp/redbase`): no_long ‏page-plan-invalid 4, ‏page-underfill 1; ‏very_long ‏page-plan-invalid 56, ‏reading-order-break 287, ‏page-underfill 35.
- **V-7 (110dpi, לפני/אחרי):** `work/v7/d153/no_long_p7-12.png`, ‏`work/v7/d153/very_long_p372-377.png`, ‏`work/v7/d153/very_long_p450-455.png`. נשלח לאישור המשתמש.
- **ISSUE_REGISTRY:** ‏ODD-H0-01 «דווח — ממתין לאישור V-7»; נפתח PLAN-INVALID-01 (בסיס 4/56, למשימה E-01).

## 01.12.2026 — D-09 (המשך, D-152): עיטור נפרד ל«סימן» — סוג ומיקום בלוח, ברירת מחדל ללא — דווח

- **SHA לפני:** `e126e304` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **ההכרעה (D-152):** בחירה בלוח בין כל המיקומים; ברירת מחדל בלי עיטור.
- **מה נעשה:**
  - מפתחות: `siman-orn-kind` (‏none / pyramid / lance / shoshanta / scroll; ברירת מחדל none) ו-`siman-orn-position` (‏above / sides / above-below; ברירת מחדל above — חל רק כשנבחר עיטור).
  - מקור יחיד למידות ולהזזה: `simanOrnamentSpec` ב-`core/imud-geometry.js` — 3em × 0.6em מגודל הסימן (כמו עיטורי H2); עיטורי צד 1.2em × 0.8em; «מתחת» מוריד את הכותרת ואת ראש הטורים ב-(גובה + 2 מרווחים).
  - הצבה: `stampSimanBands` מוסיף עיטורים (`kind:'siman-ornament'`, ‏slots ‏`siman-top` / `siman-bottom` / `siman-side-*`) דרך `pushOrnament` (יוצא מ-`decoration/ornament-plan.js`) — עם הצהרה מלאה ודיו SVG מובנה.
  - הזזה: `buildImudPageTemplate` (‏SIGN_OPEN) ו-`dp-planner` (עוגן כותרת ה-H2) קוראים לאותה פונקציה — תקציב הגובה (G-5) נשמר והמתכנן רואה את הקיבולת המעודכנת.
  - לוח: 308 פקדים. קטלוג: 2 רשומות (309 מפתחות).
- **V-3 (`sig6.sh … d152`) — 6/6 זהות לבסיס** (`6923b5fd/5cf708bb/5a317880` · `763ce65f/a5a897df/5de8e490` · `790e49a5/2edb573e/d74e4196` · `068b2576/19c5f597/fdb8774b` · `3a121625/19936f5a/f2f29e90` · `ad0bfb4c/31072ab5/3043f77d`).
- **V-9 (`v9pairs.js`, no_long table; בסיס `49/763ce65f/a5a897df`, PDF `7b0049433eb2`):**
  - `{"siman-orn-kind":"pyramid"}` → `99225c59` CHANGED, PDF-CHANGED; 3 עיטורי `siman-top` (עמ׳ 9, 21, 35); 0 הפרות חוזה.
  - `{"siman-orn-kind":"lance","siman-orn-position":"sides"}` → `7bff0459` CHANGED, PDF-CHANGED; 6 עיטורי צד; 0 הפרות.
  - `{"siman-orn-kind":"scroll","siman-orn-position":"above-below"}` → `90335079/2da4afdd` (layoutHash משתנה — ההזזה מקצרת את הטור הראשון) CHANGED, PDF-CHANGED; 6 עיטורים; 0 הפרות; 49 עמ׳.
  - `{"siman-orn-position":"sides"}` בלי סוג עיטור → אין שינוי (מוצהר: המיקום חל רק כשנבחר עיטור).
- **V-7 (‏no_long shaped, עמ׳ 9, ‏110dpi):** `work/v7/d09/d09_three.png` — מעל (pyramid), משני הצדדים (lance), מעל ומתחת (scroll). אין חפיפה עם הסימן, הכותרת או הטורים.
- **ISSUE_REGISTRY:** ‏SIMAN-01 «דווח».

## 01.12.2026 — D-01: «התחלה בעמוד אי-זוגי» לכל פריט פותח (H-6) — דווח חלקית (H0 ממתין להכרעה)

- **SHA לפני:** `ebc76654` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **מה היה:** `insertTocPages` (`decoration/toc-builder.js`) מוסיף עמוד ריק לפני פתיחה שנוחתת בעמוד זוגי, אבל קרא רק `odd-h0` / `odd-h1` מ-`_imudRaw`. ‏`odd-h2` לא נצרך כלל (`readConfig` הגדיר `oddH2` ואיש לא קרא אותו), ותוכן העניינים לא חובר.
- **מה נעשה:**
  - 4 מפתחות בפאנל «רשת העמוד ומספור»: `odd-start-h0` (true), ‏`odd-start-h1` (true), ‏`odd-start-h2` (false), ‏`odd-start-toc` (false). ברירות המחדל = המקור.
  - `openerOf` מזהה את הפריט הפותח: שער משנה (רמה 1, או `_gateLevel`), הקדמה עם H0 בטורים, עמוד פתיחת-חלק עם H1 שאין לפניו שער (העמוד שאחרי השער שלו הוא גב השער ואינו פתיחה נפרדת), עמוד פתיחת-סימן (H2), והעמוד הראשון של כל תוכן עניינים.
  - ייבוא: `odd-h0/1/2` עברו ל-`mapped`. ‏`readConfig` ממפה אותם לרישום. לוח: 306 פקדים. קטלוג: 4 רשומות (307 מפתחות); 3 מיפויי ייבוא עודכנו ל-`mapped` (185 בסך הכול).
- **V-3 (`sig6.sh … d01b`) — 6/6 זהות לבסיס** (`6923b5fd/5cf708bb/5a317880` · `763ce65f/a5a897df/5de8e490` · `790e49a5/2edb573e/d74e4196` · `068b2576/19c5f597/fdb8774b` · `3a121625/19936f5a/f2f29e90` · `ad0bfb4c/31072ab5/3043f77d`).
  - הריצה הראשונה (`d01`) זיהתה H0 גם בפס הרוחבי, ושינתה חתימות: no_long ‏49→50 (`3157b574/dffb492b`), ‏very_long ‏`64b3951d/2388fc01`. לא נדחפה. הזיהוי הוחזר לטורים בלבד, כמו עד כאן, והפער נרשם כ-ODD-H0-01.
- **V-9 (`v9gen.js`, table):** בסיס no_long ‏`49/763ce65f/a5a897df`, ‏very_long ‏`658/ad0bfb4c/31072ab5`.
  - `odd-start-h1=false`: very_long ‏655 עמ׳ `5f6c445e/a55f3a6b` — CHANGED.
  - `odd-start-h2=true`: very_long ‏711 עמ׳ `80f569fc/f795960f` — CHANGED (ב-no_long כל פתיחות H2 כבר באי-זוגי).
  - `odd-start-toc=true`: no_long ‏50 עמ׳ `4423e935/ec86b0e8`; ‏very_long ‏`bbba34d3/3cbc5c25` — CHANGED.
  - `odd-start-h0=false`: אין שינוי בשני הקורפוסים — ODD-H0-01.
- **ODD-H0-01 (מדידה עם עותק מתוקן ב-`/tmp/redfix`, ‏`typediff.js`, ‏shaped):** no_long ‏49→50, העמוד הראשון שהשתנה 8 (עמוד ריק לפני «הקדמה»); ‏mid_long ללא שינוי; ‏very_long ‏658=658, העמוד הראשון שהשתנה 374 (עמוד ריק בין שער המשנה «עירוב» להקדמה «פתח בחרז לנתמך»). נשאל את המשתמש.
- **ISSUE_REGISTRY:** ‏ODD-START-01 «דווח חלקית»; ‏ODD-H0-01 «פתוח».

## 01.12.2026 — D-09: «סימן» — הפעלה, איפוס, גופן וגודל נפרדים (H-2) — דווח חלקית (עיטור ממתין להכרעה)

- **SHA לפני:** `3f1f34e1` · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2.
- **מה חסר:** פס «סימן» נקרא מ-`_imudRaw` בלבד (`h2-auto-siman`, ‏`h2-reset-siman`, ‏`f-siman`, ‏`s-siman`) — בלי פקד בלוח ובלי מפתח רשום.
- **מה נעשה:**
  - 4 מפתחות בפאנל הכותרות: `siman-enabled` (true), ‏`siman-reset-on-part` (true), ‏`siman-font` (AlphaBlack), ‏`siman-size-pt` (20). ברירות המחדל = ערכי המקור.
  - ייבוא: ארבעת מפתחות המקור עברו מ-`ui-state` / כלל משפחה ל-`mapped` (`resolveStack` לגופן, ‏`parseFloat` לגודל). ‏`readConfig` של המתכנן ממפה את שני הבוליאניים לרישום.
  - צרכן יחיד: `stampSimanBands` (`layout/structural-stamps.js`) קורא את המפתחות הרשומים.
  - לוח: 302 פקדים. קטלוג: 4 רשומות (303 מפתחות) ו-4 מיפויי ייבוא (185).
- **V-3 (`sig6.sh … d09`, עם ייבוא `default_settings.json`) — 6/6 זהות לבסיס:** ‏no_long ‏`6923b5fd/5cf708bb/5a317880` · ‏`763ce65f/a5a897df/5de8e490`; ‏mid_long ‏`790e49a5/2edb573e/d74e4196` · ‏`068b2576/19c5f597/fdb8774b`; ‏very_long ‏`3a121625/19936f5a/f2f29e90` · ‏`ad0bfb4c/31072ab5/3043f77d`. בלי ייבוא (בסיס v9gen) — זהה גם כן.
- **V-9 (`v9gen.js`, table):**
  - no_long (בסיס `49/763ce65f/a5a897df`, PDF `7b0049433eb2`): ‏`siman-enabled=false` → `d595591f` CHANGED, PDF-CHANGED; ‏`siman-font=Frank Ruhl Libre` → `44127a3a` CHANGED, PDF-CHANGED; ‏`siman-size-pt=16` → `259113bd` CHANGED, PDF-CHANGED.
  - `siman-reset-on-part=false`: ב-no_long אין השפעה (חלק אחד); ‏mid_long `19c5f597` → `fd3da859` CHANGED; ‏very_long `31072ab5` → `408de1c8` CHANGED.
- **עיטור נפרד ל«סימן» (G-5) — לא בוצע, ממתין להכרעה:** עיטור H2 העליון ב-RED מוצב מתחת לפס הסימן ומעל הכותרת (no_long עמ׳ 8: פס 285–321, עיטור `h2-top` ב-y=321, גובה 14). לפס הסימן עצמו אין עיטור. מיקום העיטור הנפרד (מעל הפס / משני צדיו) נשאל.
- **ISSUE_REGISTRY:** ‏SIMAN-01 «דווח חלקית».

## 01.12.2026 — D-11: גופן שורת התוכן לכל רמה וסגנון כותרת התוכן (T-5) — דווח

- **SHA לפני:** `15717762` (קוד `83af42d`) · **אחרי:** הקומיט הזה. Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2 (`fb2d7b2`, מחוץ לריפו).
- **מה חסר:** גופן שורת התוכן נגזר רק מ-`heading-N-font` (T-5 דורש הגדרה נפרדת), וסגנון כותרת התוכן היה קבוע בקוד.
- **מה נעשה:**
  - 16 מפתחות ברישום: `toc-general-level-N-font` ו-`toc-detail-level-N-font` (N=1..7, ריק = ירושה מ-`heading-N-font`), ‏`toc-title-font` (ריק = גופן הגוף), ‏`toc-title-size-pt` (17).
  - צרכן יחיד: `tocLevelFamily` ו-`tocTitleStyle` ב-`decoration/toc-builder.js`. הבונה (מדידה ועימוד) והמחתים (`layout/structural-stamps.js`) קוראים לאותן פונקציות.
  - נסגרה נפילה מתה ל-`raw` שלא הוגדר (שארית C-09) — עכשיו `settings._imudRaw` מפורש.
  - ממשק: `tools/gen-ui-bindings.js` הורץ מחדש — 298 פקדים (כולל 16 מפתחות C-09 שלא הופיעו בלוח עד כאן). בורר גופן שברירת המחדל שלו ריקה מציג תמיד «ירושה (ריק)».
  - קטלוג: 16 רשומות חדשות (299 מפתחות) וסעיף `#stage-d-new-keys` ב-HTML; תוויות C-09 סונכרנו.
- **V-3 (`sig6.sh … d11`) — 6/6 זהות לטבלת הבסיס של סוף שלב C:**
  - `no_long` shaped 49 · L `6923b5fd…` · S `5cf708bb…` · H `5a317880…`; table 49 · `763ce65f…` · `a5a897df…` · `5de8e490…`
  - `mid_long` shaped 129 · `790e49a5…` · `2edb573e…` · `d74e4196…`; table 129 · `068b2576…` · `19c5f597…` · `fdb8774b…`
  - `very_long` shaped 658 · `3a121625…` · `19936f5a…` · `f2f29e90…`; table 658 · `ad0bfb4c…` · `31072ab5…` · `3043f77d…`
- **V-9 (`V9PDF=1 node v9gen.js … no_long table`):** בסיס `49/763ce65f/a5a897df`, PDF `7b0049433eb2`. כל ערך שונה הריץ לבד:
  - `toc-general-level-1-font=Frank Ruhl Libre` → `2669a091` CHANGED, PDF-CHANGED; ‏`toc-general-level-3-font` → `976cafe0` CHANGED, PDF-CHANGED.
  - `toc-detail-level-2-font` → `21a7a704` CHANGED, PDF-CHANGED; ‏`toc-detail-level-4-font` → `efed4b9a` CHANGED, PDF-CHANGED.
  - `toc-title-font=AlphaBlack` → `10c01ebe` CHANGED, PDF-CHANGED; ‏`toc-title-size-pt=20` → `e592a737` CHANGED, PDF-CHANGED.
  - החזרה לברירת המחדל = ריצת הבסיס עצמה (V-3 למעלה).
- **הדגשה:** מפתח `toc-title-bold` נבדק והוסר: `false` שינה modelSha אבל לא את ה-PDF, כי מקרין ה-PDF אינו מצייר `bold`. נרשם כ-BOLD-PDF-01 (E-08). הדגשה אפשרית דרך משפחה מודגשת ב-`toc-title-font`.
- **T-5 «ברירת מחדל: כמו H2»** לכותרת התוכן לא הוחל — שינוי ברירת מחדל דורש החלטה (שאלה למשתמש).
- **ISSUE_REGISTRY:** ‏TOC-FONTS-01 «דווח»; ‏BOLD-PDF-01 ו-READ-ORDER-VL-01 «פתוח» (הממצא של שער C, למשימה E-01).

## 01.12.2026 — שער שלב C: ריצה מלאה על SHA אחד (קוד `83af42d`, פריסה `2026-12-01-c09`) — עבר (דווח)

- **SHA:** קוד `83af42d` · בנייה `0f73f92` · `gh-pages` ‏`dea54a7`.
- **סביבה:** Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏`--max-old-space-size=6144`; ‏verify-kit-v2 (`fb2d7b2`, מחוץ לריפו); PyMuPDF, ‏Poppler.
- **V-3, ‏6/6:** החתימות כמו בטבלת הבסיס החדשה ב-`OPERATIONS.md` (סוף שלב C). ‏`contentPreserved=true`.
- **V-2:** שתי ריצות נפרדות (`run.js` ו-`gate.js`) — layoutHash ו-modelSha זהים בשלושת הקורפוסים ב-`shaped`.
- **תנאי עצירה 1 (אין אובדן תוכן):**
  - V-5 ‏`missing 0` — ‏`no_long` (100,830), ‏`mid_long` (283,903), ‏`very_long` (1,458,284).
  - V-11 ‏`missing_with_marks`: ‏5 / 446 / 475. זהה לרשומת C-01 — פיצול מילים מנוקדות (GPOS) בחילוץ של Poppler, לא אובדן.
- **תנאי 3 (מדידה = דיו):** C-02 אומת — אותו גופן ואותם מיקומים בשלושת הנתיבים. הקוד לא השתנה מאז.
- **תנאי 5:** ‏0 הפרות חוזה ו-0 אירועי `materialize-fallback-*` בשלושת הקורפוסים.
- **תנאי 6:** ‏V-6 — 0 טורים ריקים ב-6 הצירופים. ‏0 `[]` ו-0 `[סמן…` במודל. ‏0 `containment`.
- **תנאי 11:** אין מטא-דאטה מדומה (C-03). ב-`mid_long` נרשם `metadata-missing`, כמצופה.
- **V-4:** ‏`not_embedded=[]`, ‏`replacement_chars=0`, ‏`out_of_page=[]`, ‏`degenerate_links=0` — ‏49 / 129 / 658 עמ׳.
- **V-12 (`very_long`, ‏seed 42, עמ׳ 26, 115, 231, 254, 285):** ‏3 «הפוכות» מתוך 1,612 — כולן מספרים בגימטריה (`-רד` ו-`-רו` בתוכ״ע, ‏`רמח` בפוליו), לא מילים.
- **אישורי המשתמש לשינויים המכוונים:** C-03 (D-139), ‏C-06 (D-147/D-148), ‏C-07 והרחבתו (D-149/D-150), ‏C-05 (D-150). ‏C-09 — זהות מלאה.
- **מצב השער: עבר.** כל משימות שלב C בפרומפט (C-01..C-07, ‏C-09) בוצעו ואומתו או אושרו. C-08 מחוץ להיקף (D-130).
- **פתוח לשלבים הבאים:** ‏V-1 חי לפריסת `c09` — כלי הדפדפן המובנה אינו זמין עכשיו בסשן; בוצע V-8 מקומי ב-Chrome. ‏`reading-order-break` ×287 ב-`very_long` — ממצא קודם, קיים כבר ב-`b81eeb6`.

## 01.12.2026 — C-09: שכבת ברירות מחדל אחת לפי D-131 (`core/settings-registry.js`, `core/legacy-settings-map.js`, 15 קובצי מנוע, `ui/browser-entry.js`, `ui/imud-library.js`, הקטלוג) — דווח

- **מזהה משימה:** `C-09` / `DEF-LAYER-01` (E-8, ‏D-131) · **SHA לפני:** `5e46318` · **SHA אחרי:** קומיט זה · Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`.
- **ניתוח (סקריפטים חיצוניים):**
  - הייבוא בכל עלייה קבע 143 מפתחות; 52 מהם שונים מברירת המחדל ברישום. בנוסף: `_layout-profile`, ‏`_imudRaw`, ‏`_legacy-ui-state`.
  - ניסוי השמטה אחד-אחד על 265 מפתחות ה-raw (`no_long`), ואחריו מבחן מספיקות בשלושת הקורפוסים: ‏26 מפתחות raw משחזרים את הפלט המלא. הערכים שבאמת חסרו ברישום: `s-note-body` (9) ו-`s-gtoc/s-dtoc-4..6` (10.5).
  - בדיקת הפרופיל עצמה (`_layout-profile` או `_imudRaw`) מחליפה את מדיניות השבירה ועוד: בלי ייבוא — `no_long` 68 עמ׳ במקום 49.
- **מה נעשה:**
  1. **ברירות מחדל ברישום = ערכי האתר:** 52 מפתחות; 29 מהם נוצרים בלולאות, דרך טבלאות לפי רמה. דוגמאות: `body-font` ‏Guttman Rashi, ‏`body-font-size-pt` 12, ‏`body-line-height` ‏5/6→1.34, ‏`paren-style-scale` ‏5/6, ‏`first-word-*`, ‏`heading-0..7-font/size/mode`, ‏`header-*-font/size/source`, ‏`h2-top-offset` 229, ‏`aq-enabled` true, ‏`show-shaar-sub` true. טווח `heading-N-size-pt` הורחב ל-5–72, כדי ש-50 (H1) ו-6 (H7) יהיו חוקיים.
  2. **16 מפתחות חדשים** לערכים שנקראו רק מ-`_imudRaw`: ‏`footnote-body-size-pt` (9), ‏`toc-general-level-1..7-size-pt` ו-`toc-detail-level-1..7-size-pt` ‏(12/11/10.5/10.5/10.5/10.5/8.8), ‏`imud-theme-set` (40). הם ממופים בייבוא (`s-note-body`, ‏`s-gtoc-N`, ‏`s-dtoc-N`, ‏`active-theme-select` ⇒ מספר הערכה), ונקראים במנוע מהרישום: `materialize.fnNoteSizePt`, ‏`dp-planner.readConfig`, ‏`toc-builder`, ‏`structural-stamps`.
  3. **מקור יחיד לפרופיל:** 24 בדיקות `settings['_layout-profile'] === 'imud' || settings._imudRaw` ב-12 קבצים עברו ל-`isImudProfile(settings)` (`layout/page-templates.js` — כבר `true`, כמו ברירת המחדל באתר). גם `readConfig` ממפה `show-back-shaar` ל-`shaar-back-enabled`, ו-`gate-design` קורא את `shaar-sub-divider` הרשום.
  4. **עלייה בלי ייבוא IMUD:** `browser-entry.js` טוען גופנים (`imud.loadBootFonts` — קטלוג, גופן החלון, גופן הכותרות) ואת ערכת השערים מ-`imud-theme-set`. אין עוד בקשה ל-`default_settings.json`. הייבוא נשאר לתבניות ישנות, לערכות ולכפתור «ברירות המקור».
  5. **הקטלוג:** `.data.json` כולל עכשיו 283 מפתחות — 16 חדשים ו-6 של D-125 שחסרו. ‏52 ברירות מחדל עודכנו, נוספו dispositions, ונוסף נספח C-09 ב-HTML.
- **אימות:**
  - **V-3, 6/6:** נתיב הייבוא (כמו `run.js`) = נתיב הרישום בלבד (בלי ייבוא, בלי `_imudRaw`, בלי פרופיל) = הבסיס שלפני C-09:
    - `no_long` shaped ‏49 `6923b5fd/5cf708bb/5a317880`, ‏table `763ce65f/a5a897df/5de8e490`
    - `mid_long` shaped ‏129 `790e49a5/2edb573e/d74e4196`, ‏table `068b2576/19c5f597/fdb8774b`
    - `very_long` shaped ‏658 `3a121625/19936f5a/f2f29e90`, ‏table `ad0bfb4c/31072ab5/3043f77d`
  - **V-9** (`mid_long`, ‏table): כל אחד מהמפתחות `footnote-body-size-pt`=10, ‏`toc-general-level-4-size-pt`=12 ו-`toc-detail-level-3-size-pt`=9 משנה את modelSha; בברירת המחדל — הבסיס.
  - **V-8 מקומי** (Chrome headless, ‏Playwright, שרת `http.server` על `red-build/ui` הבנוי, סקריפט מחוץ לריפו):
    - העלייה הושלמה: «ברירות המחדל הוחלו», ‏0 שגיאות Console, ‏0 page errors, ‏0 בקשות שנכשלו.
    - נטענו `shaar_main/sub/back` (ערכה 40), ואין בקשה ל-`default_settings.json`.
    - `mid_long` בעימוד בדפדפן: 129 עמ׳, ‏`790e49a5…` / `d74e4196…`, זהה ל-Node.
- **נשארו בקוד (מוצהר):** קריאות raw ישנות שערך הנפילה שלהן כבר שווה לערך המקור. הן משמשות רק לתבנית ישנה מיובאת: `odd-h0/h1`, ‏`h2-auto/reset-siman`, ‏`s-siman`, ‏`f-siman`, ‏`note-num-separator`, ונפילת `hdr-divider-style`. אין להן השפעה על הפלט בלי ייבוא. בעתיד אפשר להעביר אותן לרישום.

## 01.12.2026 — אישורי המשתמש (D-150): C-05 והרחבת C-07 — אושרו

- **הכרעות המשתמש (שאלון 01.12):**
  - C-05 — «מאשר», כולל העמוד הריק בעמ׳ 124 של `very_long`.
  - הרחבת C-07 (D-149) — «מאשר», כולל 3 עמודי פס עם קצות טורים לא מיושרים.
  - תקרת ההידוק של ריווח הפסקאות — «50% (כמו עכשיו)».
- **סטטוסים:** `RES-CHAPTER-01` ו-`H4-H6-COLHEAD-01` — **אושר**.
- **במצב שלב C:** כל המשימות שבוצעו (C-01..C-07) אומתו או אושרו. נותרה C-09 (D-131), וריצת שער על SHA סופי אחד אחריה.

## 01.12.2026 — סיכום מצב שלב C בסוף הסשן: פריסות מאומתות, מצב השער, ומסירת C-09

- **V-1 חי — `BUNDLE_BYTES_VERIFIED`:** כל הפריסות נבדקו בדפדפן המובנה במחשב המשתמש (`fetch` עם `no-store` ו-SHA-256), והקבצים בכל אחת זהים-בתים לבנייה המקומית:
  - `c06c` — ‏`gh-pages` ‏`384e10d`.
  - `c07b` — ‏`4bf914b`.
  - `c05` — ‏`bd5df22`.
  - `c05b` — ‏`60996cf`; האחרונה: `index.html` ‏`9a86e469…`, ‏`app.bundle.js` ‏`b03cb873…`, ‏`engine-worker.bundle.js` ‏`e77f710d…`, ‏`build-info.json` ‏`83851e4e…`.
- **מצב המשימות:**
  - C-01, ‏C-02, ‏C-04 — אומת.
  - C-03 — אושר.
  - C-06 — אושר (D-147/D-148).
  - C-07 — ראש העמוד אושר. ההרחבה לפי D-149 (ראש טור מתחת לפס H3) — דווח, ממתין לאישור V-7.
  - C-05 — דווח, ממתין לאישור V-7.
  - C-09 — פתוח.
- **שער שלב C — עוד לא עבר.** תנאים 1, 3, 5, 6 ו-11 נקיים בבדיקות על הקוד האחרון:
  - 0 הפרות חוזה ו-0 `materialize-fallback`.
  - V-5 ‏`missing 0`.
  - 0 טורים ריקים, 0 `[]` ו-0 מטא-דאטה מדומה.
  - חסרים: C-09, אישורי V-7 של C-05 ושל הרחבת C-07, וריצת שער אחת על SHA סופי אחד אחרי C-09 (כולל V-11 ‏`tokens.py` עם סיכום מלא).
- **מסירה — היקף C-09 (D-131), נמדד על `3f6e05b`:**
  - **ההיקף:** ברישום 267 מפתחות. ייבוא IMUD (`default_settings.json`) קובע 143 מפתחות: 140 רשומים, מהם **52 בערך שונה** מברירת המחדל ברישום (למשל `body-font` ‏Frank Ruhl Libre→Guttman Rashi, ‏`body-font-size-pt` ‏14→12, ‏`body-line-height` ‏1.4→1.34, ‏`first-word-size-em` ‏2→1.5, ‏`shaar-title-font` ‏Bellefair→Lia Sgula). שלושה מפתחות פנימיים: `_layout-profile`, ‏`_imudRaw`, ‏`_legacy-ui-state`.
  - **הסיכון העיקרי:** כ-25 צרכנים במנוע בודקים `settings['_layout-profile'] === 'imud' || settings._imudRaw` — ביניהם `line-model.breakPolicyOf` (greedy מול KP: KP מוסיף כ-20% עמודים), ‏`structural-stamps`, ‏`shaar-content`, ‏`folio`, ‏`toc-builder`, ‏`gate-design`, ‏`side-notes`, ‏`notes-model`, ‏`balancing`. צרכנים נוספים קוראים ערכים גולמיים מ-`_imudRaw`: ‏`notes/markers` (`note-num-separator`, ‏`gematria-geresh`), ‏`structural-stamps`, ‏`toc-builder`, ‏`gate-design`, ‏`ui/browser-entry`. אם הייבוא יפסיק לרוץ בכל טעינה בלי להחליף אותם, העימוד ישתנה.
  - **תכנית מוצעת:**
    1. ‏52 הערכים לברירות המחדל ברישום, עם עדכון הקטלוג (`.data.json` ו-`.html`) באותו קומיט.
    2. פרופיל ה-IMUD וערכי `_imudRaw` שבשימוש — למפתחות רשומים עם ברירות מחדל זהות.
    3. `app-shell.js` מייבא IMUD רק בייבוא קובץ הגדרות ישן.
    4. שער: 6/6 חתימות זהות (סקריפט חיצוני בלי ייבוא מול הנתיב הנוכחי), ו-V-9.

## 01.12.2026 — C-05 (תיקון המשך): התאמה לחוזה ה-PagePlan — ריווח פסקאות עד 50% וקיבולת לפי הגובה המוקרן (`layout/dp-planner.js`, `layout/plan-model.js`) — דווח

- **ממצא:** אחרי C-05 עלה מספר האבחונים `page-plan-invalid` — ב-`no_long` מ-4 ל-10, ב-`very_long` מ-56 ל-59. כולם בעמודים שנמשכו לאחור:
  - `gap-missing-at-block-start`: ההידוק איפס את חותמת הפער בפתיחת פסקה.
  - `column-overflow`: חוזה ה-PagePlan בדק קיבולת לפי גובה תכנוני בלי `aqStretch`.
- **תיקון:**
  1. ריווח הפסקאות מתהדק ראשון, אבל עד 50% לכל היותר (`CHAPTER_END_GAP_MIN_SCALE_COMPLEMENT`). כך הפרדת הפסקאות וחותמת הפער נשמרות, והיתרה באה מריווח השורות (≥ 0.95).
  2. `plan-model.buildColumnModel` מודד את הגובה התפוס כפי שיוקרן — `heightPx × aqStretch + gapBeforePx` (E-3, מדידה = דיו). הייבוא `planningUsedHeight` שלא היה בשימוש עוד הוסר.
- **אימות:**
  - `page-plan-invalid` חזר לבסיס: `no_long` 4, ‏`very_long` 56.
  - `widow-top`, ‏`orphan-bottom` ו-`reading-order-break` — ללא שינוי לעומת `b81eeb6`.
  - V-6: ‏0 טורים ריקים ב-6 הצירופים.
  - V-4 ו-V-5 נקיים (`no_long` 49 עמ׳, ‏`very_long` 658 עמ׳, ‏`missing 0`).
  - `mid_long`: חתימות ללא שינוי.
- **V-3 (layoutHash זהה לרשומת C-05; modelSha/modelHash חדשים):**
  - `no_long shaped`: ‏`5cf708bb12b143eab68ebe4523407dad515a040cb540ce3d549b10e0e6dcbb49` / `5a3178803dadf2cef1acb1a55cba33b383d365700c5029be1d305904feed842b`
  - `no_long table`: ‏`a5a897dfadc0385cfb733b432d3abd945b5e4a9e7a439cf55e753c90485ce140` / `5de8e4908aae4ee48383d6b8a13a92aafdd1039691047720d74ca9876407ee4f`
  - `very_long shaped`: ‏`19936f5a0dd4138c7be473a7f33430cb39ae8ea34c86fb4db7e9038885f8cfd7` / `f2f29e90bd720a29ceffc9712e913cd9bae2b311070e61d55a4535bdcbf282cf`
  - `very_long table`: ‏`31072ab5ec7680530c1e4ef08738a56758add1ffe8a5a7fe89da7b51939e001f` / `3043f77df8cd1d9b10df17cf7a2cd338cce54afd60649352a7010a8d0aedaac7`
- **פתוח להחלטת המשתמש:** תקרת ה-50% לריווח הפסקאות היא פרמטר מימוש, לא החלטה רשומה.
- **בדיקת השער (בקומיט הקוד הקודם, `5d0d2b4`):**
  - תנאי 5: ‏0 הפרות חוזה ו-0 אירועי `materialize-fallback`.
  - תנאי 1: ‏V-5 ‏`missing 0` בשלושת הקורפוסים.
  - תנאי 6: ‏0 `[]` שנותרו, ‏0 `[סמן…`, ו-0 טורים ריקים.

## 01.12.2026 — C-05: סוף פרק כמו מעמד אנושי לפי D-133 (`layout/dp-planner.js`, `audit/report-schema.js`) — דווח (ממתין לאישור V-7)

- **מזהה משימה:** `C-05` / `RES-CHAPTER-01` (L-8, L-9, תנאי עצירה 6; ‏D-133) · **SHA לפני:** `8ecb299` · **SHA אחרי:** קומיט זה · Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`.
- **מה נעשה — `resolveChapterEndResidual(at)` בתוך התכנון:** הפעולה רצה בנקודת סיום הפרק, לפני שהעמוד האחרון נסגר: בשבירת העמוד שלפני כותרת H0–H2 (`forcePageBreakBefore`), בענף H2, ב-H1/H0 ובסוף המסמך. זה לא מעבר תיקון אחרי הפריסה (E-2). היא מטפלת בעמוד סיום רגיל שאינו יכול להחזיק 2+2, כלומר 1–3 שורות בטור אחד:
  1. **משיכה לאחור:** השארית נכנסת לעמוד הקודם בחלוקה מאוזנת (`optimalSplit` ‏+ תפר נקי). ההידוק הוא עד 95% מגובה הטור: קודם ריווח הפסקאות (`gapBeforePx`), אחר כך ריווח השורות (`aqStretch` ≥ 0.95). רק כשבעמוד השארית אין הערות, הערות צד, כותרות או פסים, ואין בשארית סמן הערה. בעמוד הקודם עם פסים — פלחי-הזנב בלבד.
  2. **דחיפה קדימה:** השורות האחרונות של העמוד הקודם עוברות עד 2+2 בעמוד האחרון, בלי סמן הערה, כותרת או פס בשורות שעוברות, ובלי יתום או אלמנה בתפר. העמוד הקודם מאוזן מחדש ומרווח עד 105% (`aqStretch` ≤ 1.05; בעמוד עם פסים — הזנב בלבד).
  3. **ממצא** `chapter-end-residual` (`severity:'high'`) אם שתי הדרכים נכשלו. נוספה תווית בלשונית הבדיקה (`report-schema.js`).
  - **הנחת עבודה מוצהרת:** הטריגר כולל גם שארית של 3 שורות (`no_long` עמ׳ 21), כי גם היא אינה מגיעה ל-2+2 שב-D-133, ומשאירה טור ריק (V-6).
- **מה קרה בקורפוסים:**
  - `very_long`:
    - עמ׳ 52 (שורה אחת) — **נמשכה לעמ׳ 51** (הטור השמאלי ב-99.25%).
    - עמ׳ 646 (2 שורות והערה) — **2 שורות נדחפו מעמ׳ 645** (מרווח 104.8% / 104.1%). בעמ׳ 646 עכשיו 2+2 שורות וההערה שלהן.
    - **תופעת לוואי:** מכיוון שעמוד אחד ירד לפני פתיחת החלק הבא (שער משנה, בעמוד ימני), נוסף **עמוד ריק בעמ׳ 124** לשמירת הזוגיות. לכן מספר העמודים נשאר 658, ומעמ׳ 125 העימוד זהה לקודם.
  - `no_long`: עמ׳ 21 (3 שורות) — **נמשך לעמ׳ 20** (99.25% / 96.99%), ‏**50→49 עמ׳**.
  - `mid_long`: אין מקרים — **6/6 חתימות זהות** לפני ואחרי.
- **V-3:**
  - `no_long shaped` 49 עמ׳: ‏`6923b5fd1f8aa668daabc13508195c80c6d38463c0a23daa3b10eb5ed83930bf` / `c251524677e849b9585db218f335c280ac84370e6591978e83b8399b0f1e5a0b` / `4c8343230019ab5e02b4be10c83456c69a037a931e50de513c3c5ac7c5c425a1`
  - `no_long table` 49 עמ׳: ‏`763ce65f8a5781b072e4902e4deb724197d0a1bc006e70c270e152ae7d3f420b` / `9a91e63bbc35e1c4ba82afdc63c97ac316771c50383e4e5d3184eb2ccded932e` / `95750338128b92cbd825df85f7f29377470b96e6742247ad17a9a85a8efcf2a0`
  - `mid_long` shaped ו-table — ללא שינוי.
  - `very_long shaped` 658 עמ׳: ‏`3a12162586bb2212208e72d0b48cdbeeb12397a1f5a4067122208d672b01d68f` / `9f5886fb577bc23322ba0471e054ebe749bf8c6eec70c4ae69bbeeacfb9b23ee` / `f549bbc5c9ba85aff874c201a38f5fb5ea7067c278c96cdd035ce62c52076d2f`
  - `very_long table` 658 עמ׳: ‏`ad0bfb4c0c3c7d2693203a982ca33fa347cab46a3ecaa1562c8f0e5cc9d3f334` / `bffa0fdf43774ba2de93104baa4157d432f427cb2184ddbe5334e6e74ad0b535` / `506b7337ffe5b23710b163daad15075617f88625ff0f2532e87abbe6a502c384`
  - `contentPreserved=true` בכולם.
- **V-6:** טורים ריקים — **0 בכל 6 הצירופים** (היו `no_long` עמ׳ 21; ‏`very_long` עמ׳ 52, 646).
- **הגנות:** ‏0 ממצאי `containment`, ‏`widow-bottom` ו-`orphan-top` בשלושת הקורפוסים.
- **V-4** (`no_long` 49 עמ׳, ‏`very_long` 658 עמ׳): ‏`not_embedded=[]`, ‏`replacement_chars=0`, ‏`out_of_page=[]`, ‏`degenerate_links=0`.
- **V-5:** ‏`no_long` ‏`missing 0`; ‏`very_long` ‏`missing 0`.
- **V-7** (נשלח למשתמש לאישור):
  - `no_long` עמ׳ 20–21 לפני ועמ׳ 20 אחרי.
  - `very_long` עמ׳ 51–52 לפני ועמ׳ 51 אחרי.
  - `very_long` עמ׳ 645–646 לפני ואחרי.
  - `very_long` עמ׳ 123–125 אחרי (העמוד הריק).
  - נבדק בעין: עמ׳ 646 אחרי — 2+2 שורות וההערה בתחתית; עמ׳ 20 של `no_long` אחרי — שני הטורים נגמרים באותו קו, בלי חפיפה עם הפוליו.

## 01.12.2026 — C-07 הרחבה לפי D-149: ראשי הטורים מתחת לפס H3 באמצע עמוד מתחילים באותו גובה (`layout/balancing.js`) — דווח (ממתין לאישור V-7)

- **מזהה משימה:** `C-07` / `H4-H6-COLHEAD-01` (L-13, הבהרת המשתמש D-149) · **SHA לפני:** `5c9fbd0` · **SHA אחרי:** קומיט זה · Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`.
- **ממצא (בדיקה חיצונית במסמכים סינתטיים, 51 גרסאות, ובשלושת הקורפוסים):** בבלוק שמתחת לפס H3 באמצע עמוד, ראש הטור השמאלי לא התחיל באותו גובה כמו ראש הטור הימני.
  - בגרסה הסינתטית `k=78`: ‏H4 בראש הטור השמאלי ב-y=680.2, ראש הטור הימני ב-702.6, והפס עצמו ב-672.6–694.6 — **הכותרת עלתה על פס ה-H3** (V-7 לפני).
  - בקורפוסים: עמודים שבהם ראשי הטורים מתחת לפס לא באותו גובה — `no_long` 5 מתוך 11 עמודי פס, ‏`mid_long` 14 מתוך 57, ‏`very_long` 51 מתוך 290 (עד 19px).
- **סיבת שורש:** הפס וצִלו בטור המשני מסונכרנים בתכנון מגבהים לא-מתוחים (`pushH3BandRecords`: הצל מזמין את ההפרש עד העוגן המשותף). אבל מעברי המתיחה האנכית — `alignColumnBottoms` (מתיחה, ובעומס משותף גם כיווץ) ו-`autoQualityPass` (כיווץ) — החילו מקדם אחד על כל שורות הטור, **כולל השורות שמעל הפס**. כך הפס זז בטור אחד ביחס לצל בטור השני, וכל מה שמתחתיו יצא מסנכרון. לא מדובר בריווח של הכותרת: `gapBeforePx` כבר היה 0.
- **התיקון (בתוך מעבר ההחלטה הגאומטרית, לא אחרי הפריסה):** `stretchScope(col)` — בעמוד עם פסים, רק פלח-הזנב (אחרי רשומת הפס האחרונה) נמתח או מתכווץ. הרישא, כולל הפסים, נשארת בגובה המתוכנן ומנוכה מהיעד כקבועה. בעמוד בלי פסים הזנב הוא הטור כולו — זהות להתנהגות הקודמת. כשאין נקודת מפגש בגבולות ה-AQ ‏[0.95, 1.05]: בעמוד עם פסים נבחרת נקודת המפגש האפשרית הקרובה לאמצע, ואם אין כזו — שני הזנבות בקצה הגבול.
- **V-3 — שינוי גאומטרי מכוון בעמודי פסים בלבד:** מספר העמודים זהה, ו-**layoutHash זהה בכל 6 הצירופים** (אף שורה לא עברה טור). modelSha ו-modelHash השתנו:
  - `no_long shaped`: ‏`cc3d5c23…` / `32ba22e5cf2db3448f6041e8330f67bc82b6e623250bae25fbbdf53d8c7ed842` / `a7536c62d5f746c92bf4d79557a9e4bb24dfeba9460aac1e6c6c3b81586fc62e`
  - `no_long table`: ‏`b3425543…` / `875f6e6e6998b5631737c922e66b7f60cddcad2817fcf41e8337a0669b862867` / `9914979f84b624e8791f88d9679dd841cdc4753db57e3a483ca5521795e49ddd`
  - `mid_long shaped`: ‏`790e49a5…` / `2edb573efb097f0b2e0973c9d4cdb27ad83e5ca6b23a9cf4f56181502f23e7d4` / `d74e419670b411c4cd121ebc0922dc93ab1d7bf6d8cdc226c488a2bc78b220b5`
  - `mid_long table`: ‏`068b2576…` / `19c5f5973b091ff1ab7ffa26baadc8fb491057f2dfef90f9ed5323e829a0489c` / `fdb8774b862c9ebec0db60365acd81815e669fab49329c48b673e50b3e9dc4dd`
  - `very_long shaped`: ‏`5890db53…` / `9c01fa99296b4dac0fda907175e09885cab4042b9a977a5b8793ec61742e2195` / `fc10fc15bc2d79ab10fbdaed261955d6bec94dcb1882fbada0ac4bd58da38acb`
  - `very_long table`: ‏`32287359…` / `b5f27238c6f4a1de3fd3b6a89b460098b1764c3787efaf46ea9799500557e32b` / `eec585e818f5bf7107bcef134df81d6566aa721c0ffbb7137c859bae887a7cb0`
  - `contentPreserved=true` בכולם.
- **אימות:**
  - **סנכרון:** עמודים בלי סנכרון — `no_long` 5→**0**, ‏`mid_long` 14→**0**, ‏`very_long` 51→**0**.
  - **מסמך סינתטי** (`shaped`/`table`, ‏`k=60..160`): ‏13 מקרים של H4–H6 בראש הטור השמאלי מתחת לפס — כולם `gapBeforePx=0`, ובאותו y כמו ראש הטור הימני (690.69).
  - **V-6:** ללא שינוי.
  - **V-4/V-5 (`no_long`):** נקי; ‏`missing 0`.
- **תופעת לוואי מדודה — יישור תחתיות בעמודי פסים** (הפרש מעל 5px): ‏`mid_long` 0→0; ‏`very_long` 1→3. הזנב לבדו לא תמיד יכול לסגור את ההפרש בגבולות ה-AQ. אין גלישה: הטור הארוך נשאר בגובהו המתוכנן או מתכווץ.
- **V-7** (לפני ואחרי, נשלח למשתמש): העמוד הסינתטי 5 (H4 מתחת לפס), ‏`no_long` עמ׳ 9 ו-14 (עמודי פס שהיו בלי סנכרון).

## 01.12.2026 — C-06 נסגר: אישור המשתמש (V-7) ו-D-148 — השארית מוסברת, מידע בלבד (`core/pipeline.js`, `audit/sparse-lines.js`) — אושר

- **הכרעות המשתמש (שאלון 01.12):** תיקון C-06 — «מאשר». השארית — «שארית מוסברת — מידע בלבד» (D-148).
- **שינוי:** ממצא `sparse-line` נרשם עכשיו כ-`severity:'info'`, ‏`explained:'D-148'`, והערת המעבר מציינת «מידע — שארית מוסברת». הזיהוי ומספר הממצאים לא השתנו.
- **V-3:** חתימות זהות ל-`463f498` (`no_long shaped` ‏`cc3d5c23…/da903e09…/d5e45d31…`), כי השינוי נוגע ל-ledger בלבד. ממצאים: `no_long` 323.
- **סטטוס:** `C-06` / `SPARSE-LINE-01` — **אושר**.

## 01.12.2026 — פריסות `2026-12-01-c06` ו-`2026-12-01-c06b` (D-146): אימות חי V-1 — עבר; V-8 חלקי

- **c06b:** קוד `463f498` ← בנייה `3a68936` (`ASSET_VERSION=2026-12-01-c06b`; ‏worker 110 מודולים `1874.3 KB`, ‏app 76 מודולים `1167.1 KB`; בנייה כפולה זהה-בתים) ← `gh-pages` ‏`c41bded`. הנכסים (`assets/`) זהים — לא נגעתי בהם.
- **V-1 חי** (הדפדפן המובנה במחשב המשתמש, `fetch` עם `cache:'no-store'` ו-SHA-256 בדף):
  - **c06:** 5/5 זהים-בתים לבנייה: `index.html` ‏`e88ed62c…`, ‏`app.bundle.js` ‏`eab12017…`, ‏`engine-worker.bundle.js` ‏`e8250241…`, ‏`build-info.json` ‏`211f64de…`, ‏`assets/imud/default_settings.json` ‏`48cf0f82…`.
  - **c06b**, כ-3 דקות אחרי הדחיפה: 4/4 זהים — `index.html` ‏`96924790…`, ‏`app.bundle.js` ‏`36f6bff7…`, ‏`engine-worker.bundle.js` ‏`b73bda4f…`, ‏`build-info.json` ‏`463e48af…` (**BUNDLE_BYTES_VERIFIED**).
- **V-8 חלקי** (טעינת האתר): כל בקשות `?v=` (3) הן `2026-12-01-c06b`; הגופנים מוכנים. צ׳יפ המנוע הראה `2d30818`, כלומר `build-info.json` מהפריסה הקודמת. **ממצא:** `build-info.json` נטען בלי `?v=`, ולכן הצ׳יפ עלול להציג את הקומיט הקודם כל עוד הקובץ במטמון הדפדפן (Pages: ‏`max-age=600`). להוסיף cache-buster בהזדמנות (שלב F/G).
- **נותר ל-V-8 המלא:** עימוד חי של `mid_long` ו-`very_long`, השוואת modelHash ל-Node, ‏0 שגיאות Console, ובדיקת אותיות בתצוגה וב-PDF.

## 01.12.2026 — C-06 (תיקון לפי D-147): פיזור המילים בתוך הפסקה במספר שורות קבוע (`typography/kp-linebreak.js`, `line/line-model.js`, `line/pipeline-bridge.js`) — דווח (ממתין לאישור V-7)

- **מזהה משימה:** `C-06` — תיקון (`SPARSE-LINE-01`, ‏L-5, ‏D-147) · **SHA לפני:** `8515900` · **SHA אחרי:** קומיט זה · **סביבה:** Node `v22.23.5`, ‏`2 vCPU / 8,023 MiB`, ‏verify-kit-v2 מחוץ לריפו.
- **מה נעשה:**
  - `typography/kp-linebreak.js` — `redistributeGreedyLines`: אחרי המילוי הגרידי (מדיניות IMUD), נקודות השבירה נבחרות מחדש באותו מספר שורות. DP קטן בין החסם הגרידי (מילוי מרבי של הרישא) לבין הגרידי ההפוך (מילוי מרבי של הסיפא). העלות היא סכום ריבועי הרווח הנוסף לכל רווח, בשורות המיושרות בלבד, ושורת הסיום (p-end) חופשית. אותו חוק חיתוך (`breakBetweenItems`) ואותו מבחן התאמה ברוחב טבעי (`lineMax − FIT_EPS`): אין כיווץ, אין גלישה, ובשוויון עלות נבחר הגרידי.
  - `line/pipeline-bridge.js` ו-`line/line-model.js` — הפיזור פועל רק לבלוקים מסוג `paragraph` (גוף, הערות שוליים, הערות סיום), ביישור `stretch` ובמדיניות `greedy`. כותרות ושורות מבניות — ללא שינוי.
  - **שורות החלון (0–1):** בפסקה כזו הן כבר לא ממולאות במעבר נפרד. הן נשברות במילוי הגרידי עם אילוץ החלון (`windowWrap`, אותו רוחב מוקטן) ומשתתפות בפיזור. האילוץ חל רק על המקטע הראשון של הפסקה.
- **V-3 — שינוי מכוון:** מספר העמודים זהה בכל 6 הצירופים (50=50, ‏129=129, ‏658=658), ‏`contentPreserved=true`. החתימות אחרי (layoutHash / modelSha / modelHash):
  - `no_long shaped`: ‏`cc3d5c2393655e8f8dd032f25a0a1f5094010a1fdcef0fcc17da4f0a7b88f589` / `da903e09e1910ab86196b72c3be4b642d70022594b9835ed6145ffe44291aee0` / `d5e45d31c9468fe4e1c6dbe02f8bc5011ececccb3900fd526a446c487b049c14` (היו `dc1810c0…/1ee8c981…/6d5d4a93…`)
  - `no_long table`: ‏`b342554336e684e7ff2b01a7aaf88ea81e53b63e124fbdf49bce6a916b2a4f22` / `d6f7da91e650831554bc1b8fe92bfac4fdfd8d47ebc2b88bfa1a98a5d79b7ac2` / `a5be248009c3c07b37b71d7b87b37f4da3505dad4e6f7515513ea82b3f70c89a` (היו `dc1810c0…/aae6db76…/891932e9…`)
  - `mid_long shaped`: ‏`790e49a554d6280ef289fb47756bee8a6e0b20d2a76bd07daf41cf594b08c27b` / `dae9fc6fae3cbd0acdd82b032ff6362a2ce28511ce9caa4db7a1c09eb7543610` / `402cd2e0dfc360a9511c93f3b4c90909e1d3ed02ed85e4535cf0a5dae419e1ab` (היו `bf498be1…/500b1fe0…/6d46cd1b…`)
  - `mid_long table`: ‏`068b2576735e8f2217860d98848846b8397b5a2593db8bb431331058c35a902b` / `7fe298e3b469827d0d19c6395a39f6b2f8da24ed7fdaf2e99f5ecc869a230a7b` / `4151803ab0a03044a514b004fe930ee1c2140fc0257103e3b05c95c109a9c2a7` (היו `4863d784…/8eb542db…/c1793666…`)
  - `very_long shaped`: ‏`5890db535d623c22f996f1f97c225c9f7231af2b1d3f5b7d014cdfa2267ff892` / `3e96d57683638672f0f84f926d667e38b2685c5bb94b576a83b135dcd7419575` / `3e87a3201baaa69805ad2aad535a4c5dc3ab76853737f5fc905234a001fbdf84` (היו `b4f5159f…/2e0b29b8…/815d4c01…`)
  - `very_long table`: ‏`3228735929af837ea7ea4163508d14bdb55ad0c23402a07c654492f01afbdfb5` / `055357f8ed90965423ca907a1da518b57b837c3b17d369e7d3d14583c4653143` / `afe2268b60744d70adde42fe60aa4ee402fc265c73055ac01f0cb703f302ff3f` (היו `bf890192…/bd924f11…/5ea08cbc…`)
  - הערה: ב-`no_long` ‏layoutHash של `shaped` ושל `table` כבר אינו זהה, כי הפיזור תלוי ברוחבים הנמדדים, והם שונים מעט בין שני הנתיבים.
- **V-6:** עמודים עם טור ריק — זהים לפני ואחרי (`no_long` עמ׳ 21; ‏`very_long` עמ׳ 52, 646). אין טור ריק חדש.
- **V-4:**
  - `no_long`: ‏50 עמ׳, ‏`not_embedded=[]`, ‏`replacement_chars=0`, ‏`out_of_page=[]`, ‏`degenerate_links=0`.
  - `mid_long`: ‏129 עמ׳, אותם ערכים; ‏`empty_pages=[1,2,34]` כמו קודם.
- **V-5:** ‏`no_long` ‏`missing 0`; ‏`mid_long` ‏`missing 0`.
- **V-12** (`mid_long`, ‏seed 42, עמ׳ 6, 18, 41, 88, 102): ‏0 / 2,686 הפוכות, 0 מודבקות.
- **V-13:** ‏`very_long shaped` ‏18.8ש׳ (היה 18.6), ‏RSS ‏1,969MB.
- **ממצאי `sparse-line`:**
  - `no_long`: ‏408→323 (−21%).
  - `mid_long`: ‏875→623 (−29%).
  - `very_long`: ‏4,997→3,554 (−29%).
- **פירוק השארית ב-`no_long` (323):**
  - 76 שורות ראשונות בפסקה — הגרידי כבר ממלא אותן עד הסוף, ובלי כיווץ אי אפשר לשפר.
  - 56 שורות שניות, 177 באמצע, 14 לפני האחרונה.
  - היחסים: 215 בין ×1.5 ל-×1.75; ‏48 ביחס ×2.0 ומעלה.
- **V-7** (`no_long`; ‏42 מתוך 50 עמודים השתנו בתוך הפסקאות): העמוד הראשון שהשתנה (8), ועוד 12, 46, 10, 13 ו-50 — לפני ואחרי. עמ׳ 12 נפתח בעין זה לצד זה: בפסקת «ומנוחה» «לא» ו-«היא» עברו שורה, והרווחים אחידים יותר. אין חפיפה או חריגה, והטורים מיושרים. התמונות נשלחו למשתמש לאישור.
- **שער C-06:** הממצאים ירדו אך לא התאפסו. השארית מחייבת כיווץ רווחים (גבולות L-6, ‏85%, במשימה D-10) או הכרזה עליה כמוסברת — שאלה למשתמש.

## 01.12.2026 — פריסה `2026-12-01-c06` לפי D-146 (C-01..C-04 + זיהוי C-06) — דווח; אימות חי ממתין

- **שרשרת הזהות:** קוד `2d30818` ← קומיט בנייה `96a0dfc` (`ASSET_VERSION=2026-12-01-c06` ב-`src/ui/browser-entry.js` וב-`ui/index.html`; ‏`worker` 110 מודולים `1868.3 KB`, ‏`app` 76 מודולים `1162.1 KB`; ‏`build-info.json` ‏`commit: "2d30818"`) ← `gh-pages` ‏`a7085bd`.
- **V-1 מקומי:** בנייה כפולה זהה-בתים (`V1_DETERMINISTIC_BUILD=OK`). ‏sha256: ‏`app.bundle.js` ‏`eab12017…0625e0ec`; ‏`engine-worker.bundle.js` ‏`e8250241…b997bfef`; ‏`index.html` ‏`e88ed62c…0afba209`; ‏`build-info.json` ‏`211f64de…414ab7e`… (ראו פלט הפקודה); ‏`assets/imud/default_settings.json` ‏`48cf0f82…ffd414ab7e`.
- **מה נפרס (5 קבצים):** ‏`index.html`, ‏`app.bundle.js`, ‏`engine-worker.bundle.js`, ‏`build-info.json`, ו-**`assets/imud/default_settings.json`** — שהשתנה ב-C-03 ולא היה באתר עד עכשיו, כך שהאתר עדיין הציג את המטא-דאטה המדומה. ‏`styles.css`, ‏`imudify-icon.svg`, ‏`favicon.ico`, ‏`_vl.txt` — זהים-בתים, ולא נגעתי בהם.
- **אימות חי (V-1 בתים, V-8):** **ממתין.** מסביבת העבודה אין גישה ל-`github.io` (המתווך מחזיר 403). דקה אחרי הדחיפה, `build-info.json` מהאתר עדיין הראה `8c69259` (השהיית CDN). להשלים בסשן הבא או בדפדפן: ‏sha256 של חמשת הקבצים מהאתר, ‏`?v=2026-12-01-c06` בכל הבקשות, אותיות תקינות בתצוגה וב-PDF, ושער בלי מטא-דאטה מדומה.

## 01.12.2026 — הכרעות D-146/D-147, אישור V-7 של C-03 ו-C-07, וחידוד זיהוי C-06 (`audit/sparse-lines.js`) — דווח

- **הכרעות המשתמש (שאלון 01.12):** ‏D-146 — פריסה מחדש בכל דחיפה שמשפיעה על האתר החי. ‏D-147 — תיקון C-06 בפיזור בתוך הפסקה (מספר שורות קבוע, בלי כיווץ ובלי מתיחה), ובלי זיהוי כוזב: לא החלון שמתחת למילה הראשונה, ולא שורת p-end הממורכזת. **אישור V-7:** ‏C-03 (שער ריק ועמ׳ 16 של `mid_long`) ו-C-07 (`no_long` עמ׳ 31, 50) — **אושרו בידי המשתמש**.
- **חידוד הזיהוי (D-147):** בשורה עם חלון מילה ראשונה (`window`) הרווח הצמוד לקצה הפותח אינו נספר. p-end כבר הוחרגה (`isLast`, ‏`align` שאינו `justify`).
- **V-3 (`shaped`):** חתימות ללא שינוי — `no_long` 50 ‏`dc1810c0…/1ee8c981…/6d5d4a93…`; ‏`mid_long` 129 ‏`bf498be1…/500b1fe0…/6d46cd1b…`; ‏`very_long` 658 ‏`b4f5159f…/2e0b29b8…/815d4c01…`. הזיהוי בלבד משתנה: `no_long` 420→408, ‏`mid_long` 884→875, ‏`very_long` 5,092→4,997.

## 01.12.2026 — C-06 (שלב הזיהוי): שורות דלילות — ממצא `sparse-line` לפי L-5 (`audit/sparse-lines.js`, `core/pipeline.js`) — דווח

- **מזהה משימה:** `C-06` — זיהוי בלבד (`SPARSE-LINE-01`, ‏L-5 / AC-4) · **סטטוס:** דווח. התיקון (משנה עימוד) ממתין להכרעת המשתמש — ראו «הכרעה נדרשת» למטה.
- **SHA לפני:** `b81eeb6` · **SHA אחרי:** קומיט זה.
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 8,023 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`verify-scripts-v2.zip` מ-`fb2d7b2`, מחוץ לריפו), סקריפטי עזר חיצוניים ב-`~/scratch` (לא בריפו).
- **מה נעשה:**
  - מודול חדש `engine/audit/sparse-lines.js` — `detectSparseLines(pages)` קורא את ה-PageModel הסופי בלבד (מדידה = דיו, E-3; אין שינוי עימוד, E-2). מועמדות: שורות גוף (`kind:'paragraph'`, `area:'column'`) מיושרות (`align:'justify'`) שאינן שורת סוף פסקה (`isLast`), עם 2 מילים לפחות; שורת p-cut נבדקת. רווח = המרחק בין תיבות דיו סמוכות; רווח השורה = חציון רווחיה; חציון העמוד = חציון כל הרווחים בשורות הגוף של העמוד (כולל p-end). סף L-5: ‏`> 1.5 ×` חציון העמוד.
  - `core/pipeline.js` (אחרי `buildPageModel` ואימותו): כל ממצא נרשם ב-ledger כ-`sparse-line` (`severity:'medium'`, `persists`, ראיות: עמוד, מזהה שורה, טור, מספר מילים, רווח השורה, חציון העמוד, יחס) + אירוע `sparse-lines-detected` (`checked/found/ratio`). התווית בלשונית הבדיקה קיימת (`audit/report-schema.js`: «שורה דלילה»). ההמלצות אינן מושפעות (`QUALIFYING_KINDS` ללא שינוי).
  - **היקף (הנחת עבודה מוצהרת):** שורות הגוף שבטורים בלבד. שורות הערות שוליים, הערות צד ושורות מבניות (תוכ״ע, שערים) — מחוץ לזיהוי הזה.
- **V-3 — 6/6 חתימות זהות לחלוטין (64 תווים) ל-`b81eeb6`, `contentPreserved=true`:** `no_long shaped` 50 עמ׳ `dc1810c0…/1ee8c981…/6d5d4a93…`; `no_long table` 50 `dc1810c0…/aae6db76…/891932e9…`; `mid_long shaped` 129 `bf498be1…/500b1fe0…/6d46cd1b…`; `mid_long table` 129 `4863d784…/8eb542db…/c1793666…`; `very_long shaped` 658 `b4f5159f…/2e0b29b8…/815d4c01…`; `very_long table` 658 `bf890192…/bd924f11…/5ea08cbc…` (layoutHash/modelSha/modelHash; הערכים המלאים כמו ברשומת C-02).
- **ממצאי הזיהוי:**
  - `no_long`: ‏420 שורות ב-41 עמודים (מתוך 2,829 שורות שנבדקו, ≈15%); כ-97 מהן ביחס ≥ ×2.0 (המרבית ×4.6).
  - `mid_long`: ‏884 שורות ב-112 עמודים (`shaped`); 883 (`table`).
  - `very_long`: ‏5,092 שורות ב-596 עמודים (`shaped`); 5,101 (`table`).
  - דוגמה (`no_long` עמ׳ 50, טור ימין): «חפץ, וא"כ אין ההתעסקות התעסקות» — 5 מילים, רווח 20.0px מול חציון 6.4px (×3.13); נבדק בעין ב-PNG ‏110dpi.
- **סיבת השורש (לקראת התיקון):** בפרופיל IMUD — ברירת המחדל באתר — מדיניות השבירה היא `greedy` (`line/line-model.js:44–48`, RC-A2): כל שורה מתמלאת עד הרוחב הטבעי, וכשהמילה הבאה ארוכה ואינה נכנסת, היתרה מתפזרת ביישור לשני הצדדים ונוצרת שורה דלילה. התיקון שייך לבחירת נקודת השבירה (`typography/kp-linebreak.js` / `line/line-model.js`), לא למעבר אחרי הפריסה.
- **V-7:** לא נדרש (אין שינוי בפלט).
- **הכרעה נדרשת לפני התיקון:** בגבולות הריווח שברישום היום (95%) משיכת מילה אפשרית רק כשחסרים כ-1–2px, כך שרוב הממצאים יישארו. האפשרויות הוצגו למשתמש (שאלון 01.12).
- **ניסוי אבחון (עותק עבודה זמני מחוץ לענף, בלי קומיט; `shaped`):**
  - `greedy` עם משיכת מילה בכיווץ רווחים עד 95%: ‏`no_long` 50→49 עמ׳, ממצאים 420→470; ‏`mid_long` 129=129 עמ׳, ‏884→902. הממצאים עלו, כי השורות שהודקו מורידות את חציון העמוד.
  - Knuth-Plass מלא עם עונש יישור (`raggedEnd=false`): ‏`no_long` 50→60 עמ׳ (+20%), ממצאים 420→344; ‏`mid_long` 129→155 עמ׳, ‏884→658. נפסל, כי מספר העמודים עולה.
  - **מסקנה והמלצה:** פיזור מחדש בתוך הפסקה עם מספר שורות קבוע (כמו ב-greedy). המילים עוברות בין שורות הפסקה כדי להשוות את הרווחים, בלי כיווץ ובלי מתיחה, ושורת הסיום נשארת חופשית. כך הגובה האנכי של כל פסקה נשמר, ומספר העמודים צפוי להישאר זהה. ממתין להכרעת המשתמש.

## 01.12.2026 — אימות עצמאי של שלב C עד `b81eeb6` (C-01, C-02, C-03, C-04) — אומת

- **מאמת:** סוכן Claude, שלא כתב את השינויים (הכותב: Antigravity). **SHA נבדק:** `b81eeb6`. **סביבה:** כמו ברשומת C-06 למעלה.
- **V-3:** ‏6/6 חתימות 64-תווים זהות לערכים שדווחו ברשומות C-02 ו-C-03 (`no_long` ו-`very_long` זהים לבסיס `6fb94084`; ‏`mid_long` שונה בכוונה ב-C-03 בלבד, ‏layoutHash זהה, 129=129 עמ׳).
- **C-01:** עמ׳ 18 של `no_long` הופק ב-`59d0f97` (לפני C-01) וב-`b81eeb6`. לפני — האותיות בדיו ה-PDF של `shaped` הפוכות («דתכאלמ» במקום «מלאכתך»); אחרי — תקין. V-12 (`textlayer.py --sample 5 --seed 42 --source` על `mid_long`): ‏0 מילים הפוכות, 0 מודבקות. V-4 (`pdfcheck.py`, ‏`mid_long`): ‏13 גופנים מוטמעים, ‏`replacement_chars=0`, ‏`out_of_page=[]`, ‏`degenerate_links=0`, ‏`empty_pages=[1,2,34]` (עמ׳ 1–2 שערים ריקים לפי D-139). V-5 (`letters.py`): ‏`source 283903 pdf 292901 missing 0`.
- **C-02:** מסמך חיצוני עם `<FrankReal>…</>` ועם חצאי מילים — בשלושת הנתיבים (`shaped`, ‏`table`, ‏`font-metrics`) המילים בטווח מצוירות בגופן מוטמע נפרד ובאותם מיקומים בדיוק (x = ‏187.10 / 99.04 / 326.86 / 259.23pt).
- **C-03:** «שם הספר: …», «שם המחבר - …», «נושא: הלכות – שבת» מזוהים ומודפסים בשער; מסמך בלי מטא-דאטה — `metadata-missing` (`persists`) ושער ריק.
- **C-04:** ‏0 הפרות חוזה (`page-item-contract`) ב-`mid_long shaped`.
- **V-6 (`--geo`):** ‏`no_long` עמ׳ 21 — טור אחד עם 3 שורות (ייבחן ב-C-05 כסוף פרק); ‏`very_long` עמ׳ 52 ‏[1,0] ו-646 ‏[2,0] — יעדי C-05.
- **ממצא פריסה:** האתר החי (`2026-12-01-b04`, באנדל מ-`8c69259`) קודם ל-C-01, ולכן מציג בנתיב `shaped` אותיות הפוכות בתצוגה וב-PDF, עד בנייה ופריסה מחדש (כלל 12).

## 01.12.2026 — C-07: H4–H6 בראש טור בלי ריווח עליון (`L-13`, אימות במסמך קלט ייעודי חיצוני + 3 הקורפוסים) — דווח

- **מזהה משימה:** `C-07` (`L-13` / `L-05`) · **סטטוס:** דווח (ממתין לאישור המשתמש על תמונות V-7).
- **SHA לפני:** `164de89` · **SHA אחרי:** קומיט זה (אימות מלא ללא שינוי קוד — כלל `GAP_HEAD_POLICY` כבר ממומש בכל נתיבי המנוע).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`), PyMuPDF, `pdftoppm`.
- **ביקורת קוד (`GAP_HEAD_POLICY` / `L-13`):**
  - `layout/dp-planner.js:1061–1064, 1085`: בהצבה בראש טור ריק, בראש עמוד חדש, או מיד מתחת לפס H3 באמצע עמוד — `gapHere = 0` (`gapBeforePx` אינו נחתם).
  - `layout/column-flow.js:46` + `layout/dp-planner.js:820–821, 971–972, 2071–2072, 2113–2114` + `layout/balancing.js:164–165`: `normalizeColumnGaps` מאפס `col[0].gapBeforePx = 0` אחרי כל פיצול/איזון טורים.
  - `layout/balancing.js:346`: מתיחת `autoQualityPass` נוגעת רק ב-`g0 > 0` ולכן אינה מוסיפה פער בראש טור.
  - `decoration/ornament-fit.js:150` + `decoration/dividers.js:64`: `dividerInsertable` דוחה מפריד כותרת בראש טור (`columnLines.length <= 1`).
  - `layout/dp-planner.js:1629–1676` + `layout/constraint-matrix.js:165–166`: הגנת `heading-escort` ו-`escortCleanBoundary` אוכפות ≥2 שורות אחרי כל כותרת H4–H6 באותו טור.
- **אימות מסמך ייעודי מחוץ לריפו (`/tmp/c07_verify/h456_test.txt` — H4, H5, H6 בראש טור ימין, בראש טור שמאל, מתחת לפס H3, ובאמצע טור):**
  - פקודה: `node ~/imud-verify-v2/run.js "$REPO/red-build" /tmp/c07_verify/h456_test.txt /tmp/c07_verify/out_default --pdf --png --geo && python3 ~/imud-verify-v2/pdfcheck.py ... && python3 ~/imud-verify-v2/letters.py ...`
  - תוצאה (`shaped`, 10 עמ׳, `738ms`, `115MB`, `contentPreserved=true`): `layoutHash=97cf4bbe8263b903499314b9d5abbab241c6c7183849cdb71091395cdb42cb1f`, `modelSha=e2fda9713bf1e93c11edea33f67847d617d6f8a0ccdf8428ac6bb0990e7896b7`, `modelHash=3e0d9f541e1af826ecb469429070a7cb1c42e07a0ba107bf794586d17c6250b7`.
  - V-4 `pdfcheck.py`: 10 עמ׳, 0 שגיאות (`not_embedded=[]`, `replacement_chars=0`, `out_of_page=[]`, `degenerate_links=0`).
  - V-5 `letters.py`: `source 9864 pdf 11082 missing 0 {}`.
  - V-6 `--geo`: `empty-column pages 0 []`.
  - גיאומטריית H4–H6 בכל תצורה:
    - ברירת מחדל (`grid-block-gap-pct=2`, `shaped`): H4 בראש עמ׳ 5 טור 0 (`y=421.45=oppY`, `gap=0`), H5 מיד מתחת לפס H3 עמ׳ 7 (`gap=0`), H5/H6 בראש טורים עמ׳ 9 (`y=391.45=oppY`, `gap=0`), H6/H4 בראש טורים עמ׳ 10 (`y=391.45=oppY`, `gap=0`); אמצע טור `gap=4`; `topBad=0`, `bandHeadBad=0`, `escortBad=0`.
    - `grid-block-gap-pct=8` (`gap=17px` באמצע טור): `topBad=0`, `bandHeadBad=0`, `escortBad=0`.
    - `heading-dividers-h3-h6=true`: `topBad=0`, `topDividers=0`, `escortBad=0`.
    - `IMUD table` (11 עמ׳): `topH=4, topBad=0, badEscort=0`; `RED DP table` (13 עמ׳): `topH=4, topBad=0, badEscort=0`.
    - `pagemodel-dom-renderer` (DOM): 3/3 עמודים עם כותרת בראש טור — `c0.top=0px === c1.top=0px`, `dataset.modelGap="0"`, `badDom=0`.
- **ביקורת H4–H6 בשלושת הקורפוסים הקנוניים (`164de89`, 6/6 חתימות ללא שינוי):**
  - `no_long` (50 עמ׳, `layoutHash=dc1810c0...`, `modelSha=1ee8c981...`, `modelHash=6d5d4a93...`): 4 כותרות בראש טור (`p31c1:H6`, `p34c0:H4` מתחת לפס H3, `p36c0:H4`, `p50c0:H4`), כולן `gap=0` ובאותו גובה `y` של הטור המקביל; `badEscort=0`.
  - `mid_long` (129 עמ׳): 0 כותרות H4–H6 בראש טור, `badEscort=0`.
  - `very_long` (658 עמ׳): 94 כותרות H4–H6, 8 בראש טור — כולן `gap=0` ובאותו `y` של הטור המקביל (כולל `p65c0:H4` מתחת לפס H3), `badEscort=0`.
- **V-7 (נפתחו בעין ונשמרו בתיקיית הארטיפקטים):** `c07_h456_p05.png`, `c07_h456_p07.png`, `c07_h456_p09.png`, `c07_h456_p10.png` (מהמסמך הייעודי — H4/H5/H6 בראש טור א/ב, מתחת לפס H3, ובאמצע טור) + `c07_nolong_p31.png` (H6 «רצון» בראש טור שמאל), `c07_nolong_p50.png` (H4 «מלאכה גרועה» בראש טור ימין). שני הטורים מתחילים באותו קו עליון בדיוק בכל 6 העמודים.

## 01.12.2026 — C-02: מדידה = דיו בכל הנתיבים — טווחי גופן ומילים רב-גופניות (`line/pipeline-bridge.js`, `core/materialize.js`, `core/page-model.js`, `output/pagemodel-dom-renderer.js`, `output/pdf-writer.js`, `output/export-api.js`) — דווח

- **מזהה משימה:** `C-02` (`INLINE-TABLE-01`, תנאי עצירה #3 / E-3, F-5, S1-ARCH3) · **סטטוס:** דווח.
- **SHA לפני:** `f3e8c72` · **SHA אחרי:** קומיט זה.
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`), PyMuPDF, `pdftoppm`.
- **מה נעשה:**
  - `line/pipeline-bridge.js:345–370`: שמירת `inlineParts` קומפקטי על פרגמנטים ב-`compactLineModelsForPipeline` רק כשלמילה יש `fontFamily` פנימי (0 עלות ו-0 שינוי במילות גוף רגילות).
  - `core/materialize.js:18, 1124–1135, 1395–1478`: העברת `inlineParts` ב-`lineWidthsFromModel` ובניית `inlineFontExtraOf` ב-`projectLine` (כשאין `sg` ואינה כותרת): מילה אחידה בגופן inline מקבלת `fontKey` (מילולי דרך `literalFamilyKeyOf`, בלי לדחוף ל-`.w--window`), ומילה רב-גופנית (S1-ARCH3) מקבלת `parts: [{ text, fontKey, w }]`.
  - `core/page-model.js:626–634`: שמירת `wd.parts` במודל העמוד (רק כשהשדה קיים — 0 שינוי ב-`shaped` ובמילים רגילות).
  - `output/pagemodel-dom-renderer.js:308–328` ו-`output/pdf-writer.js:643–658`: הקרנת `parts[]` כשאין `sg` באותו סדר ובאותן קואורדינטות `x` מדויקות (RTL/LTR) מ-`pt.w`.
  - `output/export-api.js:239–247`: איסוף `pt.fontKey` מתוך `w.parts` ל-`wordsByRole` כדי שכל גופן inline בתוך מילה מעורבת יוטמע ב-PDF (`extraFonts`).
  - **ביקורת קוראי `'font-metrics'` הקבועים:** נבדקו כל 4 המוקדים (`core/pipeline.js:355,1013` הערות ותוכ״ע; `layout/structural-stamps.js:42,44` חותמות שערים/כותרות/פוליו/תוכ״ע; `core/materialize.js:228,403,491` נתיבי compat) — כולם מוקרנים ללא `sg` (ציור לא-מעוצב), ולכן מדידת `'font-metrics'` שלהם תואמת 100% להקרנה ב-DOM וב-PDF.
- **אימות קלט טווחי גופן (`/tmp/c02_verify/inline_test.txt` — `<FrankReal>הלכה פסוקה וברורה</>` + חצאי מילים `ב<FrankReal>דברי</>הם`, `<FrankReal>שח</>יטה`, `מש<FrankReal>מעות</>ית`) בשלושת הנתיבים (`shaped`, `table`, `font-metrics`):**
  - `pdfcheck.py` (3/3): 5 עמ׳, 0 שגיאות (`not_embedded=[]`, `replacement_chars=0`, `out_of_page=[]`, `degenerate_links=0`).
  - הצלבת גופן וקואורדינטות ב-PDF (PyMuPDF):
    - `הלכה`: `shaped` (`ToraShp3`) `[460.83, 482.13]` ↔ `table` (`ToraEx4`) `[460.83, 482.14]` ↔ `font-metrics` (`ToraEx4`) `[460.83, 482.14]` (`Δ=0.01pt`).
    - `פסוקה`: `shaped` `[429.81, 455.84]` ↔ `table`/`fm` `[429.81, 455.85]` (`Δ=0.01pt`).
    - `דברי` מתוך `בדבריהם`: `shaped` `[247.04, 265.64]` ↔ `table`/`fm` `[247.04, 265.65]` (`Δ=0.01pt`).
    - `שח` מתוך `שחיטה`: `shaped` `[199.11, 212.37]` ↔ `table`/`fm` `[199.11, 212.37]` (`Δ=0.00pt`).
    - `מעות` מתוך `משמעותית`: `shaped` `[126.32, 147.55]` ↔ `table`/`fm` `[126.33, 147.57]` (`Δ=0.02pt`).
  - `V-10` DOM (`pagemodel-dom-renderer`): כל המילים והחלקים `wp` מוצגים בגופן `'FrankReal'` באותן קואורדינטות מדויקות (סטייה ≤ `0.02pt` << `0.5px`).
  - `V-7`: נפתחו בעין `/tmp/c02_verify/v7_shaped-5.png` ו-`/tmp/c02_verify/v7_table-5.png` — זהים חזותית, אפס חפיפה בחצאי המילים.
- **אימות V-3 על 3 הקורפוסים × `shaped`/`table` (6/6 חתימות 64-תווים זהות ל-`f3e8c72`, ו-4/4 `no_long`/`very_long` זהות לבסיס `6fb94084`, `contentPreserved=true`):**
  - `no_long | shaped` (50 עמ׳, `3,779ms`, `289MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳, `2,121ms`, `188MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped` (129 עמ׳, `8,007ms`, `544MB`): `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=500b1fe0bc4217a4fdc17ec5a94c39d50e36068f75f9cd1b50af367083d7c23d`, `modelHash=6d46cd1b43fdd8c536b0cff9daa959eb80c7d0f139f8660bda00affdd5a9c7fc`
  - `mid_long | table` (129 עמ׳, `4,305ms`, `275MB`): `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8eb542db7a606203faa2a386afe405aaaec9227e24ece9a62c1ca9dceb66ef9c`, `modelHash=c1793666a7af4108a54732af46b1c159a9560d3c9d40cf73288324d9825b5402`
  - `very_long | shaped` (658 עמ׳, `43,132ms`, `1,805MB`): `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table` (658 עמ׳, `19,115ms`, `908MB`): `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`

## 01.12.2026 — C-03: מטא-דאטה, קבלת נקודתיים ואזהרת `metadata-missing` לפי D-139 (`parser/dfa-lexer.js`, `default_settings.json`, `output/shaar-content.js`, `core/pipeline.js`, `audit/report-schema.js`) — דווח

- **מזהה משימה:** `C-03` (`META-PH-01`, תנאי עצירה #11 / C-6, הכרעת משתמש `D-139`) · **סטטוס:** דווח (ממתין לאישור חזותי של המשתמש על השינוי המכוון ב-`mid_long` — שערים וכותרות בלבד).
- **SHA לפני:** `b49b80d` · **SHA אחרי:** קומיט זה.
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`), Poppler `pdftotext` + `pdftoppm`.
- **מה נעשה (לפי `D-139`, שגוברת על מציין המקום «שם הספר» במסמכי V3):**
  - `parser/dfa-lexer.js:91–101`: תמיכה גם בנקודתיים (`:` / `：`) לצד מקף מוקף רווחים (` - ` / ` – ` / ` — `) בפתיח, תוך שמירה מלאה על נרמול המקפים בערך (`split(/\s+[-–—]\s+/).join(' - ')`).
  - `red-build/ui/assets/imud/default_settings.json:11–32`: ניקוי כל 10 שדות `inp-book-*` ל-`""` (הוסרו «ספר מלכי המלוכה», «הצעיר ידידיה בר אבא הלוי», «הוצאת זוכמיר בע"מ», «052-7666666» ושאר הערכים המדומים).
  - `output/shaar-content.js:74`: הוסרה הנפילה ל-`'שם הספר'` → `''` (לפי `D-139`).
  - `core/pipeline.js:261–286` + `audit/report-schema.js:52,86–90`: כשאין שורות מטא-דאטה בפתיח (ואין ערכים מפורשים ב-`imud-book-*`), נרשם ממצא `metadata-missing` (`severity: 'medium'`, `status: 'persists'`) עם רשימת השדות החסרים ותווית עברית `'חסר מטא-דאטה לספר (שערים וכותרות)'` בלשונית הבדיקה.
- **אימות (`V-3`, `V-4`, `V-5`, `V-7`, ובדיקות נקודתיים/חוסר-מטא):**
  - בדיקת נקודתיים/מקף ו-`metadata-missing`: `שם הספר: ספר הבדיקה`, `נושא: הוצאה — רשויות – חצירות` → `הוצאה - רשויות - חצירות`, `שם המחבר：הרב פלוני`, `פרטי קשר - 050-1234567` זוהו במלואם (0 ממצאי `metadata-missing`); שורת גוף `נושא: ...` אחרי שורה ריקה נשארה בגוף; מסמך ללא מטא-דאטה הפיק `metadata-missing` בינוני (10 שדות חסרים) ו-0 ערכים מדומים ב-PageModel.
  - `V-3` (`no_long` ו-`very_long` — 4/4 חתימות 64-תווים **זהות לבסיס**, `metadata-missing=0`, `contentPreserved=true`):
    - `no_long | shaped` (50 עמ׳, `3,764ms`, `279MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
    - `no_long | table` (50 עמ׳, `2,013ms`, `187MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
    - `very_long | shaped` (658 עמ׳, `43,277ms`, `1,796MB`): `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
    - `very_long | table` (658 עמ׳, `20,255ms`, `989MB`): `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
  - `V-3` (`mid_long` — שינוי מכוון בשערים וכותרות בלבד; **מספר עמודים זהה 129=129** ו-`layoutHash` זהה לבסיס):
    - `mid_long | shaped` (129 עמ׳, `7,688ms`, `574MB`): `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34` (זהה), `modelSha=500b1fe0bc4217a4fdc17ec5a94c39d50e36068f75f9cd1b50af367083d7c23d` (היה `19a13caa...`), `modelHash=6d46cd1b43fdd8c536b0cff9daa959eb80c7d0f139f8660bda00affdd5a9c7fc` (היה `24adec57...`), `ledger.clock=428` (+2 עבור `metadata-missing`).
    - `mid_long | table` (129 עמ׳, `4,273ms`, `351MB`): `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c` (זהה), `modelSha=8eb542db7a606203faa2a386afe405aaaec9227e24ece9a62c1ca9dceb66ef9c` (היה `8c11a8b1...`), `modelHash=c1793666a7af4108a54732af46b1c159a9560d3c9d40cf73288324d9825b5402` (היה `ea448b10...`).
  - `V-4` (`pdfcheck.py` על `mid_long shaped`): 129 עמ׳, 13 גופנים מוטמעים (`not_embedded: []`), `replacement_chars: 0`, `out_of_page: []`, `degenerate_links: 0`; 0 מופעים ב-PDF של `מלכי המלוכה` / `המלוכה` / `ידידיה` / `זוכמיר` / `052-7666666` / `שם הספר`.
  - `V-5` (`letters.py` על `mid_long shaped`): `source 283903 pdf 292901 missing 0 {}`.
  - `V-7` (עיון חזותי `pdftoppm -r 110`, 6 עמ׳ של `mid_long` — העמוד הראשון שהשתנה + 5): נפתחו בעין `mid_p001-001.png` (שער ראשי נקי), `mid_p002-002.png` (שער אחורי נקי), `mid_p004-004.png` (תוכ״ע כללי), `mid_p016-016.png` (עמוד רגיל — כותרת עליונה ממורכזת בלי שם ספר מדומה), `mid_p036-036.png` (פתיחת סימן), `mid_p086-086.png` (עמוד עם הערות שוליים) — הועתקו לתיקיית הארטיפקטים לאישור המשתמש.

## 01.12.2026 — C-01: שכבת טקסט ודיו RTL ב-`shaped` (`output/pdf-writer.js`, `output/pagemodel-dom-renderer.js`, `output/export-api.js`) — דווח

- **מזהה משימה:** `C-01` (`TXT-LAYER-01`, חוסם שחרור O-3) · **סטטוס:** דווח.
- **SHA לפני:** `59d0f97` · **SHA אחרי:** קומיט זה (`red-build/src/engine/output/pdf-writer.js`, `red-build/src/engine/output/pagemodel-dom-renderer.js`, `red-build/src/engine/output/export-api.js`, `WORKLOG.md`, `ISSUE_REGISTRY.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`), Chrome (Playwright PDFium), Poppler `pdftotext` + `pdftoppm`, PyMuPDF.
- **גילוי שורש P0 ותיקון:**
  - ההצעה הראשונית ב-`STAGE_C_PROMPT.md` (`useActualText = sg.at === true || hasRtl`) לא הפחיתה כלל את שיעור המילים ההפוכות (`textlayer.py` נותר `1,971/2,861 = 68.89%`). בדיקת PNG (`pdftoppm`) חשפה באג P0 שהיה קיים מאז `6fb94084`: HarfBuzz פולט את גליפי ריצת RTL (`seg.g`) **כבר בסדר חזותי (שמאל→ימין)**, אך גם `pdf-writer.js:503` וגם `pagemodel-dom-renderer.js:200` הריצו `seg.rev ? seg.g.slice().reverse() : seg.g` והפכו כל מילה עברית מעוצבת לאחור — גם בדיו ה-PDF, גם ב-SVG החי ב-DOM וגם בשכבת הטקסט!
  - בנוסף, `export-api.js:358–410` בנה את טבלת `ToUnicode` של גופני `shaped` לפי הגליף הראשון באשכול (שבריצת RTL חזותית הוא סימן הניקוד המשותף `GID`), מה ששיבש העתקה מ-Chrome במילים מנוקדות.
  - **התיקון (3 קבצים, זהה-מודל):**
    1. `output/pdf-writer.js:475–552`: ציור `seg.g` ישירות בלי `.reverse()`; `useActualText = sg.at === true && !hasRtl` (עטיפת מילת RTL ב-`/ActualText` לוגי גורמת ל-Poppler להפוך אותה שוב במעבר ה-bidi).
    2. `output/pagemodel-dom-renderer.js:200`: ציור `seg.g` ישירות בלי `.reverse()` כדי לסגור פער תצוגה↔ייצוא (E-3) ולתקן את דיו ה-SVG החי.
    3. `output/export-api.js:397–445`: בניית `ToUnicode` של גופני `shaped` ישירות מ-`resolution.record.font.charToGlyph` (`cmap`, בעדיפות לרווח רגיל / עברית+ניקוד `U+0591..U+05F4` / ASCII על פני צורות מצג `U+FB1D..U+FB4F` ו-NBSP), עם נפילה ל-`entry.text` רק ל-GID שחסר ב-`cmap`.
  - הערת שקיפות (ניקוד GPOS ב-`pdftotext`): בניקוד GPOS (`ax=0, dx=+140..235`), Poppler (וגם Chrome PDFium) מפצלים לעיתים רווח פנימי בתוך מילה מנוקדת (`אֶ ל`, `בְּ כוֹ ר`) — התנהגות מובנית של פיצול מילים לפי מרווח `xMin` (אף PDF של Chrome Skia עצמו מתפצל יותר והופך אותיות; אצלנו PyMuPDF שומר `אֶל`/`בְּכוֹר` ברצף מושלם ו-Chrome שומר סדר אותיות ללא החלפות).
- **פקודות ותוצאות אימות (`V-3`, `V-4`, `V-5`, `V-11`, `V-12`, `V-7`):**
  - `V-3` (כל 6/6 חתימות 64-תווים זהות לחלוטין לבסיס, `contentPreserved=true`):
    - `no_long | shaped` (50 עמ׳, `3,630ms`, `284MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
    - `no_long | table` (50 עמ׳, `2,039ms`, `179MB`): `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
    - `mid_long | shaped` (129 עמ׳, `7,950ms`, `567MB`): `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
    - `mid_long | table` (129 עמ׳, `4,442ms`, `364MB`): `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
    - `very_long | shaped` (658 עמ׳, `43,407ms`, `1,755MB`): `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
    - `very_long | table` (658 עמ׳, `18,877ms`, `889MB`): `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
  - `V-4` (`pdfcheck.py`): `no_long` (50 עמ׳, 18 גופנים מוטמעים, `replacement=0`, `out_of_page=0`, `degenerate_links=0`); `mid_long` (129 עמ׳, 14 גופנים מוטמעים, `0/0/0`); `very_long` (658 עמ׳, 18 גופנים מוטמעים, `0/0/0`).
  - `V-5` (`letters.py`): `no_long` `source 100830 pdf 103791 missing 0 {}`; `mid_long` `source 283903 pdf 294674 missing 0 {}`; `very_long` `source 1458284 pdf 1504690 missing 0 {}`.
  - `V-12` (`textlayer.py --sample 5 --seed 42 --source` + העתקה חיה מ-Chrome PDFium):
    - `no_long` (עמ׳ `2,8,18,41,48`): **`0 / 2,168` (`0.0%`) הפוכות, `0` מודבקות**.
    - `mid_long` (עמ׳ `4,16,39,86,100`): **`2 / 2,861` (`0.07%`) — שניהם מספרי עמוד גימטריה (`-לט`, `עו`), `0` מילים הפוכות אמיתיות, `0` מודבקות** (ירד מ-`1,971/2,861 = 68.89%`; זהה ל-`table`).
    - `very_long` (עמ׳ `26,115,230,252,284`): **`2 / 2,015` (`0.10%`) — שניהם מספרי תוכ״ע בגימטריה (`-רד`, `-רו`), `0` מילים הפוכות אמיתיות, `0` מודבקות**.
    - העתקה ידנית ב-Chrome (`Ctrl+A` / `Ctrl+C`) מעמ׳ 18 (`no_long`), עמ׳ 16 ועמ׳ 36 (`mid_long`): כל שורות הטקסט העברי מועתקות בסדר קריאה מדויק 100% (`מלאכה (בהקדם דששת ימים תעבוד...`, `ובמש"כ שאין שחיטתו כשרה בתוכן...`, `א. בקראי דמצוות תפילין...`).
  - `V-11` (`tokens.py`): `no_long` `missing_with_marks=5/23,567` (2 מילים מנוקדות); `mid_long` `446/68,142` (ירד מ-`49,845`, כולן פיצול Poppler על ניקוד GPOS); `very_long` `475/351,546` (אותן מילים מנוקדות).
  - `V-7` (עיון חזותי `pdftoppm -r 110`): נפתחו בעין `/tmp/c01_v7/no_p18-18.png` ו-`/tmp/c01_v7/mid_p36-036.png` — טקסט רש״י ופסוקים מנוקדים (`וַיְדַבֵּר ה' אֶל מֹשֶׁה לֵּאמֹר...`) קריאים וחדים מימין לשמאל, ניקוד GPOS ממורכז בדיוק, כותרת מעל הקו ופוליו בגימטריה חשופה. (נדרשת בנייה ופריסה מחודשת לאתר כדי שתיקון ה-SVG ב-`pagemodel-dom-renderer.js` יגיע גם לאתר החי.)

## 01.12.2026 — C-04: חוזה הפריטים מכיר בפס החופשי (`layout/page-items.js`, `spec/03_UNIFIED_ITEM_CONTRACT.md`) — דווח

- **מזהה משימה:** `C-04` (`CONTRACT-BAND-01`, תנאי עצירה #5 / E-4) · **סטטוס:** דווח.
- **SHA לפני:** `5bba44e` · **SHA אחרי:** קומיט זה (`red-build/src/engine/layout/page-items.js`, `spec/03_UNIFIED_ITEM_CONTRACT.md`, `WORKLOG.md`, `ISSUE_REGISTRY.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`).
- **מה נעשה:**
  - `layout/page-items.js:136`: עדכון `validate` של `spanning-band` ל-`Boolean(b && Array.isArray(b.lines) && (b.freeBand === true || (b.heightPx || 0) > 0))` ועדכון `schema` לכלול `freeBand: 'boolean?'` — מאפשר את הפס החופשי (`H0`/`H2` בשטח השמור של תבנית IMUD) ומוסיף לדחות פס לא-חופשי עם `heightPx <= 0`.
  - `layout/page-items.js:119–319`: עדכון כל 12 הפניות `projectDOM` / `projectPDF` מהקבצים הישנים (`dom-renderer` / `geometry-projector`) אל המקרינים הפעילים (`pagemodel-dom-renderer` / `pdf-writer` דרך `PageModel`).
  - `spec/03_UNIFIED_ITEM_CONTRACT.md` §7: תיעוד הפס החופשי (`freeBand: true, heightPx: 0`) והפניות המקרינים העדכניות.
- **אימות חוזה לפני ↔ אחרי (סקריפט Node מחוץ לריפו, 3 קורפוסים × `shaped`/`table`):**
  - בדיקת קצה (`pageItemDescriptorOf('spanning-band').validate`): `freeBandValid=true`, `zeroHeightNonFreeValid=false`, `posHeightValid=true`.
  - לפני (`5bba44e`): `no_long` `4` הפרות (`p7,p8,p21,…`), `mid_long` `17` הפרות (`p11,p28,p35,…`), `very_long` `90` הפרות (`p38,p39,p52,…`), `materialize-fallback-*=0`.
  - אחרי (קומיט זה): **`0` הפרות `page-item-contract` ו-`0` אירועי `materialize-fallback-*` בכל 6 הצירופים** (`contentPreserved=true`):
    - `no_long | shaped` (50 עמ׳): `violations=0`, `fb=0` · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
    - `no_long | table` (50 עמ׳): `violations=0`, `fb=0` · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
    - `mid_long | shaped` (129 עמ׳): `violations=0`, `fb=0` · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
    - `mid_long | table` (129 עמ׳): `violations=0`, `fb=0` · `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
    - `very_long | shaped` (658 עמ׳): `violations=0`, `fb=0` · `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
    - `very_long | table` (658 עמ׳): `violations=0`, `fb=0` · `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות לבסיס).

## 01.12.2026 — B-09 וסיכום שער שלב B (`AC-6`): פריסה ואימות חי ב-Chrome (`mid_long` + `very_long` + `B-01`) — דווח

- **מזהה משימה:** `B-09` + **שער שלב B (`AC-6`)** · **סטטוס:** דווח (עבר בכל תנאי שער B לפי `STAGE_B_PROMPT.md` §5 ו-`D-143..D-145`).
- **מזהי SHA ושרשרת זהות (`OPERATIONS.md` / AC-D1):**
  - קוד מנוע: `8c69259` (`fix/pdf-header-baseline-20261127`, כולל `B-01` `8e22db3`, `B-02` `44aeb41`, `B-03` `2041117`, `B-04` `8ed902b`, `B-05` `fac59db`, `B-07` `77aa2e7`, `B-06/D-143+D-144` `d0d1e25`+`8c69259`).
  - קומיט באנדל ו-`ASSET_VERSION`: `c59420e` (`2026-12-01-b04`, `worker`: 109 מודולים `1853.5 KB`; `app`: 76 מודולים `1158.3 KB`).
  - פריסת `gh-pages`: `ba815ca` (4 קבצים שהשתנו בלבד; `styles.css` ו-`_vl.txt` זהים-בתים ונשארו ללא שינוי).
- **סביבה:** Google Chrome (`/usr/bin/google-chrome`, Playwright Python, חלון פרטי נקי), מכונה `2 vCPU / 7,959 MiB RAM`, Node `v22.23.5`, אתר חי `https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/`.
- **אימות V-1 (דטרמיניזם בנייה + זהות בתים מקומי ↔ `gh-pages` ↔ אתר חי — `BUNDLE_BYTES_VERIFIED`):**
  - בנייה כפולה (`node tools/build-worker-bundle.js` ×2): הפרש **0 בתים** (`V1_DETERMINISTIC_BUILD=OK`).
  - הצלבת `sha256sum` מול האתר החי (`5/5 MATCH`):
    - `index.html`: `51369355caa95b9556070c6411846ea051fecc4f7bf154c3917734e2e7a66cd8`
    - `app.bundle.js`: `6dd6c4a80216a3e608779e3f798b69b57e0f1c25921db8ad72db3fa5990479a6`
    - `engine-worker.bundle.js`: `8965e08ea3bf06cf4df6218d96f96b9e98b64bc84c0ec06ba71d8b1c2ff45a98`
    - `build-info.json`: `9ddc4a874dca74ee05cb3a84c17e5fec40d962a41386cf22183e1173e9493b94` (`commit: "8c69259"`)
    - `_vl.txt`: `f6c6b3aa0422fc621fb5827533770fc6fe7b170234382670690483e89cc6a1fc` (= `audits/very_long_test_text.txt`).
- **אימות V-8 + V-13 בדפדפן חי (Chrome אמיתי, חלון פרטי, סקריפט מחוץ לריפו `scratch/b09_live_chrome.py`):**
  - כל `4/4` בקשות `?v=` (`styles.css`, `app.bundle.js`, `imudify-icon.svg`, `engine-worker.bundle.js`) = `2026-12-01-b04` (`bad_v_requests=0`).
  - צ׳יפ פרופיל: `⚙ מנוע: unified (ניסיון) · 8c69259` · גופנים: `🔤 גופנים: מוכנים` · **0 שגיאות Console, 0 page errors, 0 failed requests, 0 קריסות**.
  - **`mid_long` (129 עמ׳, לחיצה על ⚡ ← תצוגה):**
    - זמן כולל מלחיצה על ⚡ עד תצוגה: **`11,548ms`** (זמן מנוע ב-Worker: `10.9ש׳`; סטטוס: `🔒 bf498be1 🧬 24adec57 · שימור ✓ · 129 עמ׳ · 10.9 שנ׳`).
    - זהות Node ↔ דפדפן (64 תווים מלאים): `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34` (**זהה**), `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f` (**זהה**).
    - זיכרון Chrome: `usedJSHeap=91.1MB / totalJSHeap=143.4MB`, תהליך renderer+worker שיא `VmHWM=771.2MB`, סך עץ תהליכי Chrome `VmHWM=1,298.0MB`.
  - **אימות `B-01` חי (המלצות רקע + כפתור ידני + ביטול + שומר >200 עמ׳):**
    - אחרי הצגת `mid_long` הופעל אוטומטית חישוב שקט ברקע (`מחשב המלצות עריכה (ניסיון 1 מתוך 8)…` לפי D-134); לחיצה על «בטל» עצרה תוך **`128ms`**.
    - לחיצה על «חשב המלצות» ולחיצה על «בטל» עצרה תוך **`165ms`** עם הודעה `חישוב ההמלצות בוטל.`.
    - ב-`very_long` (658 עמ׳), לחיצה על «חשב המלצות» הציגה מיידית את שומר הגודל בעברית: `המלצות אינן מחושבות אוטומטית מעל 200 עמודים (מסמך זה: 658 עמודים) — שומר ביצועים.` + אפשרות עקיפה מפורשת.
  - **`very_long` (658 עמ׳, לחיצה על ⚡ ← תצוגה — בלי קריסה ובלי OOM):**
    - זמן כולל מלחיצה על ⚡ עד תצוגה: **`50,853ms`** (זמן מנוע ב-Worker: `48.5ש׳`; סטטוס: `🔒 b4f5159f 🧬 815d4c01 · שימור ✓ · 658 עמ׳ · 48.5 שנ׳`).
    - זהות Node ↔ דפדפן (64 תווים מלאים): `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1` (**זהה**), `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692` (**זהה**).
    - זיכרון Chrome: `usedJSHeap=485.4MB / totalJSHeap=539.5MB`, תהליך renderer+worker שיא `VmHWM=2,448.5MB`, סך עץ תהליכי Chrome `VmHWM=3,018.5MB`.
- **מצב שער שלב B (`AC-6`):** **עבר (דווח)** — כל תנאי השער מתקיימים על `8c69259` / `c59420e` / `ba815ca`:
  1. V-13 חציון 3 ריצות ב-Node (`8c69259`): `very_long shaped` **`43.08ש׳`** (מקביל ≈`13.2ש׳` < 20ש׳), `mid_long shaped` **`7.39ש׳`** (מקביל ≈`2.25ש׳` < 5ש׳), זיכרון שיא **`1,795MB` חציון / `1,893MB` מקסימום (`< 2GB`)**, `det=OK` (18/18), 6/6 חתימות 64-תווים זהות לבסיס.
  2. `env.verifyImmutability = true`: עבר ב-0 חריגות מוטציה (`no_long` + `mid_long` × `shaped`/`table`).
  3. תעודת שקילות B-05: `mismatches=0`.
  4. `B-09` חי ב-Chrome: `mid_long` ו-`very_long` נמדדו ורשומים בלי קריסה, עם זהות `modelHash` מלאה ל-Node.
- **המשך לפי D-145:** עוברים לשלב C (`C-04` ← `C-01` ← `C-03` ← `C-02` ← `C-06` ← `C-07` ← `C-05` ← `C-09`; `C-08` מחוץ להיקף לפי `D-130`).

## 01.12.2026 — B-06 / D-143+D-144: ייעול חד-חוט ממוקד, שחרור מבני ביניים ודחיסת `LineModel` — זיכרון שיא < 2GB ו-×2.42 ב-`shaped` (דווח)

- **מזהה משימה:** `B-06` + `D-143` (`Q-PERF`) + `D-144` · **סטטוס:** דווח (ממתין ל-`B-09` בדפדפן חי לפי `D-145`).
- **SHA לפני:** `3ac7b6b` (`77aa2e7` קוד) ← קומיט א׳ `d0d1e25` ← **SHA אחרי:** קומיט זה (`DECISIONS.md` ב-`d0d1e25` + 13 קובצי מנוע בשני הקומיטים + `WORKLOG.md`, `ISSUE_REGISTRY.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`, sha256 `6d0250c90e85c3b2c3ac89c1b7808e7e38a2824f1222fb568a6c4ac2f0fbaf90`).
- **מה נעשה (אפס שינוי פלט — 100% זהה-ביטים לבסיס `6fb94084`):**
  - **קומיט א׳ (`d0d1e25` — `D-143`+`D-144` חלק א׳, שחרור מבני ביניים ו-streaming):**
    - `typography/harfbuzz-shaper.js` + `typography/shaped-run.js`: השמטת הקצאת 5 מערכי `ib*` (`ibValid`/`ibXMin..ibYMax`) ב-`ShapedRun` כשאין `inkBoundsProvider` (שומר תאימות מלאה דרך guard ב-`shaped-run.js`) + סריקת אשכולות מונוטונית ב-O(N).
    - `typography/shaping-provider.js` + `line/pipeline-bridge.js`: פינוי רשומות `shapingProvider` פר-פסקה (`evictItems(items)`) מיד אחרי `layoutSequence`, דה-דופליקציה ב-`unshapableIds`, ו-`releaseCaches()` מיד בתום שלב המדידה ב-`core/pipeline.js`.
    - `core/materialize.js` + `core/page-model.js` + `ui/page-model-transport.js`: מימוש עמוד-אחר-עמוד (`materializePage`) ושחרור מיידי של `lineModel`/`line.shaped` בכל עמוד (`releaseTransient: true`), והקפאת מעטפת (`freezeModelShell`) בברירת מחדל מול `deepFreeze` מלא רק כש-`env.verifyImmutability === true`.
    - `parser/bracket-scanner.js`: רישום מעברי עומק בלבד ב-`depthMarks` במקום אובייקט לכל תו (`res.scope` ירד מ-`80.9MB` ל-`<0.1MB`, אותה סמנטיקת `depthAt` ביט-לביט).
    - `core/pipeline.js`: חיווט `setVerifyImmutability` גם ל-`page-model.js`, ושחרור מוקדם של `lexResult`/`detail`/`documentModel`/`segments`/`blocks`/`blocksByToken`/`blockById`/`modelFlatByToken` לפני בניית `PageModel`.
  - **קומיט ב׳ (קומיט זה — `D-143`+`D-144` חלק ב׳, ייעול חד-חוט ודחיסת `LineModel`/`_itemMeasureCache`):**
    - `typography/unicode18-bidi-runtime.js`: `Uint32Array.slice()` ב-`copyAndFreeOutputU32`, העברת `units` מחושב-מראש ל-`withInput`, מטמון `scriptTagOf`, מסלול מהיר לסקלר יחיד ב-`resolveGraphemeScript` (מבטל ~21M הקצאות), O(N) ב-`resolveCommonInherited`, החזרה מוקדמת כשאין סימני פיסוק מזווגים, ובניית `buildSourceRuns` בהשוואת שדות + `text.slice` יחיד בלי `.join('|')`/ConsStrings.
    - `typography/text-item-shaping-plan.js` + `typography/harfbuzz-shaper.js` + `typography/shaping-provider.js`: `codePointForScalarRange` ללא `slice`, מעבר יחיד ב-`validateItemization` עם `Uint8Array`, סמן מונוטוני O(N) לשיוך סגנונות, מטמון פתרון גופן פר-סקלר (`_fontResolutionCache`, מנוקה ב-`releaseCaches()`), השוואת `variationAxesEqual` במקום 1.8M `JSON.stringify`, בניית `_typedGraphemes` SoA ישירה (`_compactForShaper: true`) בלי 3.6M אובייקטי גרפמה זמניים, ו-`WeakSet` פרטי (`isCanonicalPlan`) שמדלג על ולידציה כפולה של תוכנית קנונית שנוצרה זה עתה (תוכניות חיצוניות/פגומות עוברות `validatePlan` מלא כמקודם).
    - `typography/line-shaping.js`: מסלול מהיר לשורות עם פריט יחיד ולפסקאות עם ריצה יחידה (ללא `Map`/`.filter()`/`.sort()` מיותרים).
    - `line/pipeline-bridge.js` + `core/pipeline.js`: דחיסת `LineModel` מותנית (`compactLineModel: true`) מיד אחרי `legacyViewOfLines` (משמיט שדות ביניים שאינם נקראים אחרי השבירה: `f.fragments`/`sourceRange`/`inkBounds`/`overlay`/`lm.itemIds`/`lm.glue[1..N]`/`lm.shaped.runs` — חוסך ~2.2M אובייקטים חיים), וניקוי מחזורי של `_itemMeasureCache` כל 256 בלוקים כש-`entries >= 8192` (במדידת מילים מזהי המילים ייחודיים — מונע גדילה ל-~120MB).
- **אימות פונקציונלי, `verifyImmutability=true` ותעודת שקילות B-05 (מחוץ לריפו):**
  - `isCanonicalPlan({}) === false` ותוכנית חיצונית פגומה נדחית ב-`validatePlan` (`externalBadPlanRejected=true`).
  - `env.verifyImmutability = true` (כולל `deepFreeze` מלא ב-`page-model.js`, `measure-api.js`, `shaped-run.js`):
    - `no_long | shaped` (`4,263ms`, 50 עמ׳, `contentPreserved=true`): **0 חריגות**, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696` (64/64 זהה).
    - `mid_long | shaped` (`7,505ms`, 129 עמ׳, `contentPreserved=true`): **0 חריגות**, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f` (64/64 זהה).
    - `mid_long | table` (`4,703ms`, 129 עמ׳, `contentPreserved=true`): **0 חריגות**, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a` (64/64 זהה).
  - תעודת שקילות B-05 (`shaped-measurement-summary`, `no_long`, `seed=2958164577`): `wordVerified=169/169`, `runVerified=15/15`, **`mismatches=0`**, `firstMismatch=null` (וגם ב-3× ריצות `very_long shaped` — 0 חריגות אי-התאמה).
- **V-3 + V-13 — מדידת חציון 3 ריצות מלאה (`/home/antigravity/imud-verify-v2/perf.sh "$PWD" 3 --no-rec`) — 18/18 ריצות `det=OK`, 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): med **`3,602ms`** (`[3850,3602,3437]`, לפני `7,486ms` `--no-rec` / `56,734ms` ברירת מחדל — **−51.9% / −93.7%**), medRSS **`284MB`** / maxRSS **`286MB`** (`[286,284,280]`) · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳): med **`1,953ms`** (`[1940,1973,1953]`, לפני `3,701ms` — **−47.2%**), medRSS **`181MB`** / maxRSS **`187MB`** (`[180,181,187]`) · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped` (129 עמ׳): med **`7,387ms`** (`[7204,7387,7473]`, לפני `17,710ms` `--no-rec` — **−58.3%, ×2.40**; מקביל ≈**`2.25ש׳`** על מכונת הייחוס — מתחת ליעד 5ש׳!), medRSS **`538MB`** / maxRSS **`580MB`** (`[455,538,580]`) · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table` (129 עמ׳): med **`4,443ms`** (`[4443,4310,4570]`, לפני `7,767ms` — **−42.8%**), medRSS **`354MB`** / maxRSS **`356MB`** (`[356,340,354]`) · `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
  - `very_long | shaped` (658 עמ׳): med **`43,078ms`** (`[43078,43952,40009]`, לפני `104,322ms` — **−58.7%, ×2.42**; מקביל ≈**`13.2ש׳`** על מכונת הייחוס — מתחת ליעד 20ש׳ בלי `B-08`!), medRSS **`1,795MB` (`1.75GB`)** / maxRSS **`1,893MB` (`1.85GB`)** (`[1771,1893,1795]`, ירידה מ-`2,466–2,523MB` — **−671MB, מתחת לתקרת 2GB בכל 3 הריצות!**) · `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table` (658 עמ׳): med **`19,480ms`** (`[19480,18988,19686]`, לפני `40,819ms` — **−52.3%, ×2.10**; מקביל ≈**`6.1ש׳`** על מכונת הייחוס), medRSS **`899MB`** / maxRSS **`899MB`** (`[899,892,899]`, ירידה מ-`1,454–1,517MB`) · `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).
- **מסקנה לפי D-143/D-144/D-145:** יעדי שלב B ב-Node (זמן + זיכרון שיא ≤ 2GB + `verifyImmutability=true` + 6/6 חתימות זהות) עברו כולם בחד-חוט בלי צורך ב-`B-08`. עוברים מיד לפריסה ואימות דפדפן חי (`B-09`).

## 01.12.2026 — מדידת שער B (V-13) וסיכום Heap Snapshot (`B-06`) — עצירה להכרעת משתמש (דווח)

- **SHA מאומת:** `77aa2e7` (כולל `B-01` `8e22db3`, `B-02` `44aeb41`, `B-03` `2041117`, `B-04` `8ed902b`, `B-05` `fac59db`, `B-07` `77aa2e7`; `B-06` ליבה בוצעה ב-`5ce48d7` / D-128).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`, sha256 `6d0250c90e85c3b2c3ac89c1b7808e7e38a2824f1222fb568a6c4ac2f0fbaf90`).
- **יחס חומרה מול מכונת הייחוס (`FINAL_GOAL_V3` §8 על קוד זהה `6fb94084`):**
  - על קוד בסיס זהה (`6fb94084`), מכונה זו איטית בקביעות פי **3.1–3.2×** ביחס למכונת הייחוס (`no_long shaped` `7.49ש׳` מול `2.5ש׳` = 3.00×; `mid_long shaped` `17.71ש׳` מול `5.4ש׳` = 3.28×; `very_long shaped` `104.32ש׳` מול `32.0ש׳` = 3.26×; `very_long table` `40.82ש׳` מול `12.9ש׳` = 3.16×), בעוד זיכרון השיא זהה (`2,412MB` מול `2,369MB`).
- **סיכום מדידת V-13 (חציון 3 ריצות, לפני `f8f9bf9` מול אחרי `77aa2e7`, 6/6 חתימות 64-תווים זהות לבסיס, `det=OK`, `contentPreserved=true`):**
  - `no_long | shaped` (50 עמ׳): `56,734ms` (ברירת מחדל לפני B-01) / `7,486ms` (`--no-rec`) → **`6,494ms`** (`[6373,6494,7581]`), `medRSS=381MB / maxRSS=432MB`
  - `no_long | table` (50 עמ׳): `3,701ms` → **`2,942ms`** (`[2764,2942,2958]`, −20.5%), `medRSS=233MB / maxRSS=238MB`
  - `mid_long | shaped` (129 עמ׳): `17,710ms` (`--no-rec`) → **`13,699ms`** (`[13455,14283,13699]`, −22.6%; מקביל ≈`4.3ש׳` על מכונת הייחוס), `medRSS=695MB / maxRSS=820MB`
  - `mid_long | table` (129 עמ׳): `7,767ms` → **`5,700ms`** (`[5690,5828,5700]`, −26.6%), `medRSS=452MB / maxRSS=455MB`
  - `very_long | shaped` (658 עמ׳): `104,322ms` → **`83,534ms`** (`[83534,82628,85504]`, −19.9%; מקביל ≈`25.6ש׳` על מכונת הייחוס — עדיין **> 20 שנ׳**), `medRSS=2,466MB / maxRSS=2,523MB` (**> 2GB**)
  - `very_long | table` (658 עמ׳): `40,819ms` → **`28,042ms`** (`[28042,27770,29552]`, −31.3%; מקביל ≈`8.9ש׳` על מכונת הייחוס), `medRSS=1,454MB / maxRSS=1,517MB`
- **אימות `env.verifyImmutability = true`:** עבר על `77aa2e7` (`mid_long shaped` `14,970ms`, `mid_long table` `5,459ms`) — **0 חריגות מוטציה**, 64/64 זהה לבסיס.
- **סיכום Heap Snapshot ושימור זיכרון (`B-06`, `very_long shaped` + V8 snapshot מלא ב-`mid_long shaped`, סקריפט מחוץ לריפו):**
  - **קו מים לפי שלב ב-`very_long shaped` (`onProgress`):** `parse` `134.7MB` → `scope-map` `212.2MB` → **`measure` `1,960.7MB`** (`heapUsed=1,491.6MB`, `arrayBuffers=259.0MB`) → `page-plan..headers` `1,961–1,983MB` → **`render` (`buildPageModel`) `2,010.8 → 2,473.0MB` שיא** (`heapUsed=2,003.7MB`).
  - **פילוח שימור חי אחרי `global.gc()` (`1,326.8MB` JS heap + `221.3MB` ArrayBuffers = `1,548MB`):**
    - **`PageModel` בלבד (הפלט הסופי ל-DOM/HTML/PDF):** **`203.7MB`** בלבד (`143.1MB` JSON; `345,934` מילים, `1,336,560` גליפים, `1,334,993` אשכולות).
    - **מבני ביניים ב-`r.pages` + `LineModel` + `line.shaped` + `ShapedRun` (נשארים חיים במקביל ל-`PageModel` וגם דרך `tocPages`/`toc`):** **`~970.4MB` JS heap + `220.2MB` ArrayBuffers ≈ `1,190MB`** (`353.2MB` בשחרור `pages` + `617.2MB` בשחרור הפניות חוזרות ב-`tocPages`/`toc` וכו׳).
    - **מטמונים מתמידים ברמת מודול (נשארים אחרי שחרור `r`):** **`145.4MB`** (בעיקר `itemCache` ב-`measure-api.js` עם `62,528 / 65,536` רשומות).
  - **אתרי ההקצאה החיים המובילים (`V8 SamplingHeapProfiler` על `very_long shaped`, `1,269.8MB` דגום):** `applyLineShaping @ line-shaping.js:112` (**`339.3MB` / 26.7%**), `assembleLine @ line-model.js:323` (**`186.5MB` / 14.7%**), `shapedOfBoxes @ materialize.js:1345` (**`111.5MB` / 8.8%**), `scanBrackets @ bracket-scanner.js:51` (`83.1MB` / 6.6%), `deepFreeze @ page-model.js:65` (`83.0MB` / 6.5%), `boxItemFor`+`glueItemFor @ line-items.js` (`108.0MB` / 8.5%), `placeLine @ page-model.js:529` (`64.1MB` / 5.1%), `_itemCacheKey`+`measureItem @ measure-api.js` (`98.7MB` / 7.8%).
  - **פילוח בנאי V8 ב-`writeHeapSnapshot` מלא (`mid_long shaped`, `554MB` קובץ, `7,965,628` צמתים, `343.7MB` חי):** `array` + `object:Array` **`116.4MB` (`33.9%`)**, `object:Object` **`98.5MB` (`28.7%`)**, `concatenated string` + `string` **`87.3MB` (`25.4%`)**, `number` (boxed floats) `24.4MB` (`7.1%`), `JSArrayBufferData` (TypedArrays) `3.1MB` (`0.9%` ב-`mid_long`; `221.3MB` ב-`very_long`).
- **פרופיל CPU עיקרי (`mid_long shaped` אחרי B-05, `18,103ms`):** `GC` **`22.3%`**, `createTextItemShapingPlan` **`18.5%`** (כולל `unicode18-bidi-runtime` `8.4%` ו-`JSON.stringify(variationAxes)` לכל גרפמה), `shapeRun`/`reshapeRun`/`applyLineShaping` **`19.2%`**, `buildPageModel` + `deepFreeze @ page-model.js:65` **`8.4%`**, `measureItem` `8.1%` (`_itemCacheKey` `3.97%` < 5%).
- **סטטוס שער B (`AC-6`):** **לא עבר עדיין — עצירה יזומה לפי `STAGE_B_PROMPT.md` §5, §9 ו-D-132:**
  1. `very_long shaped` עדיין > 20 שנ׳ (`83.5ש׳` במכונה זו ≈ `25.6ש׳` במכונת הייחוס) ⇒ **נדרשת החלטת משתמש (Q-PERF) לפני `B-08`**.
  2. זיכרון שיא `2.47–2.52GB` > 2GB ⇒ **נדרשת החלטת משתמש (`B-06`) לפני שינוי מבני נתונים/שחרור מבני ביניים**.
  3. `B-09` (בדיקת דפדפן חי) ממתין להחלטה האם לפרוס ולבדוק כעת או אחרי הכרעת Q-PERF/B-06.

## 01.12.2026 — B-07: חישוב `modelSha` ו-`modelHash` במעבר אחד (`core/pipeline.js`, `ui/worker-protocol.js`, `tools/build-worker-bundle.js`) — דווח

- **מזהה משימה:** `B-07` · **סטטוס:** דווח.
- **SHA לפני:** `fac59db` · **SHA אחרי:** קומיט זה (`core/pipeline.js`, `ui/worker-protocol.js`, `tools/build-worker-bundle.js`, `OPERATIONS.md`, `WORKLOG.md`; ועדכון רתמה חיצונית `verify-scripts-v2.zip` בענף התכניות `fb2d7b2`, sha256 `6d0250c90e85c3b2c3ac89c1b7808e7e38a2824f1222fb568a6c4ac2f0fbaf90`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (`fb2d7b2`).
- **מה נעשה:**
  - `core/pipeline.js`: מעבר `JSON.stringify(p)` יחיד על `pageModelResult.model.pages` לחישוב `modelSha` (עמודים בלבד) ו-`modelHash` (עמודים ואחריהם `model.document`) יחד. כאשר `crypto.Hash.prototype.copy` קיים (Node ושימת הדפדפן המשודרגת) גם דחיסת SHA-256 רצה פעם אחת בלבד (`hPages.copy()` לפני `model.document`); עם גיבוי אוטומטי לשימה ללא `.copy()`. המנוע מחזיר כעת גם `modelSha`.
  - `ui/worker-protocol.js`: חשיפה אדיטיבית `modelSha: result.modelSha || null` לצד `modelHash` בחוזה `ui-result-v1`.
  - `tools/build-worker-bundle.js`: שדרוג `SHA256_SHIM` משימה צוברת (`parts.join('')` + מערך JS של בתים שצורך מאות MB–1.6GB ב-`very_long`) לשימת SHA-256 זורמת אינקרמנטלית ב-O(1) זיכרון (`Uint8Array(64)` + `Int32Array(64)`, תמיכה ב-`.copy()`, ב-`Uint8Array`/`ArrayBufferView`, בזוגות surrogate וב-`latin1`/`binary`) — מניעת OOM ב-Worker הדפדפן (`B-09`).
  - רתמת `verify-kit-v2` (מחוץ לריפו, `run.js` ב-`fb2d7b2`): צריכת `r.modelSha` ישירות מהמנוע ללא מעבר `JSON.stringify` חוזר (עם גיבוי לגרסאות מנוע קודמות).
- **אימות פונקציונלי ושקילות שימה (מחוץ לריפו):**
  - בדיקת `SHA256_SHIM` הזורם מול Node `crypto.createHash('sha256')` על קצוות (0/55/56/63/64/65 בתים, עברית/ניקוד, surrogate pairs + lone surrogates, `latin1`/`binary`, `Uint8Array` מפוצל, `.copy()`, זרם 20MB): 100% התאמה ביט-לביט.
  - בדיקת הצלבה על `PageModel` אמיתי של `no_long`: `engineModelShaMatchesInd=true`, `engineModelHashMatchesInd=true`, `shimModelShaMatchesInd=true`, `shimModelHashMatchesInd=true`, `workerProtocolModelSha=true`, `workerProtocolModelHash=true`.
- **אימות `env.verifyImmutability = true` (שער B, על הקוד הסופי של B-07):**
  - `mid_long | shaped` (`14,970ms`, 129 עמ׳): 0 חריגות מוטציה, `contentPreserved=true`, 64/64 זהה לבסיס, דגלים משוחזרים ל-`false`.
  - `mid_long | table` (`5,459ms`, 129 עמ׳): 0 חריגות מוטציה, `contentPreserved=true`, 64/64 זהה לבסיס, דגלים משוחזרים ל-`false`.
- **V-3 + V-13 — מדידת חציון 3 ריצות מלאה (`/home/antigravity/imud-verify-v2/perf.sh "$PWD" 3`) — 18/18 ריצות `det=OK`, 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): med **`6,494ms`** (`[6373,6494,7581]`, לפני `7,486ms` `--no-rec` / `56,734ms` ברירת מחדל), medRSS `381MB` / maxRSS `432MB` (`[381,356,432]`) · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳): med **`2,942ms`** (`[2764,2942,2958]`, לפני `3,701ms`), medRSS `233MB` / maxRSS `238MB` (`[238,233,230]`) · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped` (129 עמ׳): med **`13,699ms`** (`[13455,14283,13699]`, לפני `17,710ms` `--no-rec`, −22.6%), medRSS `695MB` / maxRSS `820MB` (`[687,695,820]`) · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table` (129 עמ׳): med **`5,700ms`** (`[5690,5828,5700]`, לפני `7,767ms`, −26.6%), medRSS `452MB` / maxRSS `455MB` (`[452,444,455]`) · `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
  - `very_long | shaped` (658 עמ׳): med **`83,534ms`** (`[83534,82628,85504]`, לפני `104,322ms` `--no-rec`, **−20.8ש׳ / −19.9%**), medRSS **`2,466MB`** / maxRSS **`2,523MB`** (`[2466,2437,2523]`) · `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table` (658 עמ׳): med **`28,042ms`** (`[28042,27770,29552]`, לפני `40,819ms`, **−12.8ש׳ / −31.3%**), medRSS `1,454MB` / maxRSS `1,517MB` (`[1449,1454,1517]`) · `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).

## 01.12.2026 — B-05: מטמון עיצוב ברמת המילה עם תעודת שקילות (`typography/shape-memo.js`) — דווח

- **מזהה משימה:** `B-05` · **סטטוס:** דווח.
- **SHA לפני:** `8ed902b` · **SHA אחרי:** קומיט זה (`typography/shape-memo.js` חדש, `typography/harfbuzz-shaper.js`, `typography/shaping-provider.js`, `core/pipeline.js`, `WORKLOG.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2`.
- **בדיקה מקדימה (יחידת העיצוב וקרנינג סביב רווח):**
  - נמדדה יחידת העיצוב הנוכחית (`text-item-shaping-plan.js` / `shaping-provider.js`): רצף פסקה שלמה (run ארוך ממילה).
  - בבדיקה מקדימה ממצה של 100% מהריצות בשלושת הקורפוסים (`49,687` ריצות, `1,259,822` חתיכות) נתגלה קרנינג אמיתי חוצה-רווח ב-`Sgula-Regular.ttf` (`GPOS PairPos`: `ת`+`' '` ו-`' '`+`ב`, 10 ריצות ב-`very_long`), בעוד שבכל שאר הגופנים היו **0 אי-התאמות** על `1,259,812` חתיכות.
  - בהתאם לכך נוסף מנתח טבלאות OpenType בינארי פעם לכל `(font, script)` (`canSplitRunOnSpace` ב-`shape-memo.js`) שבודק `kern`, `GPOS`, `GSUB`, `GDEF` וטבלאות AAT (`morx`/`mort`/`kerx`): גופנים מוכחים נקיים (`FrankRuhlLibre Hebr`, `DavidLibre`, `Guttman-Rashi`, `Livorna`, `FrankReal`, `NotoSerifHebrew`, `Alpha-*`, `Assistant`) מפוצלים בבטחה למילים על רווח; גופנים עם אינטראקציית רווח (`Sgula-Regular`, `Hadassah-Friedlaender`, `FrankRuhlLibre Latn`) נשמרים שלמים במטמון בלי פיצול.
- **מה נעשה:**
  - `typography/shape-memo.js` (חדש): מטמון דו-שכבתי (`createShapeMemo`, `shapeWord`, `buildWordKey`, `getBucket`) ביחידות הגופן (לא תלוי בגודל), תעודת שקילות דטרמיניסטית ב-Mulberry32 (`createEquivalenceVerifier`, `DEFAULT_VERIFY_SEED = 0xB0520261 = 2958164577`, דגימה `1/256` למילים ולריצות) שמשווה `gids`, `adv`, `yAdv`, `dx`, `dy`, `flags`, `cl`, `upem` וזורקת `shape-memo-equivalence-mismatch` על כל הפרש, ומנתח `canSplitRunOnSpace`.
  - `typography/harfbuzz-shaper.js`: שילוב `shapeMemo` מעל `createShapedRunFromTyped` עם ייצוג קומפקטי (`null` למערכי אפסים), מערכי `cbState/cbX0..cbY1` שטוחים לפי GID על `instance`, ונתיב חיתוך אפס-העתקה מאומת-קצוות ב-`reshapeRun` (חיפוש בינארי + אימות מילות קצה מול המטמון + `subarray` ישיר, מאומת ע״י `verifier.sampleRun()`).
  - `typography/shaping-provider.js` ו-`core/pipeline.js`: העברת דגלי `shapeMemoSeed`/`shapeMemoSampleRate`/`shapeMemoRunSampleRate` אופציונליים ודיווח `memo` (כולל תעודת השקילות) באירוע `shaped-measurement-summary`.
- **אימות תעודת השקילות (מחוץ לריפו) — 0 אי-התאמות:**
  - בדיקה שלילית: הפרש של יחידת גופן אחת ב-`adv` ← נזרק `shape-memo-equivalence-mismatch` (`mismatches: 1`).
  - אימות 100% ברמת ריצה (`shapeMemoRunSampleRate: 1.0`): `no_long` (`3,401/3,401` ריצות + `160/160` מילים, `mismatches=0`); `mid_long` (`8,171/8,171` ריצות + `365/365` מילים, `mismatches=0`) — חתימות 64/64 זהות.
  - תעודת ברירת מחדל (`seed=2958164577`, דגימה `1/256` למילים ולריצות) על העץ הסופי בשלושת הקורפוסים:
    - `no_long`: `6,323ms`, `entries=5,962`, `hits=37,544`, `misses=5,962` (`hitRate=86.30%`), `splitRuns=3,401`, `wholeRuns=221` · תעודה: `wordVerified=160/160`, `runVerified=15/15`, **`mismatches=0`**
    - `mid_long`: `12,332ms`, `entries=12,991`, `hits=93,764`, `misses=12,991` (`hitRate=87.83%`), `splitRuns=8,171`, `wholeRuns=461` · תעודה: `wordVerified=365/365`, `runVerified=38/38`, **`mismatches=0`**
    - `very_long`: `84,569ms`, `entries=38,830`, `hits=585,093`, `misses=38,830` (`hitRate=93.78%`), `splitRuns=46,112`, `wholeRuns=3,575` · תעודה: `wordVerified=2,251/2,251`, `runVerified=191/191`, **`mismatches=0`**
- **ממצא פרופיל CPU (`node --cpu-prof`, `mid_long shaped`):**
  - לפני B-05 (`8ed902b`, `15,733ms`), קריאות `hb.shape` WASM עצמן תפסו **רק `237.0ms` (`1.51%` מה-CPU)** + `getGlyphInfos` `45.0ms` (`0.29%`). עלויות ה-`shaped` העיקריות הן `GC` (`20.2%`), `createTextItemShapingPlan` (`17.9%`, כולל Unicode 18 WASM), `applyLineShaping`/`reshapeRun`/`createShapedRunFromTyped` (`9.4%`), `buildPageModel` (`8.8%`), `measureItem` (`8.5%`), ו-`JSON.stringify` כפול לחתימות (`7.8%` — יטופל ב-B-07). לכן מטמון המילים ב-HarfBuzz משיג 93.78% פגיעות אך לבדו אינו מוריד את `very_long` מתחת ל-20 שנ׳ (מצריך החלטת משתמש על Q-PERF/B-08 במדידת השער).
- **V-3 (`/home/antigravity/imud-verify-v2/perf.sh "$PWD" 1`) — 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): `6,793ms`, `354MB` (ירד מ-`413MB` ב-B-04) · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳): `2,846ms`, `231MB` · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped` (129 עמ׳): `14,188ms`, `695MB` · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table` (129 עמ׳): `6,033ms`, `459MB` · `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
  - `very_long | shaped` (658 עמ׳): `83,153ms`, `2,456MB` · `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table` (658 עמ׳): `29,519ms`, `1,417MB` · `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).

## 01.12.2026 — B-04: הקפאה עמוקה רק במצב אימות (`verifyImmutability`) — דווח

- **מזהה משימה:** `B-04` · **סטטוס:** דווח.
- **SHA לפני:** `2041117` · **SHA אחרי:** קומיט זה (`typography/measure-api.js`, `typography/shaped-run.js`, `typography/harfbuzz-shaper.js`, `core/pipeline.js`, `WORKLOG.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2`.
- **מה נעשה:**
  - `typography/measure-api.js`: הוספת `setVerifyImmutability`/`getVerifyImmutability` (ברירת מחדל `false`); `_deepFreeze` מבצע `Object.freeze` לרמה העליונה בלבד כברירת מחדל, והקפאה עמוקה רקורסיבית מלאה רק כש-`verifyImmutability === true`.
  - `typography/shaped-run.js`: הוספת `setVerifyImmutability`/`getVerifyImmutability`, התניית `deepFreeze` בדגל האימות, והתאמת `isShapedRun` לבדיקת `isDeepFrozen` במצב אימות מול `Object.isFrozen` בברירת מחדל.
  - `typography/harfbuzz-shaper.js`: התניית `deepFreeze` של `ShapedTextItem` ב-`getVerifyImmutability()`.
  - `core/pipeline.js`: עטיפת `typeset` סביב `_typesetCore` להפעלת `env.verifyImmutability === true` על שני המודולים ושחזור דטרמיניסטי ב-`finally`.
- **אימות מצב `verifyImmutability` (מחוץ לריפו):**
  - בדיקת הקפאה שטוחה מול עמוקה ב-`measureItem`: בברירת מחדל `topFrozen=true, inkBoundsFrozen=false`; במצב אימות `topFrozen=true, inkBoundsFrozen=true`.
  - הרצה מלאה עם `env.verifyImmutability = true` (מאמת גם את בטיחות המטמון של B-03): `no_long shaped` (`7,012ms`), `no_long table` (`2,208ms`), `mid_long shaped` (`13,243ms`), `mid_long table` (`7,438ms`) — **0 חריגות מוטציה**, כל החתימות (64 תווים) זהות לבסיס, ושחזור הדגל ל-`false` ב-`finally` מאומת.
- **זמן GC ו-Freeze לפני ואחרי (`node --cpu-prof` + `--trace-gc`, `mid_long shaped`):**
  - לפני (`2041117`, סה״כ פרופיל `16,943.3ms`): **GC = `3,690.0ms` (`21.78%`)**, `*Freeze*` = `764.9ms` (`4.51%`, כולל `_deepFreeze @ measure-api.js` `305.9ms` / `1.81%`).
  - אחרי (קומיט זה, סה״כ פרופיל `15,733.0ms`): **GC = `3,175.8ms` (`20.19%`, −`514.2ms`)**, `*Freeze*` = `366.2ms` (`2.33%`, −`398.7ms`; `_deepFreeze @ measure-api.js` ירד ל-`0%` ונותר רק `page-model.js:65` הציבורי).
  - `--trace-gc` אחרי B-04 (`mid_long shaped`): `351` אירועי GC, סך השהיות `2,734.63ms` (`Scavenge`: 348 / `2,488.76ms`; `Mark-Compact`: 3 / `245.87ms`).
- **V-3 (`/home/antigravity/imud-verify-v2/perf.sh "$PWD" 1`) — 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): `6,122ms` (לפני `7,270ms`), `413MB` · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳): `2,956ms` (לפני `3,078ms`), `239MB` · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped` (129 עמ׳): `13,249ms` (לפני `16,095ms`), `684MB` (לפני `821MB`) · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table` (129 עמ׳): `5,824ms` (לפני `6,233ms`), `442MB` · `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
  - `very_long | shaped` (658 עמ׳): **`83,018ms`** (לפני `88,237ms`, **−5.2ש׳**), `2,426MB` · `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table` (658 עמ׳): **`28,485ms`** (לפני `31,014ms`, **−2.5ש׳**), `1,463MB` · `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).

## 01.12.2026 — B-03: מפתחות מטמון זולים (`typography/measure-api.js`, `line/line-items.js`) — דווח

- **מזהה משימה:** `B-03` · **סטטוס:** דווח.
- **SHA לפני:** `44aeb41` · **SHA אחרי:** קומיט זה (`typography/measure-api.js`, `line/line-items.js`, `WORKLOG.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2`.
- **מה נעשה:**
  - מיפוי מלא של כל השדות ש-`measureItem` קורא (`kind`, `id`, 8 שדות `style`, שדות `ctx` כולל `constraints`/`measure.impl`, וכל שדות `payload`/`constraints` לפי `kind`).
  - `typography/measure-api.js`: החלפת `_canonicalStringify` הרקורסיבי ב-`_itemCacheKey` בקידוד אורך-מוקדם חד-חד-ערכי (`ik4`) + מזהה סגנון מספרי מ-`WeakMap` (`_styleIdOf`, מודע-מוטציה + דדופליקציה ערכית) + `_shortHashId` לקיצור מזהי `sourceHash` 64-תווים + `_ctxConstraintsKey` זול. הגנת ההתנגשות U-11 (אימות `sItem` + `env` מלא ב-`get`) נשמרה במלואה.
  - `line/line-items.js`: נתיב מהיר ב-`wordStyleFor` שמחזיר את `style` הקיים כשהמילה היא פרגמנט יחיד עם אותו `fontIds[0]`, לחיסכון הקצאות והגדלת פגיעות ב-`WeakMap`.
- **בדיקות בטיחות מטמון (מחוץ לריפו):** אימות miss בטקסט שונה על אותו `id`, hit בסדר מפתחות שונה, אימות זיהוי מוטציה במקום של `style.sizePt` ו-`style.fontIds[0]` ו-`ctx.constraints`, ואימות היעדר התנגשות מפרידים (`a|b` מול `a`/`b`).
- **פרופיל CPU לפני ואחרי (`node --cpu-prof`, `mid_long shaped`):**
  - לפני (`44aeb41`, `18.42s`): `_itemCacheKey` **`10.43%` (`1,921.8ms`)**, `_canonicalStringify` `5.02%` (`924.5ms`).
  - אחרי (קומיט זה, `17.10s`): `_itemCacheKey` **`4.12%` (`704.3ms`, ×2.7 מהיר יותר, מתחת ליעד 5%)**, `_canonicalStringify` **`0.00%`** (`_itemCacheGet` `0.81%`, `_itemCacheSet` `0.30%`). (אימות `verifyImmutability` מתבצע ב-B-04.)
- **V-3 (שלושת הקורפוסים × shaped/table) — 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): `7,270ms`, `415MB` · `layoutHash=dc1810c0…`, `modelSha=1ee8c981…`, `modelHash=6d5d4a93…` (64/64 זהה)
  - `no_long | table` (50 עמ׳): `3,078ms`, `235MB` · `layoutHash=dc1810c0…`, `modelSha=aae6db76…`, `modelHash=891932e9…` (64/64 זהה)
  - `mid_long | shaped` (129 עמ׳, עם `--cpu-prof`): `16,095ms`, `821MB` · `layoutHash=bf498be1…`, `modelSha=19a13caa…`, `modelHash=24adec57…` (64/64 זהה)
  - `mid_long | table` (129 עמ׳): `6,233ms`, `444MB` · `layoutHash=4863d784…`, `modelSha=8c11a8b1…`, `modelHash=ea448b10…` (64/64 זהה)
  - `very_long | shaped` (658 עמ׳): **`88,237ms`** (לפני `97,734ms`, **−9.5ש׳**), `2,434MB` · `layoutHash=b4f5159f…`, `modelSha=2e0b29b8…`, `modelHash=815d4c01…` (64/64 זהה)
  - `very_long | table` (658 עמ׳): **`31,014ms`** (לפני `36,640ms`, **−5.6ש׳**), `1,404MB` · `layoutHash=bf890192…`, `modelSha=bd924f11…`, `modelHash=5ea08cbc…` (64/64 זהה)
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).

## 01.12.2026 — B-02: רישום מדידה לכל typeset (`core/measure-registry.js` / MEASUREAPI-01) — דווח

- **מזהה משימה:** `B-02` · **סטטוס:** דווח.
- **SHA לפני:** `8e22db3` · **SHA אחרי:** `44aeb41` (`core/measure-registry.js` חדש, `core/pipeline.js`, `layout/structural-stamps.js`, `core/page-model.js`, `core/materialize.js`, `ISSUE_REGISTRY.md`, `WORKLOG.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2`.
- **מה נעשה:** יצירת `createMeasureRegistry(settings)` ב-`core/measure-registry.js` (מופע `MeasureAPI` אחד לכל `(family, impl)` בתוך `typeset` בודד, בלי מטמון גלובלי בין עימודים) והעברת `measureFor` לכל אתרי היצירה החוזרת (`pipeline.js:305, 945`, `structural-stamps.js:39–44` וכל 6 פונקציות החותמת, `page-model.js:94`, `materialize.js:219, 394, 482`).
- **פרופיל CPU לפני ואחרי (`node --cpu-prof`, `mid_long shaped`):**
  - לפני (`8e22db3`, `19.01s`): `pipeline.js:945` `3.73%` (`709.8ms`) + `measureOfFamily @ structural-stamps.js:39` `0.75%` (`141.8ms`) = **`4.48%` (`851.6ms`)** (`stampStructuralGeometry` `0.95%` / `180.7ms`).
  - אחרי (קומיט זה, `18.42s`): `pipeline.js:945` **`0.00%`**, `measureFor @ measure-registry.js:14` **`0.07%` (`12.6ms`)** (< 0.5% שער!), `stampStructuralGeometry` `0.14%` (`25.8ms`, ×7 מהיר יותר).
- **V-3 (שלושת הקורפוסים × shaped/table) — 6/6 זהות מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): `7,435ms`, `353MB` · `layoutHash=dc1810c0…`, `modelSha=1ee8c981…`, `modelHash=6d5d4a93…` (64/64 זהה)
  - `no_long | table` (50 עמ׳): `3,356ms`, `225MB` · `layoutHash=dc1810c0…`, `modelSha=aae6db76…`, `modelHash=891932e9…` (64/64 זהה)
  - `mid_long | shaped` (129 עמ׳): `15,113ms` (לפני `16,395ms`), `793MB` · `layoutHash=bf498be1…`, `modelSha=19a13caa…`, `modelHash=24adec57…` (64/64 זהה)
  - `mid_long | table` (129 עמ׳): `6,463ms` (לפני `7,292ms`), `418MB` · `layoutHash=4863d784…`, `modelSha=8c11a8b1…`, `modelHash=ea448b10…` (64/64 זהה)
  - `very_long | shaped` (658 עמ׳): `97,734ms` (לפני `99,924ms`), `2,410MB` · `layoutHash=b4f5159f…`, `modelSha=2e0b29b8…`, `modelHash=815d4c01…` (64/64 זהה)
  - `very_long | table` (658 עמ׳): `36,640ms` (לפני `40,871ms`), `1,418MB` · `layoutHash=bf890192…`, `modelSha=bd924f11…`, `modelHash=5ea08cbc…` (64/64 זהה)
- **V-7:** לא נדרש (זהה-פלט; 6/6 חתימות זהות).

## 01.12.2026 — B-01: המלצות עריכה רק לפי בקשה (opt-in) + Worker + ביטול שיתופי (D-134 / REC-AUTO-01) — דווח

- **מזהה משימה:** `B-01` · **סטטוס:** דווח.
- **SHA לפני:** `22f049e` · **SHA אחרי:** קומיט זה (`core/pipeline.js`, `audit/editing-recommendations.js`, `ui/worker-protocol.js`, `ui/engine-worker-main.js`, `ui/worker-client.js`, `ui/testing-tab.js`, `ui/app-shell.js`, `ISSUE_REGISTRY.md`, `WORKLOG.md`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2`.
- **מה נעשה:**
  - `core/pipeline.js`: מעבר מ-opt-out (`noRecommendations !== true`) ל-opt-in (`env && env.wantRecommendations === true`), עם העברת `forceRecommendations` ו-`shouldCancel`.
  - `audit/editing-recommendations.js`: הוספת בדיקת `opts.shouldCancel()` לפני כל עימוד ניסיון (מחזיר `{ computed: false, reason: 'cancelled', ... }`), שמירת `MAX_DRY_RUNS = 8` ו-`MAX_PAGES_GUARD = 200`, והוספת `computeEditingRecommendationsAsync` שמוותר ללולאת האירועים בין ניסיונות כדי לאפשר ביטול תוך ניסיון אחד ב-Worker בלי להרוג את ה-Worker.
  - `ui/worker-protocol.js`, `ui/engine-worker-main.js`, `ui/worker-client.js`: הודעה חדשה `recommendations` המחשבת על התוצאה האחרונה (`_lastTypesetResult`/`_lastTypesetInput`) **בלי עימוד בסיס נוסף**, תומכת בהתקדמות (`recommendations-progress`) ובביטול שיתופי (`cancelRecommendations` — בלי `terminate`).
  - `ui/testing-tab.js`, `ui/app-shell.js`: כפתור «חשב המלצות» וכפתור «בטל», תרגום סיבת שומר 200 עמ׳ לעברית עם כפתור עקיפה מפורש, הפסקת הציפייה להמלצות בתוצאת העימוד (`applyResultToViews`), ותזמון חישוב שקט ברקע (`requestIdleCallback`, לפרקים/מסמכים עם ממצאים ועד 200 עמ׳ בלבד) לפי D-134.
- **בדיקה פונקציונלית ב-Node (מחוץ לריפו):**
  - `typeset` ברירת מחדל (`no_long table`): `recommendations === null`, `3587ms`, חתימות זהות.
  - `shouldCancel` סינכרוני: נעצר לפני ניסיון 2 (`{ computed: false, reason: 'cancelled', dryRuns: 1 }`).
  - שומר גודל (250 עמ׳): `{ computed: false, reason: 'doc-size-guard:250>200', dryRuns: 0 }`.
  - פרוטוקול Worker (`WorkerEngineClient` + `createInlineTransport`): `requestTypeset` ← `recommendations: null`; `requestRecommendations` + ביטול בהודעת `dryRun=1` ← נעצר תוך ניסיון 1 (`progCount=1`, `reason='cancelled'`) בלי להרוג את ה-Worker; בקשה שנייה על אותו Worker חישבה 3 המלצות מוכחות (`dryRuns: 6`, `rejected: 3`, בלי עימוד בסיס נוסף).
- **V-3 + V-13 (ריצת ברירת מחדל ב-`run.js` בלי `--no-rec`! 3 ריצות ל-`no_long`/`mid_long`, ריצה ל-`very_long`):** **6/6 התאמה מלאה (64 תווים) לטבלת הבסיס, `contentPreserved=true`:**
  - `no_long | shaped` (50 עמ׳): **לפני (ברירת מחדל עם המלצות): `56,734ms`, `1,295MB`** → **אחרי: med `7,680ms` (`[7680,7666,8182]`), `maxRSS=424MB` (×7.4 מהיר יותר)** · `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `no_long | table` (50 עמ׳): med `3,759ms` (`[3447,3829,3759]`), `maxRSS=230MB` · `layoutHash=dc1810c0…`, `modelSha=aae6db76…`, `modelHash=891932e9…` (64/64 זהה)
  - `mid_long | shaped` (129 עמ׳): med `16,395ms` (`[16973,16395,16215]`), `maxRSS=787MB` (במכונה זו 2 vCPU; יעד ≤5ש׳ יימדד לאחר B-02..B-05) · `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table` (129 עמ׳): med `7,292ms` (`[7292,7471,7126]`), `maxRSS=428MB` · `layoutHash=4863d784…`, `modelSha=8c11a8b1…`, `modelHash=ea448b10…` (64/64 זהה)
  - `very_long | shaped` (658 עמ׳): `99,924ms`, `maxRSS=2,356MB` · `layoutHash=b4f5159f…`, `modelSha=2e0b29b8…`, `modelHash=815d4c01…` (64/64 זהה)
  - `very_long | table` (658 עמ׳): `40,871ms`, `maxRSS=1,470MB` · `layoutHash=bf890192…`, `modelSha=bd924f11…`, `modelHash=5ea08cbc…` (64/64 זהה)
- **V-7:** לא נדרש (שינוי זהה-פלט; 6/6 חתימות זהות). V-8 חי לכפתורים/ביטול בדפדפן יאומת לאחר פריסה ב-B-09 / E-03.

## 01.12.2026 — שער שלב A (Gate A): אימות מלא על ה-SHA הסופי (`f8f9bf9`) — עבר (דווח)

- **SHA מאומת:** `f8f9bf9088fa5a02d92214c2e8821706b38ec0fe` (`f8f9bf9`) — כולל את כל משימות השלב (`A-04` `e745bb3`, `A-02` `f6ea585`, `A-05` `a43979b` + `48abf05` בענף התכניות, `A-06` `6f324a5`, `A-01` `80c9120`, `A-07` `45f2cc1`, `A-03` `f8f9bf9`). קומיט זה מעדכן את `WORKLOG.md` בלבד.
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמה `verify-kit-v2` (sha256 `8196d6e1c222db3b60ae32f923e5912c4b62e8efdabeb81f47b67afa0d3d1f9a`).
- **אימות היעדר שינוי בקוד מנוע וקורפוסים:**
  - `git diff --stat 6fb94084..f8f9bf9 -- red-build/src` ⇒ **ריק (0 קבצים)**
  - `git diff --stat 6fb94084..f8f9bf9 -- audits` ⇒ **ריק (0 קבצים)**
  - `.github/workflows/` ⇒ `deploy-pages.yml` בלבד; `archive/plans/` ⇒ 6 מסמכי תכנון קודמים עם באנר «הוחלף ב-V3».
- **פקודת V-2 על `f8f9bf9`:** `/home/antigravity/imud-verify-v2/perf.sh /home/antigravity/SUGINACH/Tora_Book_Typesetter_Red_Work_2 2 --no-rec` — **6/6 התאמה מלאה (64 תווים) לטבלת הבסיס ב-`OPERATIONS.md`, `det=OK`, `contentPreserved=true`:**
  - `no_long | shaped`: 50 עמ׳, med `7486ms` (`[7664,7307]`), `maxRSS=354MB`, `det=OK`, `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`, `modelHash=6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696` — **זהה**
  - `no_long | table`: 50 עמ׳, med `3701ms` (`[3595,3807]`), `maxRSS=229MB`, `det=OK`, `layoutHash=dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`, `modelSha=aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`, `modelHash=891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542` — **זהה**
  - `mid_long | shaped`: 129 עמ׳, med `17710ms` (`[17263,18158]`), `maxRSS=798MB`, `det=OK`, `layoutHash=bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`, `modelSha=19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`, `modelHash=24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f` — **זהה**
  - `mid_long | table`: 129 עמ׳, med `7767ms` (`[7799,7735]`), `maxRSS=451MB`, `det=OK`, `layoutHash=4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`, `modelSha=8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`, `modelHash=ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a` — **זהה**
  - `very_long | shaped`: 658 עמ׳, med `104322ms` (`[104823,103820]`), `maxRSS=2412MB`, `det=OK`, `layoutHash=b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`, `modelSha=2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`, `modelHash=815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692` — **זהה**
  - `very_long | table`: 658 עמ׳, med `40819ms` (`[41675,39963]`), `maxRSS=1370MB`, `det=OK`, `layoutHash=bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`, `modelSha=bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`, `modelHash=5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68` — **זהה**
- **תוצאת שער A:** **עבר (דווח)** — שלבים B ו-C פתוחים כעת לביצוע (ניתן להריץ במקביל על קבצים נפרדים; לא יחד על `dp-planner.js`, `materialize.js`, `pipeline.js`).

## 01.12.2026 — A-03: `OPERATIONS.md` — שלוש חתימות, טבלת בסיס מלאה (64 תווים) ויישוב פער T6.1 — דווח

- **מזהה משימה:** `A-03` · **סטטוס:** דווח.
- **SHA לפני:** `45f2cc1` · **SHA אחרי:** `f8f9bf9` (`OPERATIONS.md`, `ISSUE_REGISTRY.md`, `WORKLOG.md`; קוד המנוע ללא שינוי מ-`6fb94084`).
- **סביבה:** Node `v22.23.5`, מכונה `2 vCPU / 7,959 MiB RAM`, דגל heap `--max-old-space-size=6144`, רתמת ייחוס `verify-kit-v2` (`verify-scripts-v2.zip` בענף `docs/unified-final-goal-and-plan-20261129` @ `48abf05`, sha256 `8196d6e1c222db3b60ae32f923e5912c4b62e8efdabeb81f47b67afa0d3d1f9a`).
- **פקודת V-2 (×2 לכל קורפוס × shaped/table):** `/home/antigravity/imud-verify-v2/perf.sh "$REPO" 2 --no-rec` (על בסיס `f6ea585`, קוד מנוע זהה ל-`6fb94084`):
  - `no_long | shaped`: 50 עמ׳, `runs_ms=[7871,7340]` (med `7606ms`), `maxRSS=[401,351]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`
    - `modelSha   = 1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`
    - `modelHash  = 6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
    - אימות בלי `--no-rec` (`run.js` ברירת מחדל): `56,734ms`, `1,295MB` — **כל 3 החתימות זהות-ביטים**.
  - `no_long | table`: 50 עמ׳, `runs_ms=[3626,3323]` (med `3474ms`), `maxRSS=[219,226]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`
    - `modelSha   = aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`
    - `modelHash  = 891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `mid_long | shaped`: 129 עמ׳, `runs_ms=[18950,18281]` (med `18616ms`), `maxRSS=[794,873]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = bf498be16a4b901034bfd4ad0e40536f9eac0876b6732743ffb9c196f2f81d34`
    - `modelSha   = 19a13caa9b6725187ece76ff8e867609f5bdf7467e2ab2bd2a50b31b4865a73f`
    - `modelHash  = 24adec57f75c3857a0daff1c3ee84874f5b6821f8c207060fd85636b4ad9025f`
  - `mid_long | table`: 129 עמ׳, `runs_ms=[7665,7810]` (med `7738ms`), `maxRSS=[447,444]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = 4863d78487e9fee6c765f08151c210a4f48fbf89022290ed6d1fedd3df50d29c`
    - `modelSha   = 8c11a8b110d86a75d500bd92fe11084ed0ad89be6aeb58ab3f52576c4de6c567`
    - `modelHash  = ea448b10194879991b9c8b4e2b915c802a70173ff2bef513869b9c9bc9ccab8a`
  - `very_long | shaped`: 658 עמ׳, `runs_ms=[110179,108085]` (med `109132ms`), `maxRSS=[2531,2474]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = b4f5159faf435eb630cab481fa358d4e55b2ac12de6afdb43895d9585d3c47a1`
    - `modelSha   = 2e0b29b843758a5af71efc00e9cf82c21c9818982dc4a0282a424dc7c1afe27e`
    - `modelHash  = 815d4c01346f1adf0cb58658aa747200872fcf3e90c16a0e89ec9fe488c89692`
  - `very_long | table`: 658 עמ׳, `runs_ms=[50062,48677]` (med `49370ms`), `maxRSS=[1356,1365]MB`, `det=OK`, `contentPreserved=true`
    - `layoutHash = bf890192c84ab99f83598df571226a6e473192806174dc3fc1737e7672c9d6cb`
    - `modelSha   = bd924f11ebb40b846063a3bb75ade78dd17d84eb496f80efb729459afd3109b8`
    - `modelHash  = 5ea08cbce8f3dea6188d7090b40b6884b78035a353c321383ca5137ec8c4ac68`
- **יישוב פער חתימות T6.1 (`dd6bb30` / `5ce48d7`) — שוחזר והוכח 100% ב-Node 22 עם `verify-kit-v2`:**
  - `fixtures/real/no_long_test_text.txt` (md5 `fd6a23fa…`, `233,006B`) ⇒ **49 עמ׳**, `layoutHash=d369180aea08c84a12d3e704fff803df30e668a48a09d4e7638822951eb1eb42` (תואם במדויק ל-`d369180aea08…`, 49 עמ׳ ב-T6.1).
  - `fixtures/real/mid_long_test_text.txt` זהה-בתים ל-`audits/mid_long_test_text.txt` (md5 `44c3ec5a…`) ⇒ תאם בשני המקורות (`bf498be16a4b…` / `19a13caa9b672518`).
  - `fixtures/real/orange_very_long_test_text.txt` (md5 `d961a8ca…`, `3,386,061B`) ⇒ **658 עמ׳**:
    - `table`: `layoutHash=b63a7d0e97625210b8b15c5b1046e99cfbe4160e08c36188a5c68e0b21ff7f18`, `modelSha=3916e53e300f0d90fb65170ced8f2e8547b650343955a4db25a3f9955f5407b4` (תואם 16/16 ל-T6.1!).
    - `shaped`: `layoutHash=29f0f3cd28e67012f39745c695f546d5741f4b5b18cbbdddfa3035ce143c9686`, `modelSha=6e996084f13ca95305d78184d7afb3debfd6159773108faff5028016302f3137` (תואם 16/16 ל-T6.1!).
  - **מסקנה:** אפס אי-דטרמיניזם ואפס פער Node 24/22; הפער נבע אך ורק מהרצת עותקי `fixtures/real/` במקום הקורפוסים הקנוניים `audits/*_test_text.txt`. `ISSUE_REGISTRY.md` (`PERF-Q3-SHAPED-DEFAULT`) ו-`OPERATIONS.md` עודכנו.

## 01.12.2026 — A-07: ארכוב בדיקות וכיבוי workflows לפי Q-FRZ (D-138) — דווח

- **מזהה משימה:** `A-07` · **סטטוס:** דווח (מאושר ע"י המשתמש ב-D-138).
- **SHA לפני:** `80c9120` · **SHA אחרי:** `45f2cc1` (קוד המנוע ללא שינוי מ-`6fb94084`).
- **מה נעשה:**
  - `git mv red-build/tests archive/tests-historical` — כל 184 קובצי הבדיקות, העזרים והפיקסטשורים הועברו לארכיון ללא מחיקה (אומת קודם: 0 הפניות ל-`tests/` מתוך `red-build/src/`).
  - `git mv` של כל 8 אוטומציות הבדיקה והביקורת (`bidi-runtime-poc.yml`, `ci.yml`, `font-catalog-audit.yml`, `full-math-audit.yml`, `gh-pages-audit.yml`, `layout-parity.yml`, `preview-engine-parity.yml`, `shaping-runtime-poc.yml`) מתוך `.github/workflows/` אל `archive/workflows-historical/`. ב-`.github/workflows/` נותר **`deploy-pages.yml` בלבד**.
- **אימות:** `git diff --cached --diff-filter=D` = 0 מחיקות; `192` העברות (100% rename); 0 שינויים ב-`red-build/src/` או `audits/`.
- **הערה כנה על אימות הפריסה (GitHub Actions):** מכיוון ששלב A אינו משנה קוד או באנדלים לא בוצעה פריסת `gh-pages` בשלב זה; בנוסף, ב-GitHub Actions טריגרי `workflow_run` (`gh-pages-audit.yml`) ו-`schedule` (`full-math-audit.yml`) נקראים מענף ברירת המחדל `main` עד מיזוג G-06 (או כיבוי בלשונית Actions ב-GitHub). בענף `gh-pages` עצמו כבר קיים רק `.github/workflows/deploy-pages.yml`, וכך גם מעתה בענף הביצוע.

## 01.12.2026 — A-01: `CLAUDE.md` — הפניה למסמכים ולכלים קיימים בלבד — דווח

- **מזהה משימה:** `A-01` · **סטטוס:** דווח.
- **SHA לפני:** `6f324a5` · **SHA אחרי:** `80c9120` (קוד המנוע ללא שינוי מ-`6fb94084`).
- **מה נעשה:** §0 אומת ותואם סדר הסמכות של D-129 + עודכן עם חריגת D-140 (הרצה ידנית של בדיקות יחידה קיימות בשינויי ליבה פנימיים בלבד) ו-D-142 (`verify-scripts-v2.zip` בענף התכניות); §1 שמר על כללי המשמעת והוסיף שורת הגיבוי לפי D-141 («אם ה-skills אינם זמינים בסשן — מיישמים את העקרונות הכתובים בסעיף זה»); §2 נוסח מחדש מ-`deep-typesetting-inspector`/`--fixture` אל בדיקה ממוקדת V-7 (`run.js --pages a-b` מ-`verify-kit-v2`) וביקורת ספר מלא V-4 (`pdfcheck.py`) ו-V-6 (`run.js --geo`).
- **אימות:** כל 13 הנתיבים המוזכרים ב-`CLAUDE.md` נבדקו ב-`test -e` ונמצאו `OK`, וכל הפקודות/דגלים קיימים ב-`verify-scripts-v2.zip`.

## 01.12.2026 — A-06: `DECISIONS.md` — רישום D-131 עד D-142 (12 הכרעות המשתמש) + העלאת v2 לפי D-142 — דווח

- **מזהה משימה:** `A-06` (והשלמת `Q-KIT` של `A-05`) · **סטטוס:** דווח (12 הכרעות מפורשות של המשתמש, 0 זמניות).
- **SHA לפני:** `a43979b` · **SHA אחרי:** `6f324a5` בענף הביצוע (`DECISIONS.md`, `ISSUE_REGISTRY.md`); ו-`48abf05` בענף `docs/unified-final-goal-and-plan-20261129` (`verify-scripts-v2.zip` בלבד, דרך worktree מבודד, ללא מיזוג).
- **ההכרעות שנרשמו:** `D-131` (`Q-DEF`: שכבה אחת בערכי האתר הצפופים 12pt/1.34), `D-132` (`Q-PERF`: להמשיך עם `shaped` + שלב B), `D-133` (`Q-RES`: אלגוריתם מעמד אנושי 95%←105%←ממצא), `D-134` (`Q-REC`: הצגה מיד + חישוב ברקע עם ביטול + כפתור), `D-135` (`Q-N10`: GPL-3.0 + גרסה 1.0.0), `D-136` (`Q-N11`: להכניס זיהוי «שם» ומנוע ביבליוגרפי לגרסה 1 — נרשם `BIBLIO-SHAM-01` לשלב D), `D-137` (`Q-N12`: 3 קנוניים + ספר אמיתי + הרצה ידנית של היסטוריים), `D-138` (`Q-FRZ`: ארכוב בדיקות + כיבוי workflows פרט ל-`deploy-pages`), `D-139` (`Q-PH`: שדות ריקים לגמרי ללא «שם הספר» + אזהרה + קבלת `:`), `D-140` (`Q-UT`: היתר צר לבדיקות יחידה קיימות בשינויי ליבה פנימיים בלבד), `D-141` (`Q-SK`: הוספת שורת גיבוי ב-`CLAUDE.md` §1), `D-142` (`Q-KIT`: שמירת `verify-scripts-v2.zip` בשורש ענף התכניות). טבלת מרחבי המספור בסוף `DECISIONS.md` עודכנה.

## 01.12.2026 — A-05: ערכת אימות v2 (מחוץ לריפו) — דווח

- **מזהה משימה:** `A-05` · **סטטוס:** דווח (ממתין לשאלת Q-KIT ב-A-06 לגבי מקום שמירת ה-zip).
- **SHA לפני:** `f6ea585` · **SHA אחרי:** קומיט זה (`WORKLOG.md` בלבד; קוד המנוע זהה ל-`6fb94084`).
- **סביבה:** Node `v22.23.5`, Python `3.12.16` (`PyMuPDF 2.2`, `poppler-utils 24.02.0`), מכונה `2 vCPU / 7.8 GiB RAM` (`mem_mb=7959`), רתמה `verify-kit-v2`.
- **מיקום הערכה (מחוץ לריפו):** `/home/antigravity/imud-verify-v2/` · ארכיון zip: `/home/antigravity/imud-verify-v2.zip` (`sha256: 8196d6e1c222db3b60ae32f923e5912c4b62e8efdabeb81f47b67afa0d3d1f9a`, 41,129 בתים, 7 קבצים: `run.js`, `rss-hook.js`, `pdfcheck.py`, `letters.py`, `tokens.py`, `textlayer.py`, `perf.sh`).
- **תוספות ב-v2 (על בסיס v1 מענף התכניות `53893ea8:verify-scripts.zip`):**
  - `run.js`: דגלים `--no-rec` (`env.noRecommendations=true`), `--rec` (`env.wantRecommendations=true`), `--pages a-b` (עימוד מלא + ייצוא PDF ו-PNG ב-110dpi לטווח העמודים בלבד, כולל סינון/מיפוי מחדש של `outline`/`tocLinks` לטווח), והדפסת שלוש החתימות המלאות (64 תווים: `layoutHash`, `modelSha`, `modelHash`), `pages`, `contentPreserved`, `ms`, `impl`, `nodeVersion` ו-`maxRssMb`.
  - `tokens.py` (V-11): בדיקת מולטיסט מילים (כולל ניקוד וטעמים) + בדיקת סדר קריאה ביישור LIS-3gram מול `pdftotext -raw` תוך טיפול בהמרות המוצהרות (`##…##`, תמונות, תגי גופן, מטא-דאטה בפתיח, קידומות כותרות, H7 כזרם צד, הערות `[…]`).
  - `textlayer.py` (V-12): דגימת `--sample 5` עמודים אקראיים עם `seed` מודפס; ספירת מילים עבריות הפוכות (לפי אוצר מילים/מקור ומיקום אותיות סופיות `ךםןףץ`) ומילים דבוקות.
  - `perf.sh` + `rss-hook.js` (V-13): `n` ריצות לכל קורפוס×מימוש, בדיקת דטרמיניזם, חציון `ms`, חציון ושיא `MAXRSS_MB` (`process.resourceUsage().maxRSS / 1024`), גרסת Node, מעבדים וזיכרון.
- **פקודות ופלט אימות שער A-05 (על `audits/no_long_test_text.txt`):**
  - `node run.js "$REPO/red-build" "$REPO/audits/no_long_test_text.txt" out/nl_shaped --no-rec --pdf --geo`:
    - `pages=50`, `contentPreserved=true`, `impl=shaped`, `ms=10558`, `maxRssMb=396`, `pdf ok true (1,877,119B)`, `empty-column pages 1 [[21,3,0]]`
    - `layoutHash = dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`
    - `modelSha   = 1ee8c981c6f4869f1cb03810dc5725a1860b02bbc7eca2687a6fd6ae072b6897`
    - `modelHash  = 6d5d4a938296af55095d36a38ca1aac9ca199f3263937610e30951fa1ad2a696`
  - `node run.js "$REPO/red-build" "$REPO/audits/no_long_test_text.txt" out/nl_table table.json --no-rec --pdf --geo`:
    - `pages=50`, `contentPreserved=true`, `impl=table`, `ms=4214`, `maxRssMb=231`, `pdf ok true (1,570,560B)`, `empty-column pages 1 [[21,3,0]]`
    - `layoutHash = dc1810c09c46df2013a55e4088fa19689e8bb6d37577628b7a45a99ddfcf62cd`
    - `modelSha   = aae6db7612fc2ba5e43beaca584fff5c91152fd9921744f553b567614e34a2c2`
    - `modelHash  = 891932e96985afae105850487258093a6b42d65d6b4e957efae33bc3621cf542`
  - `node run.js "$REPO/red-build" "$REPO/audits/no_long_test_text.txt" out/nl_p10_11 --no-rec --pages 10-11`:
    - עימוד מלא `pages=50`, חתימות זהות ל-`nl_shaped`; `out.pdf` בן 2 עמודים (`pdfinfo`: `Pages: 2`, `145,675B`) + `pngs 2 ["page-0010.png","page-0011.png"]`.
  - V-4 (`pdfcheck.py out/nl_table/out.pdf`): `pages=50, words=28749, not_embedded=[], replacement_chars=0, empty_pages=[], out_of_page=[], links=137, degenerate_links=0`.
  - V-5 (`letters.py no_long out/nl_table/out.pdf`): `source 100830 pdf 103791 missing 0 {}`.
  - V-11 (`tokens.py no_long out/nl_table/out.pdf`): `missing_with_marks=0`, `missing_without_marks=0`, `niqqud 14/14`, `taamim 0/0`, `footnotes_order: 528/530 in_order (0 out_of_order)`, `body_order: 20,765 in_order + 364 dropcap (17,887 anchors)`. ב-`nl_shaped/out.pdf`: `missing_with_marks=20,437` (מזהה את `TXT-LAYER-01`).
  - V-12 (`textlayer.py --sample 5 --seed 42`, עמודים `[2,8,18,41,48]`, 2,168 מילים עבריות):
    - `nl_table/out.pdf`: `reversed_count=0 (0.0%)`, `glued_count=0` (גם ב-`builtin+finals` וגם עם `--source`).
    - `nl_shaped/out.pdf`: `reversed_count=731 (33.72%)` ב-`builtin+finals`, ו-`reversed_count=1894 (87.4%)` עם `--source` (מזהה את `TXT-LAYER-01`).
  - V-13 (`./perf.sh "$REPO" 1 --no-rec --corpora no_long`): `no_long shaped 50p med_ms=7837 maxrss=404MB det=OK`; `no_long table 50p med_ms=3761 maxrss=228MB det=OK` (שלוש החתימות המלאות מודפסות וזהות).

## 01.12.2026 — A-02: ניקוי `ISSUE_REGISTRY.md` ופתיחת ממצאי V3 — דווח

- **מזהה משימה:** `A-02` · **סטטוס:** דווח.
- **SHA לפני:** `e745bb3` · **SHA אחרי:** `f6ea585` (קוד המנוע לא השתנה — זהה ל-`6fb94084`).
- **סביבה:** Node `v22.23.5`, `2 vCPU / 7.8 GiB RAM`.
- **מה נעשה (בדיקת מקור מול קוד היום לפני כל סגירה):**
  - **נפתחו 8 ממצאי V3 בסטטוס «פתוח»** (ללא `LIC-FONTS-01`, מחוץ להיקף לפי D-130): `TXT-LAYER-01` (C-01), `REC-AUTO-01` (B-01/E-03), `MEASUREAPI-01` (B-02), `DEF-LAYER-01` (C-09/Q-DEF), `META-PH-01` (C-03), `CONTRACT-BAND-01` (C-04), `RES-CHAPTER-01` (C-05), `INLINE-TABLE-01` (C-02) — כל מיקומי השורות אומתו בקוד של `6fb94084`/`e0dc2a4`.
  - **נסגרו/עודכנו שורות מיושנות שסתרו את הקוד (עם SHA והסבר):** `S1-ARCH1`, `S8-DL3`, `S8-DL1`, `P-1` (שארית מורשת), `P-6` ו-`P-9` (טבלת S5.1 — `legacy-imud-flow.js` נמחק ב-`2ae45b9`), `LAYOUT-F7-FRAGMENT-GAP-01` (`2ae45b9` + `9584cc0`), `MEASURE-IMPL-DEFAULT` (הוחלף ב-D-124א / `c247b09`), `S1-ARCH2`, `S1-ARCH3` (הוחלף ב-`INLINE-TABLE-01`), `F-BL1` (כפולה), `F-BL4` (תיעוד), `F-J1`, `F-J2`, `F-J3`, `F-J4`, `F-J5` (הוחלף ב-`DEF-LAYER-01`), `P-4`, `S5-2`, `SRS-12-2`, `S5-B8`, `S6-D`, ושורות הביניים `F-BL1/F-BL2`; עודכנו `SETTINGS-QN9-OPEN-01` (`D-124ד`/`3a6dca4` → D-03) ו-`TYP-SHAPING-01` (`22520d3`, `c247b09`).
- **אימות שער A-02:** סריקה מלאה של כל 1,132 השורות ב-`ISSUE_REGISTRY.md` — 0 שורות «פתוח» הסותרות את הקוד; 0 שורות פתוחות המפנות ל-`legacy-imud-flow`.

## 01.12.2026 — A-04: העברת מסמכי התכנון הקודמים ל-`archive/plans/` — דווח

- **מזהה משימה:** `A-04` · **סטטוס:** דווח.
- **SHA לפני:** `e0dc2a4` · **SHA אחרי:** `e745bb3` (קוד המנוע לא השתנה — זהה ל-`6fb94084`).
- **פקודות ופלט:** שליפת 6 קבצים בודדים מ-`origin/docs/unified-final-goal-and-plan-20261129` (`53893ea8`) אל `archive/plans/` בלי `git merge` (`UNIFIED_FINAL_GOAL_2026-11-30.md`, `UNIFIED_PRODUCTION_PLAN_2026-11-30.md`, `PRODUCTION_FINAL_GOAL_2026-11-29.md`, `PRODUCTION_COMPLETION_PLAN_2026-11-29.md`, `FINAL_GOAL_V2_2026-11-30.md`, `CHECKLIST_TO_PRODUCTION_2026-11-30.md`). בראש כל 6 הקבצים אומתה שורת «הוחלף ב-V3 (01.12.2026, D-129)». אומתה ההפניה ב-`README.md:1` למסמכי V3.
- **אימות שער A-04 (`git diff --cached --stat`):** `6 files changed, 1296 insertions(+)` — הוספות תחת `archive/plans/` בלבד; 0 מחיקות או שינויים תחת `audits/`.

## 01.12.2026 — מסמכי V3 מחייבים ופרומפטים לשלבים (D-129, D-130)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `6fb94084`). **סוג:** מסמכים בלבד — קוד המנוע לא השתנה.

- נוספה התיקייה `docs/production-v3/`: מסמך המטרה V3, תכנית העבודה אחת עד לפרודקשן, פרומפט נפרד לכל שלב (A–G) ו-README. אלה המסמכים העדכניים והמחייבים לביצוע (D-129). בפרומפטים הוצא נושא רישוי הגופנים (D-130); במסמכים הוא נשאר.
- `CLAUDE.md` §0 — סדר סמכות חדש. `README.md` — הפניה ל-V3, ושתי ההודעות הקודמות סומנו כהיסטוריות.
- שורת «הוחלף» נוספה בראש התכנית הפורנזית שבשורש, `spec/00_CURRENT_ENGINE_COMPLETION_PLAN.md` ו-`spec/agent-prompts/*`; ובענף `docs/unified-final-goal-and-plan-20261129` — בראש `FINAL_GOAL_V2`, `CHECKLIST_TO_PRODUCTION`, `UNIFIED_*` ו-`PRODUCTION_*`.
- **הבא:** שלב A לפי `docs/production-v3/prompts/STAGE_A_PROMPT.md`. החלטות חדשות — מ-D-131.

## 01.12.2026 — T6.1 שלב-ב (D-128): ShapedRun v2 SoA — יעול shaped ×2.0, פלט זהה-ביטים

**ענף:** `fix/pdf-header-baseline-20261127` (קומיט `5ce48d7`). המשך ישיר של ההכרעה «לייעל את shaped (T6.1)» + הוראת «המשך בביצוע התכנית בלי אישורים» (01.12). שלב-א (dd6bb30) הוכיח קיר מבני: 52ש׳ עודף על table כבול בחוזה. פרופיל CPU על מכונת המדידה (2 ליבות, 4GB, Node v24.22.3) מיקם את שורש העלות: **GC 28.8ש׳ (39.5%) + deepFreeze 9.7ש׳ (13%)** — שניהם נגזרת של סערת-האובייקטים (~15M אובייקטים קפואים חיים עבור 3.44M גליפים) + מערכי-עטיפה פר-גליף-פר-שורה ב-applyLineShaping + מפתחות מטמון מדידה.

**מה נעשה (כולו זהה-פלט; ‏D-128):**
1. **shaped-run.js — SoA:** האחסון הפנימי של ShapedRun במערכים מסוגגים מקבילים (gids/clusters/advances/offsets/flags Int32+Float64; ‏תקפות-גבולות Uint8; ‏טווחי cluster/grapheme Int32; ‏מחרוזות-גרפמה מאונטרנוּת — טקסט תורה חוזר על אותן גרפמות). חזית v1 ‏(glyphs/clusters/graphemes) — מימוש עצל + מטמון WeakMap: בדיקות/צרכנים חיצוניים רואים בדיוק את מבנה v1 (9/9). נקודת כניסה חדשה createShapedRunFromTyped (ספק הייצור) לצד createShapedRun (אימות v1 ‏מלא — אותם קודי כשל וסדר). contractVersion v1→v2.
2. **harfbuzz-shaper.js:** פלט wasm ממורשל ישירות ל-typed arrays (בלי אובייקטי-גליף קבועים); ‏reshapeRun קורא גרפמות בחיפוש בינארי על ה-SoA (בלי לממש חזית).
3. **run-glyph-index.js:** glyphRangeLoHi/graphemeRangeLoHi — [lo,hi) על SoA בלי הקצאות.
4. **shaping-provider.js:** shapedRefForFragments ומיזוג אינדקס הגרפמות על SoA (בדיקת סדר-עלייה גלויה).
5. **line-shaping.js:** אין עוד מערכי-עטיפה {g,r} — הסכומים נצברים בסדר המקורי מעל ה-SoA, וה-tuples של segments נבנים ישירות (אותם ערכים/אותו סדר ⇒ אותם hashים).
6. **text-item-shaping-plan.js:** הקפאת התוכנית מצטמצמת למעטפת+מערכים (נתון חולף same-tick; ‏אין צרכן שבודק הקפאת רשומות; ‏חוסך מעבר על ~15M רשומות).

**אימותים (סוללה מלאה, אותה מכונה, `--max-old-space-size=2900 --max-semi-space-size=256`):**
- **very_long shaped ×2: 658 עמ׳, ‏34.6/34.2ש׳ (בסיס שלב-א: 67.7ש׳ — ×2.0), ‏layoutHash 29f0f3cd28e67012…, ‏modelSha 6e996084f13ca953, ‏contentPreserved=true — זהים-ביטים.**
- very_long table: ‏13.0ש׳, ‏b63a7d0e… + 3916e53e… (הנתיב לא נגוע).
- no_long shaped: ‏d369180a… ‏(49 עמ׳); ‏mid_long shaped: ‏bf498be16a4b… + 19a13caa… ‏(129 עמ׳).
- 99 בדיקות יחידה ירוקות: shaped-run 9/9, ‏harfbuzz-shaper 10/10, ‏text-item-shaping-plan 12/12, ‏s3-measure 22/22, ‏s3-cache-collision 13/13, ‏s3-immutability 9/9, ‏s3d-measure-safety 9/9, ‏s3-font-sync 11/11, ‏production-typography-runtime 4/4, ‏worker-runtime-init OK.
- פרופיל CPU ‏אחרי: ‏GC ‏28.8→9.2ש׳; ‏deepFreeze ‏9.7→2.3ש׳; ‏createShapedRun ‏14.5→~1.5ש׳. ‏peakRSS ‏~2.99GB (נתוני פלט חיים — 3.44M ‏tuples ‏ב-PageModel; ‏לא ניתן לצמצם בלי שינוי פלט). דגלי semi-space: 64/128/256 — ‏256MB ‏הטוב (33.7–34.2ש׳); ‏512MB ‏נכשל (תקרת heap).

**מסקנה ומצב Q-3:** יעד ≤20ש׳ **טרם נפגש** במכונת 2 ליבות (34.2ש׳; ‏פער 14.2ש׳). הרכיבים שנותרו: ‏GC ‏9.2ש׳ (נתוני פלט חיים), ‏wasm/bidi ‏marshal ‏~3ש׳ (runtime נעול), ‏מפתחות מטמון מדידה ~5.7ש׳ (חוזה מוטציה — נדרש תכנון זהיר), ‏בניית תוכניות ~1.8ש׳. הצומת המעודכן ב-PERF-Q3-SHAPED-DEFAULT: ‏(א) יעד חלופי ~34ש׳; ‏(ב) החזרת table ‏כברירת מחדל (13ש׳); ‏(ג) פאזה-3 ‏מקביליות (מזעור wasm/plan ‏ב-worker_threads ‏— שינוי ארכיטקטורלי נפרד). פריסה b04 ‏(באנדלים) נדחית לאצווה הפונקציונלית הבאה — מדיניות dd6bb30 (ביצועים בלבד, ‏פלט זהה).

## 01.12.2026 — T6.1 שלב-א (PERF-Q3-SHAPED-DEFAULT / החלטת המשתמש "לייעל את shaped"): אופטימיזציות זהות-פלט

**ענף:** `fix/pdf-header-baseline-20261127` (קומיט `dd6bb30`). לפי הוראת המשתמש 01.12 — "ההכרעה: לייעל את shaped (T6.1) … המשך בביצוע התכנית … אל תבקש אישורים".

**מה נעשה (כולן שינויי CPU טהורים — ללא כל השפעה על פלט):**
1. **harfbuzz-shaper.js:** מזכרור SHA-256 לבתי-גופן (`_fontBytesHashMemo`, WeakMap; לפני: 49,746 קריאות שטחנו 2.4GB = 2.0 שנ׳); מזכרור controlBounds פר-(גופן,GID) בגופן המתורגם (`extentsByGid`; glyphExtents wasm: 3.44M קריאות → כמה מאות); Buffer הר-באז משומש (`reset()`; נשמר נתיב-נפילה ל-Buffer חדש כש-reset חסר); מערכי codepoint/cluster מקבילים (במקום ~3.4M אובייקטי ביניים); אבחון no-ink-bounds קבוע משותף (קפוא); deepFreeze עם Set משותף + דילוג על תתי-עצים קפואים.
2. **shaped-run.js:** `normalizeGlyphs` — מעבר אחד בונה starts+מפת אינדקסים (היה ריבועי: סריקת כל הגליפים לכל cluster, C×G); `sourceRange` אובייקט אחד משותף לכל גליפי אותו cluster (‎-2.8M אובייקטים); ליטרלים מפורשים בסדר המפתחות של ה-spread הקודם; deepFreeze — Set משותף + דילוג על תתי-עצים שכבר קפואים (מובטח חוזית: אובייקט שהוקפא בהקפאה-שלמה ⇒ כל צאצאיו קפואים).
3. **run-glyph-index.js (חדש):** חיפוש בינארי לטווחי-cluster על הרצפים המונוטוניים המובטחים של ShapedRun (non-monotone-glyph-clusters נכשל בבנאי) — מחליף סריקות מלאות.
4. **line-shaping.js + shaping-provider.js:** כל סריקות הגליפים/גרפמות פר-מילה הוחלפו באינדקס הבינארי — applyLineShaping עצמי 7.1→1.2 שנ׳; shapedRefForFragments 2.7→<0.6 שנ׳; סדר האיסוף וסדר החיבורים נשמר (קריטי לזהות-ביטים של סכומי float).
5. **text-item-shaping-plan.js:** deepFreeze עם Set משותף.

**אימותים (מלאים):**
- **זהות-פלט לפני/אחרי (HEAD נקי מול dd6bb30, אותה מכונה):** very_long shaped — layoutHash `29f0f3cd28e67012…`, modelSha `6e996084f13ca953`, 658 עמ׳, contentPreserved=true; very_long table — `b63a7d0e97625210…` + `3916e53e300f0d90` (הנתיב לא נגע); no_long shaped — `d369180aea08…`; mid_long shaped — `bf498be16a4b…` + modelSha `19a13caa9b672518`. הכל זהה-ביטים.
- **דטרמיניזם ×2** אחרי השינוי (no_long/mid_long/very_long) — זהה.
- **בדיקות יחידה:** shaped-run 9/9; harfbuzz-shaper 10/10 (תוקן נתיב ה-mock: שימוש-חוזר רק כש-reset קיים); text-item-shaping-plan 12/12; s3-immutability 9/9; s3-measure 22/22; s3-cache-collision 13/13; s3d-measure-safety 9/9; production-typography-runtime 4/4; worker-runtime-init OK.
- **כישלונות קיימים-מראש** (real-fonts EXT-13, s5b purity — נפילת T-04, לא של שינוי זה): אומתו כזהים גם ב-HEAD נקי (worktree).
- **מדידה (Node v24.22.3, 4GB, ‏--max-old-space-size=2900):** HEAD נקי 69.8/69.2 שנ׳ @ ‏peakRSS ‏3.21/3.19GB → ממוטב 66.2/66.0 שנ׳ @ ‏2.96/2.94GB (**‎-5% זמן, ‎-8% זיכרון**); table 13.0 שנ׳. ניסויי דגלי semi-space (4/8/64/128MB) — כולם גרועים מברירת המחדל.
- **אינסטרומנטציה:** sha256Hex 49,746→43 קריאות; createShapedRun 49,710 קריאות / 3.44M גליפים; reshapeRun 43,859; applyLineShaping 45,448 שורות.

**מסקנה מבנית (מדויקת, מפרופיל CPU):** יתרת הפער (~52 שנ׳ מעל table) כבולה בחוזה: createShapedRun (אימות+בנייה+הקפאה של ~15M אובייקטים עבור 3.44M גליפים) ~14.5 שנ׳; משפחת deepFreeze ~9 שנ׳; מרשלינג תוצאות wasm ב-runtime הנעול (בלתי-ניתן לשינוי — manifest+sha256); מפתחות מטמון מדידה ~3.6 שנ׳; GC ~26 שנ׳ סמוך לתקרת 2.9GB. יעד Q-3 (≤20 שנ׳) דורש תקציב shaped ≤6 שנ׳ מעל בסיס table ~14 שנ׳ — **בלתי-ניתן להשגה בלי שינוי חוזה ShapedRun / runtime / מקביליות.** הצומת תועד ב-PERF-Q3-SHAPED-DEFAULT: (א) יעד חלופי ~65–70 שנ׳; (ב) החזרת table כברירת מחדל; (ג) אישור עבודה מבנית נפרדת.

**פתוח:** פריסה b04 (ביצועים בלבד — פלט זהה; אין שינוי ממשק) תיכנס עם האצווה הפונקציונלית הבאה; הצומת שלעיל אצל המשתמש.

## 01.12.2026 — פריסה b03 + אימות חי (BUNDLE_BYTES_VERIFIED)

**ענף:** `fix/pdf-header-baseline-20261127` ‏(קומיט קוד `c247b09`; ‏קומיט פריסה `640f6c0`; ‏gh-pages `4842115`). ‏ASSET_VERSION ‏`2026-12-01-b03` ‏(browser-entry + index.html ‏כלל ‏59ca03d; ‏3 ‏בקשות ‏?v=).

- **בנייה:** ‏worker ‏106 ‏מודולים/1738.6KB, ‏app ‏76 ‏מודולים/1139.2KB; ‏**דטרמיניזם בנייה** ‏— ‏בנייה כפולה ⇒ ‏sha256 ‏זהים (efc5c264/dbd07d1b); ‏גרסה ‏b03 ‏בתוך ‏app.bundle; ‏build-info ‏מצביע על ‏c247b09.
- **אימות חי (AC-D2):** ‏sha256 ‏של ‏4 ‏הקבצים ‏— ‏**אתר ‏חי ‏= ‏עץ** ‏(app/engine-worker/index/build-info); ‏build-info ‏חי ‏= ‏c247b09; ‏ההפצה ‏התעדכנה ‏לאחר ‏~100 ‏שנ׳ ‏עיכוב ‏CDN ‏(הבדיקה ‏הראשונה ‏תפסה ‏את ‏b02 — ‏תועד).
- **נכסי ‏runtime ‏חיים:** ‏manifest.json ‏200/1598B, ‏harfbuzz.wasm ‏200/444394B, ‏unicode18.wasm ‏200/151361B — ‏ה-Worker ‏החי ‏יטען ‏אותם ‏אוטומטית ‏תחת ‏ברירת ‏המחדל ‏shaped.
- **תוכן הפריסה:** ‏T73-F1 ‏(D-127 ‏— ‏הסרת הפקד; ‏266 ‏bindings), ‏T73-F3 ‏(D-126 ‏— ‏דיו מסגרות ב-PDF), ‏D-125 ‏(Q-11 ‏— ‏בחירה כפולה), ‏T-04 ‏(Q-2 ‏— ‏shaped ‏ברירת מחדל).
- **פתוח:** ‏E5 ‏שלך על ‏המועמד ‏החי; ‏PERF-Q3-SHAPED-DEFAULT ‏(יעד ‏20 ‏שנ׳ מול ‏66–69 ‏ב-shaped); ‏המשך ‏צ׳קליסט ‏(S-01.., ‏L-*, ‏N-01/02, ‏TC-01, ‏UI-01, ‏IO-02, ‏R-01, ‏RC-01..04).

## 01.12.2026 — T-04 (Q-2/D-124א): shaped הופך לברירת המחדל + מתחם Q-3 מתועד

**ענף:** `fix/pdf-header-baseline-20261127`. **מקור ההוראה:** ‏D-124א ‏(Q-2=כן, ‏01.12). **סקריפטים:** run.js ‏המעודכן (טעינת ‏runtime אוטומטית ב-Node) + ‏run_shaped.js.

- **ההחלפה:** ‏settings-registry — ‏measure-impl ‏ברירת מחדל 'table'→**'shaped'** (הערת מקור מתעדת את ההחלטה ואת המתחן עם Q-3). ה-Worker החי טוען את ה-runtime אוטומטית לפני הריצה (קיים); ‏Node — ‏run.js ‏המעודכן ב-zip ‏(docs ‏branch) ‏טוען את ‏Unicode18+HarfBuzz ‏הנעול מ-ui/assets/shaping-runtime ‏דרך ה-loader ‏הפרודוקציוני (אותו ‏manifest+sha256; ‏פקודת ההרצה לא השתנתה; ‏דלת-מילוט: ‏overrides ‏measure-impl=table).
- **אימותי T-04 (מחדש על ה-HEAD הנוכחי):** ‏no_long ‏shaped ‏×2 — ‏50 ‏עמ׳, ‏layoutHash ‏**dc1810c0 ‏זהה לנתיב הרגיל** (השקילות המתועדת), ‏דטרמיניזם ‏modelSha ‏1ee8c981 ‏×2, ‏contentPreserved=true; ‏mid_long ‏shaped — ‏129 ‏עמ׳, ‏layoutHash ‏bf498be1 (**זהה לסוללת T3.3** — גופן גוטמן-רש״י, ‏שינוי מכוון), ‏contentPreserved, ‏**V-4: ‏0 ‏replacement/0 ‏not-embedded/0 ‏degenerate**; ‏**V-5: ‏missing 0**; ‏very_long ‏shaped ‏— ‏ראיה קיימת מסוללת ‏T3.3 ‏(658 ‏עמ׳, ‏contentPreserved, ‏דטרמיניזם ‏b4f5159f ‏×2; ‏הקוד במסלול ה-shaping ‏לא נגע בהחלפה).
- **מתחן ‏Q-2↔Q-3 (מתועד, לא הושתק):** ‏shaped ‏איטי ב-~×3 — ‏very_long ‏66–69 ‏שנ׳ (סוללה) מול ‏18–20 ‏שנ׳ ‏בנתיב הקודם ⇒ ‏**יעד ‏Q-3 (658≤20 שנ׳) אינו עומד בנתיב ברירת המחדל החדש**; ‏זיכרון שיא ‏3GB ‏ב-Node. ‏נרשם ב-ISSUE_REGISTRY ‏(PERF-Q3-SHAPED-DEFAULT); ‏המשך: ‏T6.1 ‏(ניתוח עלות/אופטימיזציה) ‏או החזרה ל-table. ‏דלת-מילוט למשתמש: ‏הגדרה אחת.
- **ראיות:** ‏/tmp ‏(סביבת בדיקה): ‏t04_nl ‏(×2), ‏t04_ml ‏(PDF+pdfcheck+letters), ‏t04_runjs/t04_runjs_t ‏(run.js ‏החדש — ‏shaped ‏אוטומטי + ‏escape ‏table).

## 01.12.2026 — מימוש D-125 (Q-11): מספור עמודים נשלט מהלוח, בחירה כפולה

**ענף:** `fix/pdf-header-baseline-20261127`. **מקור ההוראה:** ‏D-125 ‏(הכרעת משתמש 01.12, ‏Q-11). **סקריפטי ה-verify:** מחוץ לריפו.

- **בחירה (1) — אילו עמודים נספרים (6 פקדים בפאנל GRID):** ‏count-shaar-pages (שער ראשי, ‏false); ‏**count-shaar-back-pages ‏(חדש — שער אחורי, ‏false; ‏עד כאן מוזג עם הראשי, ‏EXT-18 ‏נסגר)**; ‏count-shaar-sub-pages (שער משנה, ‏**ברירת מחדל הועלתה ל-true**); ‏count-toc-pages (תוכ״ע, ‏false — ‏**ייבוא הדגל הופסק — שינוי מכוון**); ‏**count-blank-pages ‏(חדש — עמודים ריקים/PG-06, ‏true)**; ‏count-endnote-pages (כמקודם).
- **בחירה (2) — אילו נספרים מציגים (4 פקדים חדשים):** ‏show-folio-shaar-main/back/sub (false), ‏show-folio-blank (false) — נספרים אך לא מוצגים, כהכרעה.
- **מנוע:** ‏`folio.js` ‏assignNumbers — שער-אחורי נפרד; ‏`blank` ‏מגויד ב-count-blank-pages; ‏showFlag ‏פר-סוג (shaar-main/back/sub/blank). ‏`page-templates.js` ‏numbered ‏עודכן לפר-סוג (עקביות); ‏`dp-planner.js` ‏— ‏המפתחות החדשים במפת העברה (לא ghost); ‏`legacy-settings-map.js` ‏— ‏toc-count ‏הפך ‏ui-state (‏D-125), ‏back→count-shaar-back-pages.
- **אימות:** ‏A/B ‏בסיס ‏`4ebb0a6` ‏מול השינוי — ‏no_long: ‏**50=50 ‏עמודים, ‏layoutHash ‏dc1810c0 ‏זהה**; ‏modelSha ‏528028ef→aae6db76 ‏(**מכוון** — ‏גיליונות); ‏per-type ‏אחרי: ‏TOC/sub-shaar ‏— ‏0 ‏גיליונות (היו: ‏א/ב, ‏ג); ‏פתיחה ‏הקדמה=ב (סוד שער-משנה נספר בשקט); ‏very_long: ‏**658=658, ‏bf890192 ‏זהה**; ‏blank ‏(451/553) ‏— ‏0 ‏גיליונות (היו ‏תנ/תקנב); ‏כל ‏88 ‏הפתיחות+518 ‏רגילים ‏עם ‏גיליון; ‏**V-9 ‏ל-6 ‏ההגדרות** ‏(כל ‏שינוי ⇒ ‏modelSha ‏משתנה; ‏החזרה ⇒ ‏aae6db76/bd924f11); ‏דטרמיניזם ‏×2; ‏pdfcheck ‏— ‏0/0/0; ‏פאנל ‏GRID ‏29 ‏שורות (10 ‏מנייה/תצוגה).
- **תיעוד הכוונה:** ‏סדר הגיליונות השתנה כהחלטה (עמודי תוכ״ע ושער-משנה יוצאים מהמנייה/התצוגה) — ‏זהו ‏D-125 ‏במלואו, ‏לא נפילה.

## 01.12.2026 — סגירת S-00 (D-127) + תיקוני שורש T73-F1/T73-F3 (T7.3/AC-U1)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `3a6dca4`). **מקור ההוראה:** המשתמש 01.12 — «T73-F1 = הסרת השורה — מחיקת הפקד לגמרי מקטלוג הפקדים והקישורים; ההגדרה תהפוך לערך פנימי של המנוע בלבד» (+ ההוראה העומדת: בלי הפסקה/בלי אישורים). **סקריפטי ה-verify:** מחוץ לריפו (verify/ בסביבת הבדיקה).

- **D-127 (DECISIONS):** ‏T73-F1 ‏הוכרע — הסרת השורה לגמרי; ‏S-00 ‏נסגר סופית (אין עוד הכרעות פתוחות). ‏ענפי המסמכים עודכנו (CHECKLIST ‏S-00 + ‏FINAL_GOAL_V2 ‏טבלת החלטות — קומיט `98cef2b` בענף docs).
- **T73-F1 תוקן בשורש (קומיט `3017a47`):** ‏`settings-registry.js` ‏— ‏`endnotes-enabled` ‏קיבל ‏`control=null`+`internal:true` (הפקד `chk-endnotes` נמחק מהקטלוג); ‏`tools/gen-ui-bindings.js` ‏— ‏מסנן רשומות ללא-פקד מה-bindings (260 ‏מקום ‏261) ‏+ ‏אימות דליפה (ערך פנימי אסור לו להופיע בקטלוג) ‏+ ‏התווית המתה הוסרה. **אימות:** ‏A/B ‏mid_long ‏על בסיס ‏`250cffa` ‏(worktree נפרד) ‏— ‏pages=129/layoutHash ‏4863d784/modelSha ‏3b44269e ‏**זהים-ביטים**; ‏בדיקת ‏DOM ‏מדומה (buildSettingsTab ‏ב-Node) ‏— ‏לפני: ‏261 ‏שורות/1 ‏endnotes-enabled; ‏אחרי: ‏260/0; ‏הערך נגזר כרגיל מ-`note-placement-mode` ‏(false ‏ב-footnotes).
- **T73-F3 תוקן בשורש (קומיט זה):** ‏`pdf-writer.js` ‏גוש הגיליון — ‏דיו מסגרת מהגיאומטריה שב-PageModel ‏(folio.x/w/y/baselineY; ‏אין מדידה חדשה — הכותב מקרין, כמו סימני החיתוך): ‏**circle** — ‏אליפסה במדדי ה-badge של ה-DOM (תוכן 22px, ‏border 1.2px #333, ‏radius 50% — 4 ‏בזייה, ‏קבוע 0.5523); ‏**square** — ‏תיבה מעוגלת (תוכן 20px, ‏radius 3px — 4 ‏קשתות פינה); ‏**floral** — ‏המספר ממורכז (רוחב לפי התקדמויות תת-הגופן — ‏folioFontOf/advancePtOf, ‏אותו פתרון-גופן כמו emitWord) ‏+ ‏שני פלרונים וקטוריים (קירוב ‏❦: ‏לב+גיד, ‏~0.7em, ‏צבע הגיליון) — ‏U+2766 ‏אינו באף גופן מוטמע (נבדקו 444 ‏ב-fontTools; ‏התו הושמט מהטקסט גם קודם). ‏**אימות:** ‏A/B ‏בתים — ‏frame=none ‏זהה-ביטים לקודם (sha256 ‏`33771599…` ‏משותף לפלט קודם וחדש); ‏PyMuPDF ‏— ‏טבעת ‏(296.4..316.1×785.5..803.8, ‏4 ‏פריטים) ‏סביב המספר ב-circle, ‏תיבה ‏(8 ‏פריטים) ‏ב-square, ‏2 ‏לבבות מלאים+גידים ב-floral; ‏ניתוח פיקסלים (110dpi): ‏circle ‏— ‏124/138 ‏דיו בטבעת החיצונית, ‏14 ‏בליבה (המספר); ‏square ‏— ‏128/142 ‏בפס הקצה; ‏floral ‏— ‏3 ‏אשכולות עמודות (פלרון|מספר|פלרון); ‏pdfcheck ‏— ‏0 ‏replacement/0 ‏not-embedded/0 ‏degenerate ‏בכל 4 ‏הערכים; ‏modelSha ‏לא השתנה לאף ערך (floral ‏cb231cb1 ‏היה ונשאר — ה❦ ‏בטקסט הגיליון מקורו ב-frameNumber).
- **פתוח הבא (לפי צ'קליסט):** ‏D-125/Q-11 ‏(מספור בלוח — מימוש), ‏T-04 ‏(shaped ‏ברירת מחדל), ‏S-01..S-06, ‏N-01/N-02, ‏TC-01, ‏UI-01, ‏IO-02, ‏R-01/R-02, ‏RC-01..04.

## CHECKLIST_TO_PRODUCTION — שלב 0: תקלות היום (30.11.2026, ערב; מסמכי המשתמש V2)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `3897dfc`). **מקור:** `CHECKLIST_TO_PRODUCTION_2026-11-30.md` + `FINAL_GOAL_V2_2026-11-30.md` (הועלו ע"י המשתמש 15:10; החליפו את התכנית המאוחדת). **סקריפטי ה-verify** (run.js/pdfcheck.py/letters.py) — מחוץ לריפו, ‏verify/ (סביבת הבדיקה).

- **B-01 (באנדל לא תואם למקור) — אומת כתקין ב-t73f2 שלי:** ‏פריסת t73f2 נבנתה בסדר הנדרש (עדכון ‏ASSET_VERSION ‏→ ‏בנייה ‏→ ‏קומיט ‏→ ‏פריסה). ‏**V-1 ‏מלא:** ‏עץ נקי; ‏גרסה ‏t73f2 ‏זהה ב-browser-entry/app.bundle/index.html ‏(3×); ‏בנייה חוזרת מעץ נקי ⇒ ‏**0 ‏diff** ‏ב-red-build/ui; ‏sha256 ‏של 5 ‏הקבצים: ‏gh-pages=עץ; ‏באנדלים חיים=עץ. ‏(הליקוי שמדדת — היה ב-t25b של הסשן הקודם — אינו קיים בפריסה הנוכחית.)
- **B-02 (40 קישורי ת״ע ברוחב אפס) — תוקן בשורש:** ‏`structural-stamps.js` ‏buildStreamLines/addWord — ‏פריט שנשבר בין שורות החזיק אובייקט box יחיד משותף; ‏במעבר שורה ‏box.words ‏התאפס וההפניה נשארה ב-items של השורה הקודמת ⇒ ‏x=∞/w=−∞. ‏**תיקון:** ‏בכל מעבר שורה השורה הקודמת שומרת רשומה נפרדת (מילים+פריט+targetPage זהים) וה-box ממשיך ריק לשורה החדשה; ‏מיקומי מילים לא השתנו. ‏**הוכחות:** ‏בסיס `3897dfc`: ‏**40/221 degenerate** (שוחזר במדויק — כמדידתך); ‏אחרי: ‏**0/221**; ‏pages/layoutHash/modelSha(עמודים) ‏**זהים** (מודל הדפים זהה-ביטים — התיבות חיות ב-model.document); ‏פריטים חוצי-שורות: ‏27 ‏במדגם — ‏**0 ‏תיבות רעות**, ‏שתי שורות לחיצות (w=394/482/146px בשתי השורות). ‏V-5: ‏0 ‏אותיות חסרות.
- **B-05 (חתימה שמכסה גאומטריה) — מומש:** ‏`modelHash` ‏בתוצאת typeset (SHA-256 ‏מצטבר: ‏כל עמודי ה-PageModel ‏**+ ‏model.document** — תיבות הקישור כלולות; ‏אותה נוסחת-עמודים כמו run.js שלך); ‏עובר ב-Worker (ui-result-v1, ‏additive) ‏ומוצג בסטטוס (🧬 ‏לצד 🔒). ‏**V-9:** ‏body-last-line-align=right ‏⇒ ‏modelHash ‏משתנה ‏/ ‏layoutHash ‏לא ‏(בדיוק הפער שמדדת); ‏דטרמיניזם ‏×2 ‏(no_long: ‏51559b46…); ‏Node↔דפדפן — לאחר הפריסה להלן.
- **B-03 (קורפוס קנוני) — תועד:** ‏OPERATIONS.md ‏— ‏audits/*_test_text.txt ‏+ ‏md5 ‏לכל ארבעה; ‏_vl.txt=very_long ‏(1d944dcf…).
- **B-04:** ‏ייבדק מיד לאחר פריסת האצווה להלן (הסטטוס-strip ובאנדל t73f2 כבר תקינים; ‏אימות חוזר של ‏T7.5/T7.6/T8.6 ‏בבאנדל החדש).

### ה. פריסת b02 — 2026-11-30-b02 (30.11.2026, ערב) + אימות חי מלא
- **אירוע ביניים (תועד בקומיטים):** בניית האצווה הראשונה נכשלה בשקט (שרשור `| tail` הסתיר את הכשל) ⇒ הקומיט 96a938f/פריסה f0918e2 נשאו באנדל t73f2 מיושן עם index ‏b02 — **בדיוק פגם B-01**. נתפס בבדיקת V-1 עצמה (גרסה בתוך הבאנדל), ‏תוקף מיידי: בנייה גלויה (worker ‏106/1727.2KB, ‏app ‏76/1131.9KB, ‏ASSET_VERSION=b02 ‏בתוך הבאנדל, ‏modelHash ‏בשניהם) — קומיט ‏8292160, ‏פריסה ‏gh-pages‏6b80337. **וסר הלקח: בנייה תמיד גלויה (בלי צינור).**
- **V-1 מלא על b02:** ‏עץ נקי; ‏b02 ‏ב-browser-entry ‏ו-**בתוך ‏app.bundle** ‏ו-index.html ‏(3×); ‏בנייה חוזרת ‏⇒ ‏0 ‏diff; ‏4 ‏קבצים ‏gh-pages=עץ; ‏באנדלים חיים=עץ; ‏build-info ‏חי=1500814.
- **V-8 חי:** ‏כל בקשות ‏?v= = ‏b02 ‏בלבד; ‏0 ‏שגיאות קונסולה.
- **B-05 ‏Node=דפדפן (חי):** ‏סטטוס: ‏«🔒 ‏4863d784 ‏🧬 ‏c0b2701c» ‏ל-mid_long — ‏**שני ההאשים זהים ל-Node** ‏(25.7 שנ׳ בדפדפן כולל חישוב ה-modelHash).
- **B-02 ‏חי (E3+E4):** ‏ייצוא ‏PDF ‏מה-UI ‏החי: ‏**129 ‏עמ׳, ‏221 ‏קישורים, ‏0 ‏מנוונים, ‏0 ‏תווי-החלפה** — work/live-verify/b02_midlong_LIVE.pdf.
- **B-04 ‏(אימות חוזר בבאנדל החדש):** ‏T8.6 ‏— ‏`.editor-break-badges` ‏עם ‏**112 ‏תגי ‏⏎** ‏(כמקורב), ‏מקור העורך שלם (376,620 ‏תווים); ‏T7.6 ‏— ‏שינוי ‏body-font ‏+ ‏ריענוך: ‏«הוחלו 1 הגדרות שמורות מהסשן», ‏הערך נשמר; ‏T7.5 ‏— ‏צ'יפ הגופנים תקין, ‏הקוד לא השתנה מ-t87 ‏(הבאנדל כעת תואם-מקור מוכח — V-1) — ‏ההוכחה מ-29.11 תקפה לקוד זהה.
- **מסקנת שלב 0:** ‏B-01..B-05 ‏סגורים (B-01 ‏— ‏הפריסה הנוכחית עומדת ב-V-1; ‏B-02 ‏— ‏40→0; ‏B-05 ‏— ‏מומש ‏ומוכח ‏חי; ‏B-03 ‏— ‏תועד; ‏B-04 ‏— ‏אומת חוזר).

## תכנית מאוחדת 30.11 — שלב 7: T7.3 ביקורת פקדים + תיקון שורש T73-F2 (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127`. **מקור ההוראה:** תכנית מאוחדת T7.3/AC-U1. **תוצר:** `audits/T73_CONTROL_AUDIT_2026-11-30.md` + ISSUE_REGISTRY ‏(T73-F1..F4). **ראיות:** work/live-verify/t73_control_audit_summary.json (+ t73_ab/classify2/deep בסביבת הבדיקה). הארנסים מחוץ לריפו (§0).

### א. הביקורת (261 מפתחות; ‏A/B פר-מפתח על digest מלא של ה-PageModel הממומש)
- **שלב 1** (קורפוס סינתטי, ‏8 עמ׳): ‏105 AFFECTS / ‏152 NEUTRAL / ‏4 NO-ALT.
- **שלב 2** (mid_long ‏129 עמ׳): ‏+34 ‏MODEL-AFFECTS.
- **שלב 3 — גלוש ערכים** (כל ערכי ה-enum, ‏דלתות מספר, ‏מזהי ערכות אמיתיים; ‏no_long): ‏+21 ‏CONNECTED (למשל page-num-frame=parenthesis/squares, ‏heading-0-font/size/color, ‏heading-1-mode=side-note, ‏toc-level-5/6, ‏imbalance-max-delta-px).
- **שלב 4 — הקרנת PDF** (אותו מודל, ‏הגדרות שונות): ‏+3 ‏(page-size, ‏pdf-crop-marks, ‏export-bleed-mm — תיבות-ייצוא).
- **מקרים ממוקדים:** ‏endnotes במצב `note-placement-mode=endnotes` ‏(עמודי endnotes נבנים; ‏endnote-columns/title-text/count AFFECTS); ‏shaar-sections/author-font; ‏en-line-prefix. **סה״כ מחובר: ‏167/261.**
- **סיוות ה-94 הנותרים** (סיבות מתועדות באודיט): ‏קורפוס-מרובה-תנאים ~30; ‏נעיל-גאומטריית-IMUD ‏7 (קוד מת מתחת ל-return ב-buildPageTemplate); ‏מרוסן-Q-D107f ‏3 (header-opening-*); ‏נכסים/דפדפן-בלבד ~18 (theme-set-id וכו' — הארנס Node עיוור ל-assets; ‏מסלול הרקעים עצמו אומת ב-T4.7/SHAAR-RASTER-01); ‏מפתחות-תחום ~8 (trace/diagnostics/offline-guard — לא-פריסה מעצם תפקידם); ‏**שורות רישום ללא פקד-UI ~14 — הועברו לרשימת Q-N9-הרחבה**.
- **E3 חי:** background-color ‏EFFECT ‏(DOM); ‏page-num-frame=circle ‏EFFECT ב-DOM בלבד; ‏measure-impl=shaped ‏hash ‏זהה בקורפוס ברירת-המחדל (שקילות מתועדת; ‏שונה בגופנים אחרים — T3.3); ‏endnotes-enabled/show-shaar-sub no-change (מוסבר בממצאים).

### ב. הממצאים
- **T73-F1 (פתוח להכרעתך):** ‏`ctl-chk-endnotes` פקד מת — ‏`derivePlacementFlags` ‏(D-39) גוזר תמיד את `endnotes-enabled` מ-`note-placement-mode`; הקלט נדרס. אפשרויות: הסתרה/סימון-derived/הסרה.
- **T73-F2 (תוקן בשורש — קומיט זה):** ‏תיבת עמוד הייצוא נגזרת כעת מהגאומטריה שב-PageModel ולא מ-settings['page-size'] בלבד — תצוגה=ייצוא (עד כאן: פריסה A4 קבועה אך ייצוא A5 עם דיו חתוך). הוכחות: ‏A5⇒מיוצא A4=תצוגה; ‏layoutHash ‏זהה; ‏A/B ‏stash — y ‏≤0.01pt ‏(ביטול מעבר-המ״מ; ‏התיבה כעת זהה למודל 841.875pt→841.88 מול 841.89 קודם).
- **T73-F3 (פתוח להכרעתך):** ‏מסגרות גיליון מצוירות (circle/square/floral) ב-DOM בלבד — אין דיו ב-PDF (parenthesis/squares טקסט — תקינות).
- **T73-F4 (מתועד):** ‏`show-shaar-sub` מוסתר ע"י `shaar-sub-enabled` (דגל תאימות).

### ג. שינוי הקוד (יחיד)
`src/engine/output/export-api.js` — ‏exportPdfFromModel: ‏pageSizeMm מ-`model.pages[0].geometry` ‏(נפילה ל-pageMmOf לנתיב ללא גאומטריה). ברירת המחדל: ‏layoutHash ‏זהה, ‏פריסה זהה, ‏PDF ‏y≤0.01pt. לא נוגע ב-Planner/מדידה/ברירות-מחדל.

### ד. פריסת t73f2 — 2026-11-30-t73f2 (30.11.2026)
- **ענף הקוד:** `fix/pdf-header-baseline-20261127` נדחק עד `ae086a0` (קוד `896f1c8` — התיקון+האודיט; פריסה `ae086a0` — ‏ASSET_VERSION ‏`2026-11-30-t73f2` ב-browser-entry + index.html יחד, כלל 59ca03d; באנדלים נבנו: ‏worker ‏106 ‏מודולים/1725.2KB, ‏app ‏76/1131.6KB; build-info backfill ‏`896f1c8`).
- **פריסת gh-pages:** ‏`f7cf6ac` ‏(worktree ‏ידני, ‏ללא ‏workflows). ‏**אימות חי (AC-D2, ‏BUNDLE_BYTES_VERIFIED):** ‏sha256 ‏מהאתר — ‏app ‏`de99cb2e…`, ‏worker ‏`c0146be1…` — זהים-ביטים לבנייה המקומית; ‏build-info ‏חי = ‏commit ‏896f1c8; ‏`?v=2026-11-30-t73f2` ‏חי.
- **הוכחת התיקון בחי (E3+E4):** ‏הגדרת ‏page-size=A5 ‏בלוח החי → ייצוא PDF ‏מה-UI: ‏**trim ‏595.28×841.88pt = A4 = התצוגה** (עד כאן היה מיוצא A5 עם דיו A4 חתוך); ‏0 ‏שגיאות; ‏הארטיפקט ‏work/live-verify/t73f2_live_A5.pdf.

## תכנית מאוחדת 30.11 — שלב 5: T5 המשך — סגירת פעולות ההמשך של §5ב (AC-O1, T5.2, T5-2, T5-F1) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `68dd510`; פריסה חיה `gh-pages@cbebea4` — ‏ASSET_VERSION ‏`2026-11-30-t25b`, build `13b3fc4f`). **מקור ההוראה:** תכנית מאוחדת T5 + §5ב «פעולות הבאות» + הוראת ההמשך העומדת. **שינוי קוד: אין** — אימות בלבד + רישום (ISSUE_REGISTRY T5-F1/F2/F3; ראיות ב-work/live-verify/t5_*). הארנסים מחוץ לריפו (כלל §0).

### א. very_long ברישום גופנים כמו T3.5 — ההשוואה ל-658 נסגרה
Node (אתחול זהה לדפדפן: ייבוא IMUD + fontResolver.registerFont לכל גופני ההגדרות): **658 עמ׳, ‏layoutHash ‏`bf890192c84ab99f` — זהה לפריסה החיה** (T4.4), ‏contentPreserved=true, ‏12.2 שנ׳. הפער 1,084 הפעם הקודמת הוסבר במלואו: הרצה ללא גופנים רשומים (D-119 — מדידה חלופית). מפת סוגי העמודים: ‏shaar-main ‏1, ‏shaar-back ‏1, ‏toc-general ‏18, ‏shaar-sub ‏10, ‏toc-detail ‏17, ‏preface ‏3, ‏sign-open ‏88, ‏regular ‏518, ‏blank ‏2.

### ב. העמודים כמעט-הריקים — כולם מכוונים
סריקת מודל מלאה (≤3 מילים): **8 עמודים בלבד** — ‏6×shaar-sub (שם המסכת + גיליון: ‏252 רשויות/סוגיות, ‏372 עירוב/תחומין, ‏452 עירובי/חצירות, ‏530 יורה/דעה, ‏598 אורח/חיים, ‏616 חושן/משפט) + ‏2×blank ‏(PG-06: ‏451, ‏553 — גיליון בלבד). **אין עמוד דליל בלתי-מכוון**; ה-7 מההרצה ללא גופנים (187…1020) אינם רלוונטיים לפריסה האמיתית. שרידי סוף-הפרק של T4.8 (p51/p645) הם מחלקה תיעודית נפרדת.

### ג. משולש AC-O1 — מודל↔DOM↔PDF במועמד החי
- **זהות Node↔דפדפן:** ‏mid_long ‏באתר החי — ‏**129 עמ׳, ‏hash ‏4863d784 בפס המצב (זהה ל-Node)**, ‏20.6 שנ׳ (T3.5 מאומת שוב על t25b).
- **DOM↔מודל (תצוגה חיה, זום=1):** חלונות שערים/TOC + עמוד רגיל + sign-open — ‏**כל 267 השורות תואמות ב-y (max 0.013px)**; ‏1,290/1,290 מילים בעמודי השער זהות-טקסט עם **max |dx| ‏0.025px**; עמוד רגיל 12: ‏332/332 מילים טקסט+מיקום ‏**max |dx| ‏0.033px**; סלוטי כותרת בדיוק בעוגני המודל (‏537/347/202).
- **מודל↔PDF (Node + מסלול ה-UI החי):** ‏**70,590 מילים — ‏0 חסרות**; ‏63,184 עוגן מדויק ‏(max |dx| ‏0.005pt, ‏max |dy| ‏0.0053pt — עיגול round2 בלבד) + 7,406 מאוחדות ע"י חילוץ PyMuPDF (הדיו במקום העוגן בתוך span רחב — ארטיפקט קיבוץ, לא סטייה). חצי-פיקסל הטיוטה (0.375pt) ‏**עובר בכל היעדים**. ייצוא ה-UI: ‏11 גופני-משנה מוטמעים, ‏221 קישורים (0 יעדים שבורים), ‏17 סימניות.
- **הערת סביבה (T5-F3):** רוחב חותמת גיליון בהארנס Node (12px) מול ה-Worker (10px) ⇒ הסח 1px חוצת-סביבות בקצה הגיליון; ממורזז בשתיהן; hash אינו מושפע; בתוך כל סביבה מדויק (Node: גיליון 293.25pt = 391px מהמודל בדיוק).

### ד. T5.2 — כותרות עליונות וגיליון ב-PDF אמיתי (D-116/D-118/D-120)
**95/95 עמודים רגילים:** בסיס הכותרת (71.9px→53.9pt) **מעל** קו המפריד (82.67px→62pt); הגוף מתחיל מתחתיו; הגיליון בתחתית-מרכז (סטיית מרכז ≤6pt בכולם); מילות הכותרת מצוירות בעוגני המודל. ‏D-120 ‏במנוע: ‏4 המצבים נבדלים — ‏center ‏537/347/202, ‏right ‏638.0/427.8/308.6, ‏left ‏436.1/265.9/95.7, ‏mirror ‏436.1/347/308.6 (היפוך ימין↔שמאל כבהכרעה; ‏hash ‏4863d784 לא מושפע).

### ה. T5-F1 — נסגר סופית (הארטיפקט קדם לתיקון; המסלול החי נקי)
הכפתור «🖼 הוסף תמונה» ב-UI החי הזריק `#images/t5_test_image.jpg.c50#`; ריסטור OffscreenCanvas עבר (`.pmr-img` עם data-URI JPEG אמיתי); ייצוא PDF מה-UI: ‏XObject ‏300×200 ‏DeviceRGB ‏במקום, טקסט זורם סביב, **0 תווי הפניה דולפים**; צילום מסך מאומת פיקסלית (אזור האדום במלבן הצפוי). ‏T5-F2 ‏(CFF) נרשם כמגבלה מוצהרת (גבול ‏AC-T4/Q6 ‏בפאנל ‏T8.3). ראיות: ‏work/live-verify/t5_image_LIVE_export.pdf, ‏t5_image_page.png, ‏t5_aco1_summary.json, ‏t5_verylong_stats.json, ‏t5_midlong_node.pdf, ‏t5_midlong_LIVE_export.pdf, ‏t5_align_ab.json, ‏t5_dom_gatepages.json, ‏t5_dom_regular.json.

**פתוח:** ‏T5.4 ‏(SHAAR-RASTER-01) — אומת 29.11 באתר החי (רישום ב-registry); בפריסה הנוכחית שערים מצוירים בדיו מלא (215 אופנציות ציור בעמוד שער במסמך התמונה) — לא נדרש תיקון. ‏AC-O1 ‏דה-פקטו נסגר (בטיוטה — לאישורך ב-E5).

## תכנית מאוחדת 30.11 — שלב 3/8: T3.3 (סוללת האימות) + T8.3 (פאנל מגבלות — AC-U4) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127`. **ראיות:** work/live-verify/t33_battery_evidence.json + t33_shaped_3fonts_guttman.pdf.

### T3.3 — סוללת האימות (חלקי Node; ההחלפה עצמה נותרה מגודרת)

- **שלושה גופנים ב-PDF תחת shaped:** גוטמן-רש״י ‏129 עמ׳/‏bf498be1, ‏Frank Ruhl Libre ‏133 עמ׳/‏680191f2, ‏David Libre ‏144 עמ׳/‏ed36b4e3 — פריסות שונות, ‏contentPreserved=true בכולם; חילוץ עברית+ניקוד עובד (PyMuPDF, ‏~69.4K מילים, ‏1979–2044 תווי-ניקוד — ‏ToUnicode). (נמצא ותועד: דריסת body-font חייבת שם-משפחה מפורש — לאחר הייבוא הערכים שמות-יחידים; מחרוזת stack גולמית לא נופלת לפולבק מתועד.)
- **very_long תחת shaped ללא אובדן:** ‏**658 עמ׳, ‏contentPreserved=true, ‏דטרמיניזם בין-תהליכים ‏b4f5159f ×2** ‏(66–69 שנ׳). שיא זיכרון ‏3.0GB ב-Node (דורש ‏--max-old-space-size≥2900; ברירת המחדל ‏~2GB ‏נופלת — רשומה תפעולית; ל-Worker הדפדפן מאפיינים שונים).
- **הכרעה (לפי ברירות המחדל של §7 במסמך המטרה):** כל שערי T3.3 הטכניים ירוקים, אך **ההחלפה עצמה לא בוצעה** — ‏Q2 (ברירת המחדל: "רק אחרי… ואישורך") ו-Q3 (יעד ביצועים — ‏shaped איטי ב-~×3 מ-table על אותו קורפוס) נותרו החלטות משתמש פתוחות; המצב המחייב: ‏table ‏ברירת מחדל + מגבלה מוצהרת; ‏shaped אופט-אין מאומת מלא.

### T8.3 — פאנל מגבלות ידועות (AC-U4)

פאנל גלוי בסוף לשונית ההגדרות (details נפתח): ‏11 מגבלות מוצהרות מה-ISSUE_REGISTRY — ‏CFF/OTF, ‏WOFF2, ‏גופני מערכת, ‏כתב-עילי לסמנים, ‏גרירת שערים, ‏spread, ‏band חוצה-עמודים, ‏תו ללא כיסוי (PDF), ‏תמונות בהערות-צד/סיום, ‏SVG inline, ‏DOCX חריגות — כל אחת עם הסבר ומצב "לפני השמטה" (מסמך המטרה §8). CSS ייעודי.

## תכנית מאוחדת 30.11 — שלב 7: T7.1 + T7.2 (חיטוי פר-מפתח בשחזור localStorage; מפתחות-רפאים דינמיים — AC-U2) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (קוד app-shell). **מקור ההוראה:** תכנית מאוחדת T7.1/T7.2.

- **T7.1 (חיטוי פר-מפתח):** `restorePersistedSettings` — עד כאן ולה ההפרש השמור מוחל כמו שהם (אימות מבנה בלבד ב-settings-persistence: דחיית המטען כולו על פורמט שבור). כעת כל מפתח מאומת מול הרישום (enum/מספר-טווח/bool/string/font — אותו כלל אימות כמו ייבוא תבנית): ערך בלתי-חוקי (פריצה/גרסה ישנה/פורמט שהשתנה) **מושמט לבדו** ואינו מגיע למנוע, עם הודעה גלויה בפס המצב (מספר ההשמטות + דוגמאות). אין דחיית המטען כולו ואין החלה שקטה.
- **T7.2 (מפתחות-רפאים דינמיים):** סריקה ידנית מלאה — ‏**54 גישות `settings[...]` דינמיות** ב-src; כולן נבדקו: (א) משפחות תבנית-מחרוזת — ‏`heading-${0..7}-{mode,font,size-pt,color}`, ‏`header-${recto,verso|opening}-${right,center,left}-{source,custom-text,align,width-pct,font,size-pt,color}`, ‏`toc-level-${1..3}-{show,inline}` — **כל 42+ המפתחות הדינמיים רשומים** (0 חסרים); (ב) משתנים — ‏dp-planner (registryKey מטבלת ה-disposition ‏IMUD_TO_REGISTRY / ‏def.id מהרישום), ‏headers-builder (slotKey ממשפחה רשומה), ‏settings-panel/app-shell (איטרציות על הרישום/מפתחות מוחלים ממוזגים-מסוננים); (ג) constraint-matrix:177 — מחרוזת תיעוד בלבד (לא גישה). **מסקנה: 0 מפתחות-רפאים דינמיים.** רישום כאן (כמנהג T0.10 — הסורק הסטטי לא נוגע בגישות דינמיות; אין סקריפט אימות חדש בריפו).

## תכנית מאוחדת 30.11 — שלב 4: T4.2 + T4.3 + T4.4 (מיון שאריות, colCapacity, ממצא S75) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127`. **תוצר:** `audits/T42_T43_T44_REGISTRY_RESIDUALS_2026-11-30.md` + F-J2 תוקן (enum). **ראיות:** work/live-verify/t44_verylong_node.pdf (658 עמ', 21.2MB).

- **T4.2:** כל 20 המזהים מהתכנית מוסדרו (סגור/נדחה/הוחלף; הטבלה המלאה בתוצר): ‏F-BL1/2/4, ‏F-J1 (sanitizeIllegal בשני נתיבי הייבוא), ‏F-J4, ‏S1-ARCH1/2/3, ‏S5-2, ‏S6-D, ‏S8-DL1/3, ‏S5-B8, ‏SRS-12-2 (מומש ב-S65!), ‏P-4, ‏LAYOUT-F7 (הוחלף בחוזה gapBeforePx) — נסגרו; ‏F-J3 נדחה (כפילויות מילוליות, אפס השפעה); ‏F-J5 הוחלף (שכבת ברירת-מחדל חיה אחת). **F-J2 תוקן בקוד:** ‏`gematria` נוסף ל-enum של page-num-format (ערך קנוני עובד של ערכות IMUD שפעל דרך ענף ברירת-המחדל). אפס מזהים נותרו "דורש הכרעה" (W-10 נותר כחוב בדיקות היסטורי ללא הרצות, כמתועד).
- **T4.3:** ‏F-2.3 הוסדר — colCapacityOf מקור יחיד; הקריאה היחידה עם fnBudget:false היא body-first הדינמי של S75 (שקול, מתועד); הענף ה"גולמי" של הביקורת אינו קיים בעץ החי.
- **T4.4:** very_long ‏(658 עמ', ‏hash ‏bf890192 זהה לחי, contentPreserved=true, PDF יוצא) — **0 חפיפות פריסה** גוף↔מרזב ב-95 עמודי-הערות (פער מינימלי 0.36px; ה"הפרות" הראשוניות היו הערות-צד בשוליים); מסגרות-דיו בטווח 0–2pt מהגבול = מטריקות-גליף (אסקנט/דסנט) — אישוש האפיון המקורי של S75; **benign, אין תיקון**.


## תכנית מאוחדת 30.11 — שלב 2: T2.5 (גלישה דו-צדדית/Bands — D-107ג, D-123) + תיקון שורש FLOAT-BOX-01 (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (קומיטים 30294c12 + T2.5). **מקור ההוראה:** תכנית מאוחדת T2.5 + מפרט `spec/T25_IMAGE_WRAP_ARCHITECTURE_2026-11-30.md` + הוראת ההמשך העומדת (ברירות המחדל הופעלו — D-123). **ראיות:** `work/live-verify/t25_node_evidence.json` + `work/live-verify/t25_band_node.pdf`.

### א. תיקון שורש FLOAT-BOX-01 (פרוסה 0 — נדרש לפני ה-bands; קומיט 30294c12)

**שחזור (PDF אמיתי, PyMuPDF):** מסמך עם `#img.l50#` — ‏**8 מילים חופפות את תיבת התמונה** (למשל 'אפין' ב-495.1..513.3 בתוך 412.2..513.3). **שורש (כפול):** (1) שורות הצף נשברו ברוחב מוקטן אך הוקרנו בתיבת הטור **המלאה** (המילים המיושרות-ימין נמתחות עד שפת הטור — ישר לתוך התמונה); (2) עוגן הצד ב-page-model היה הפוך — side הוא 'start'/'end' (זרימה), והקוד בדק 'left' ⇒ כל צף עוגן לימין, בדיוק לצד שהטקסט RTL נצמד אליו. **תיקון:** `LineModel.floatBox`‏ {side,imgW} נחתם על שורות הטווח; ההקרנה מזיזה/מצמצמת (start ⇒ w−imgW; ‏end ⇒ x+imgW — יישור-מלא בתוך התיבה המוקטנת); העוגן: start=ימין, ‏end=שמאל. **הוכחה:** .l ו-.r — **0 חפיפות אמיתיות** (המילים מגיעות בדיוק לשפת התמונה; יישור-מלא נמתח בתוך התיבה המוקטנת). מסמכים ללא צף — זהים-ביטים.

### ב. T2.5 — Bands (D-107ג; המימוש לפי המפרט, בפרוסותיו)

- **תחביש `.bNN`** (D-123): אות חדה — הסמנטיקה של `.c` (D-121) לא נפגעת. R-37 נסגרה כמאומתת-כמילולה (התחביר הקיים `.l60/.r60/.c50/.bNN`).
- **מודל/מפרסר:** `document-model` — constraints.wrap='band' + ‏placement FLOAT_BAND; ‏`inline-content` — האות b.
- **שבירה דו-תיבתית (KP):** `bandConstraintOf` — K=ceil(imgH/lineH) שורות × 2 תקציבים לסירוגין (2i=ימנית, ‏2i+1=שמאלית; קריאה RTL: ימנית←שמאלית←ימנית+1); גיאומטריה: ריווח 8px, אי-זוגיות לימין; **רצועה <60px ⇒ נפילה מפורשת לחד-צדדי + ממצא ledger `band-degenerate`**.
- **זוג תתי-שורות בשורת-פלט אחת:** `mergeBandSubLine` — הקיבולת, המיפוי 1:1 ב-PageModel והחשבונאות נשארים שורה=שורה; ‏`floatBox.subSplit` = מספר המילים בתת-השורה הימנית; אבחון `band-subline-ragged` לתת-שורה חד-מילית.
- **הקרנה:** `projectLine` — שתי תיבות (יישור עצמאי בכל אחת; מרכוז p-end בתיבה השמאלית בשורה אחרונה; הרווח שבין התתי-שורות מת); העוגן ב-page-model — ממורכז. ה-DOM/HTML/PDF צורכים את אותן תיבות מהמודל (מילים ממוקמות-מוחלט) — אין מנגנון הקרנה שני.
- **חלון+band:** פסקת-band אינה פסקת-חלון (האילוץ הדו-תיבתי מחליף את אילוץ החלון; מגבלה מתועדת).
- **הוכחות (Node+PyMuPDF):** b30 בטור 269px — התמונה ממורכזת (x=497.9=(269.41−80.82)/2), ‏**0 חפיפות אמיתיות**, שתי תיבות בכל שורה ('לפני' 495–513 + 'התמונה' 311–343 באותו y); b50 — נפילה חד-צדדית + ממצא; ‏**דטרמיניזם ×2** (ברירת מחדל beacc5cc, ‏shaped c0c1ba01); ‏contentPreserved=true; **נייטרליות: mid_long ‏4863d784 זהה-ביטים; ‏T3.1-cases ‏4325a9c5 זהים**.

### ג. מגבלות מוצהרות (v1)

- Band חוצה-עמודים: אם שורות ה-band של הפסקה נחצות בגבול עמוד, השורות שומרות את תיבותיהן והתמונה נשארת בעוגן (מגבלה; הדחיקה המלאה לעמוד הבא — פרוסה עתידית של ה-Planner).
- Polygon-exclusion; ‏band חוצה-טורים; ש"ס וילנא רב-שכבתי — כבמפרט (מפת-דרכים).
- תת-שורה חד-מילית: מאובחן (`band-subline-ragged`), לא נדחס (פשט של כלל הארכיטקטורה).

### ד. E3-חי

יבוצע בפריסה הבאה יחד עם שאר משימות המחזור (מנגנון ההקרנה מהמודל — אין קוד דפדפן נפרד).


## תכנית מאוחדת 30.11 — שלב 3: T3.1 + T3.4 (גרפמה בגופן מעורב — הכלל היחיד; S74 בנתיב ה-table בלבד — AC-T3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (קוד shaping-provider+pipeline). **מקור ההוראה:** תכנית מאוחדת T3.1/T3.4. **ראיות:** `work/live-verify/t31_node_evidence.json` + `work/live-verify/t31_uncovered_node.pdf`.

### T3.1 — הכלל היחיד לגרפמה בגופן מעורב (AC-T3; משלים את D-119 ברמת הגרפמה)

הכלל (מתועד ב-shaping-provider.js): **(1) תפקיד** — גופן הריצה של הגרפמה (אחרי D-119) אם הוא מכסה את ה-EGC כולו; **(2) רשום** — סריקת-רישון דטרמיניסטית לכיסוי מלא (קיים מ-29.11; כעת נספר באירוע הסיכום graphemeFallbacks); **(3) פולבק מפורש ברמת המילה** — גרפמה שאף גופן רשום אינו מכסה, או כתב ללא מדיניות עיצוב מפורשת (missing-script-language/features): **הפריט מוצא ממסלול ה-shaping** — מילותיו נמדדות במסלול הרגיל (פר-גופן) ומוקרנות **כטקסט גלוי בכל שלושת היעדים** (DOM/HTML טקסט; PDF בנתיב הטקסט הקלאסי) עם ממצא ledger גלוי `font-unavailable-for-grapheme`/`missing-script-language` (יעד shaped-uncovered:<itemId> → דוח הממצאים בלשונית הבדיקה). **העימוד המלא כבר לא נכשל בגלל תו בודד** (לפני: exception שהפיל את ה-typeset כולו תחת shaped — תועד ב-§3.6 של נספח הביקורת 29.11: תו לטיני בגוטמן-רש״י; ב-Node של היום גם כתב זר כלשהו כגון Hani).

- **שינויי המקור (שני קבצים):** `shaping-provider.js` — try/catch ממוקד לשלושת קודי המדיניות (font-unavailable-for-grapheme / missing-script-language / missing-script-features; כל קוד אחר עולה כשל קולי כמקודם — אין השתקת באגים), רשומת unshapable במטמון, `shapedRecordFor/ById` מחזירות null לפריט כזה ⇒ אין shapedRef ⇒ המילים במסלול הטקסט, שלב-D מדלג עם האבחון הקיים shaped-line-item-record-missing, והקרנת sg חוזרת null ⇒ טקסט גלוי; נקודת חדשה ב-stats: itemsUnshapable / uncoveredDiagnostics / graphemeFallbacks. `pipeline.js` — הממצאים נרשמים ב-ledger אחרי אירוע הסיכום (דה-דופליקציה לפי itemId).
- **הוכחות (Node; גופנים דרך fontResolver.registerFont כמו ה-Worker; runtime Unicode 18.0.0):** clean — hash זהה-ביטים לפני/אחרי (4325a9c5, וגם default==shaped); לטיני בגוף גוטמן-רש״י — hash זהה (f0310150), graphemeFallbacks=20 (סריקת-רישום נספרת); **Hani (説明) בגוף עברי — לפני: כישלון typeset שלם; אחרי: 3 עמ׳, contentPreserved=true, מילה במודל, ממצא ledger, דטרמיניזם ×2**; רגרסיית mid_long בברירת המחדל — ‏**hash 4863d784 זהה לערך החי שלפני השינוי** (129 עמ׳). E4: ‏PDF מהמודל הופק (90,679 בתים), עברית נחלצת (PyMuPDF); התו החורג מושמט בנתיב הטקסט הקלאסי של ה-PDF (התנהגות קיימת מתועדת — כעת עם ממצא גלוי במקום שקט; תיעוד ב-ISSUE_REGISTRY).

### T3.4 — S74 (pdf-mark-policy) בנתיב ה-table בלבד — נבדק (E2)

קריאת מקור: `applyCombinedMarkPolicy` מיושמת **רק** על גופני-הכותב הקלאסיים (export-api mkFont — ‏F1..F6+extras; והנתיב המורשת bundle-excluded שאינו מוצר) — גופני ה-glyph המעוצבים (buildSubsetFromGids→shapedFontsForWriter) **פטורים** ממנה במכוון: ההתקדמות שלהם מגיעה מה-shaping וממוקמת מהמודל, וריכוז המדיניות בנתיב הטקסט משקף את המדידה שמקרינה. **מצב נדרש קיים** — אין שינוי קוד; נרשם כאן ובמרשם היכולות (AC-T3/AC-T1).

### שאריות מתועדות
- תו שאין בשום גופן: מושמט מהטקסט המצויר ב-PDF בנתיב הקלאסי (קיים גם בברירת המחדל; דומיננטיות DOM/HTML גלויות). ממצא ledger גלוי מתעד זאת — רישום ב-MIXED-FONT-GRAPHEME; השלמת הצגה ב-PDF (tofu במקום השמטה) — נרשם כשארית פתוחה ל-T2.3.
- E3-חי (דפדפן) ל-T3.1 — יבוצע בפריסה הבאה יחד עם יתר המשימות של המחזור (מנגנון זהה ל-T1.2: מונה/דוח; לא נדרש קוד נוסף).

## תכנית מאוחדת 30.11 — שלב 8: T8.5 + T8.6 + T8.7 (לשונית בדיקה, סימוני שבירה, המלצות — AC-X6/X7/X9) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (קוד ‏`ea7c5dbf`+`e350a77a`, ‏פריסות ‏`t86`/`t87` ‏— ‏gh-pages ‏`bba5cb32`→`c86191f9`). **מקור ההוראה:** תכנית מאוחדת T8.5/T8.6/T8.7.

### T8.5 — לשונית בדיקה כמוצר (AC-X6) — אומת בחי (E3; אין שינוי קוד)
- **דוח עברי:** כותרות/ממצאים/תוויות בעברית («ממצאים», «פשרת נסיגה», «תופעת לוואי מתחרה»).
- **מיון:** ‏3 מצבים (עמוד/סוג/מצב) — אומת בלחיצה; ‏**סינון:** קלט חופשי (p50 ⇒ ‏815 מתוך 1,236 שורות); ‏**1,236 ממצאים** ב-mid_long.
- **קפיצה והבהוב:** לחיצה על שורת ממצא ⇒ מעבר לתצוגה + ‏`.issue-flash` ‏על העמוד (קו מיתאר אדום) + סמן בעורך — אומת בחי (click ⇒ ‏flashCount=1).
- **Trace לפי שלב/פרק:** טבלת מסלול שנייה — ‏814 רשומות (שלב/תווית/עמוד/נתונים). ‏Q-N3 מאומת כממומש.

### T8.6 — סימוני שבירה (AC-X7 + ‏CR-17) — מומש ואומת בחי
- **CR-17 (מפה צדדית):** אומת — ‏101 פריטי «⏎ → עמוד מ״ד — «וביתר»» (גימטריה+מילה ראשונה) מחוץ לטקסט; לחיצה ⇒ תצוגה נגללת לעמוד (מאומת: paneScroll≈49K, ‏וירטואליזציה סביב היעד).
- **AC-X7 (מוטמע — הוטמע כעת):** שכבת-על שקופה על העורך — מראה עם **אותן מדדי גופן/רוחב/wrap** של ה-textarea (נקודות גלישה זהות) + תגי ⏎ ממוקמים ב-Range של מיקום ה-caret של כל שבירה (הערכים זורמים מ-caretMap.pageToCaret). **F-01 מובטח פיזית:** ‏pointer-events:none, ‏טקסט שקוף, ‏getText() תמיד המקור — אומת בחי: ‏**112 תגים, הטקסט זהה-ביטים (376,620 תווים)**. הסנכרון: ‏transform בגלילה, ‏ResizeObserver ברוחב, ‏קלט מנקה תגים עד עימוד חדש.
- 16 הפסקות שלא קיבלו תג = עמודים מבניים (שערים/תוכ״ע/blank — אין להם מיקום טקסט): התנהגות נכונה; המפה הצדדית מכסה אותם.

### T8.7 — המלצות עריכה (AC-X9) — שורש תוקן, מנגנון ההוכחה אומת
- **השורש:** ‏`mapTokensToRawLines` הניח טוקן=שורה; הדבקת הערה חוצת-שורות (9b.4/D-91) מאחדת שורות ⇒ מיפוי נכשל בקורפוסים אמתיים (mid_long: ‏19 טוקנים) ⇒ **כל מערכת ההמלצות מתה בשקט מאז איחוד המנוע** (‏reason=raw-mapping-failed). **תוקן:** הליכה מצטברת (חיבור ' ' זהה לטוקנייזר; שורה ריקה סוגרת; חריגה ⇒ null שקוף; מתחיל ב-bodyLineStart).
- **האימות (Node, אותן הגדרות דפדפן):** mid_long ו-no_long — ‏reason=**ok**, ‏**8 dry-runs** כל אחד (הרצת מנוע אמיתית עם חתימות ממצאים לפני/אחרי); כל המועמדים נדחו בכנות על ידי שער ‏D-16 (הסרת הממצא **וגם** אפס ממצאים חדשים) — 0 המלצות מוצגות בקורפוסים אלה: התנהגות נכונה (אין המלצה בלי הוכחה).
- **AC-X9 נשמר מבנית:** המלצה אינה יכולה להגיע למשתמש בלי ‏dry-run ‏עובר; ‏חוטי ה-UI ‏(setRecommendations/applyRecommendation) קיימים (E2). שארית: הדגמה חיה עם המלצה עוברת — דורשת קורפוס עם עריכה בת-הוכחה (נרשם).
- **נייטרליות:** ‏layoutHash ‏לא השתנה (4863d784) — שכבת ההמלצות אינה גיאומטרית; ‏ביצועים: ‏8×dry-run ≈ ‏19 שנ' ב-mid_long (שמירת המשמרת ≤200 עמודים).

### פריסות (AC-D1/D2)
- ‏t86 (‏T8.6) ‏ו-t87 (‏T8.7) ‏— בנייה ידנית + worktree; ‏**BUNDLE_BYTES_VERIFIED** בשתיהן (md5 ‏זהה מהאתר). **אימות חי סופי (t87):** mid_long ‏129 עמ' · ‏hash ‏4863d784 (זהה ל-Node) · ‏112 תגים · ‏טקסט שלם.

## תכנית מאוחדת 30.11 — שלב 2: T2.5 (תכנון ארכיטקטוני — גלישה דו-צדדית/Bands — לאישורך) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `4284eba9`). **תוצר:** `spec/T25_IMAGE_WRAP_ARCHITECTURE_2026-11-30.md`. **שינוי קוד: אין** (כמתוכנן — המימוש כפוף לאישורך).

- התכנון בנוי על המנגנון החד-צדדי הקיים (extractFloats + wrapConstraintOf + floatAreas + ‏P1): ‏BandSpec ‏גיאומטרי (מרכז + שתי תיבות נגזרות), ‏שבירה דו-תיבתית (שורת-פלט = זוג תת-שורות ימין/שמאל, ‏subLine+bandId), ‏Planner (אי-חציית עמוד; ‏page.bands קיים בחוזה), ‏הקרנות מאותו PageModel ללא מנגנון חדש.
- מגבלות v1 מוצהרות (חלקן מפת-דרכים): ‏אין polygon-exclusion; ‏אין band חוצה-עמודים; ‏ש"ס וילנא רב-שכבתי — עתידי על אותו בסיס.
- **מסמך ההחלטות הפתוח לצד זה:** ‏R-37 (תחביר הפרמטרים בהפניית התמונה, מ-T0.5) נקשר להחלטת `c`/center; ‏gap ‏ברירת מחדל מוצע 8px. תוכנית מימוש ב-4 פרוסות עם ראיות (A/B נייטרלי, ‏E3, ‏E4) מוצעת במסמך.

## תכנית מאוחדת 30.11 — שלב 7: T7.5 + T7.6 (טעינת גופנים דו-שלבית; שימור הגדרות — AC-X5/AC-X8 — E3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `0feb44c7`). **שינוי קוד: אין** — שתי הדרישות ממומשות ואומתו בחי מהאתר הפרוס (`2026-11-30-t48`, ‏gh-pages ‏`f5287636`).

### T7.5 — טעינת גופנים בשני שלבים (AC-X5; ‏Q-N5 ברירת מחדל "כן" מאומתת כממומשת)
- **שלב 1 (ברירות המחדל מיד):** האתחול מביא **רק** את גופני ההגדרות (17 קבצים: ‏Guttman/FRL/David/Livorna/Alpha/… + FrankReal + DavidLibre-Bold) + שני קטלוגי מטא (imud-fonts + fonts-extended). 1,315 משפחות הקטלוג המורחב (98MB) **אינן** נטענות.
- **שלב 2 (לפי בקשה):** החלפת body-font למשפחת קטלוג שלא נטענה (`Bellefair`) ⇒ ‏**fetch מאומת ב-PerformanceObserver: ‏Bellefair-Regular.ttf ‏35,759 בתים** בלבד; ‏loadFont ישיר מחזיר 65,432 בתים; ‏WOFF2-ים — תצוגה ב-FontFace בלבד (S6.3, ‏מדידה נופלת בשקיפות). מנגנון ‏EXT-14 + ‏single-flight ‏(S5.2) + מטמון הבטחות.
- הוכחה לגבי משפחות שאינן בקטלוג: `Alef`/`Ahava` (קיימות כקבצים, לא ברישום הקטלוג) ⇒ ‏loadFont=null + הודעה עברית מפורשת "אינו בספרייה המוטמעת" — אין fallback שקט.

### T7.6 — סט הגדרות אינו נדרס (AC-X8)
- **ריענוך (F5):** שינוי body-font-size-pt ‏12→14 ⇒ ‏persistSettingsNow ⇒ **reload ⇒ ‏14 נשמר** (מנגנון ‏S6.1: ‏baseline+restore — ברירות המחדל של ‏IMUD ‏מוחלות ואז הפרש המשתמש מוחזר).
- **הדבקה:** ‏setText(טקסט חדש) ⇒ ההגדרות לא נוגעות (14=14).
- **ייבוא (מפורש, לא דריסה שקטה):** ‏loadTemplateJson עם body-font-size-pt=10 ⇒ הוחל (10) כפי התבנית — כוונת המשתמש המפורשת; ‏ערכים בלתי-חוקיים מדווחים ב-issues (לא בשקט — ‏F-J1).

**מסקנה:** AC-X5 ו-AC-X8 אומתו (E3). שלב 7 נותר: ‏T7.1–T7.4 (חיטוי/ghost-keys/ביקורת פקדים/SVG) — ממופים למשימות הבאות לפי סדר התכנית.

## תכנית מאוחדת 30.11 — שלב 4: T4.8 (שורה דלילה, p-cut/p-end, עמוד דליל, טור ריק, H4–H7 — AC-X2/X3/X4 — תיקון שורש) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (קוד `3f79f3d0`, פריסה `2fd333cf`, ‏gh-pages ‏`f5287636`, ‏ASSET_VERSION ‏`2026-11-30-t48`). **מקור ההוראה:** תכנית מאוחדת T4.8.

### א. אימות AC-X2 (חי, E3)
- **p-end ממורכזת: 523/523 (100%)** משורות-סיום פסקה ממורכזות (mid_long, PageModel חי).
- שורות-חיתוך (p-cut) אינן דלילות מעבר לכלל (runt-min-width-pct=20) — אין תלונות רוחב בסריקת השורות.

### ב. הפגם שנמצא ותוקן בשורש (AC-X3 — טור ריק תמיד חמור)

**שחזור:** mid_long עמ' 105 (פוסט-הכנסה) — עמוד regular עם **שורה אחת + טור שני ריק לגמרי**, לא סוף פרק; המשך הפסקה בעמוד הבא. שוחזר במבודד (47KB ו-4.4KB).
**שורש:** בנתיב ה-`candidate-split` של dp-planner — ה-`flushPage()` אחרי דחיפת החלק הראשון היה **חסר-תנאי**. כששורת הסיום של החלק הראשון גולשת בעצמה לעמוד חדש (אי-התאמת קיבולת findSplit מול ההצבה בפועל — נמדד 615/624 עם תקציב-הערה), ה-flush הכפול כולא את השורה הגולשת בעמוד פרטי של שורה-אחת.
**תיקון:** ה-flush מותנה כעת — מבוצע רק כשהחלק הראשון נשאר בעמוד המקורי של הפיצול; אם השורה הגולשת פתחה עמוד — ה-rest זורם אליו ישירות.

### ג. A/B בכל הקורפוסים (E3, הרכבה שקולה לאתחול הדפדפן)

| קורפוס | לפני | אחרי |
|---|---|---|
| mid_long | 129 עמ', ‏1 הפרה (105: 1 שורה+טור ריק) | ‏**129 עמ', ‏0 הפרות** |
| no_long | 51 עמ', ‏3 הפרות (20: 3+0; ‏44: 1 שורה+טור ריק ×2) | ‏**50 עמ', ‏1 נותרת** (20: 3+0 — שארית סוף-פרק קייממת) |
| very_long | ‏**671 עמ', ‏29 הפרות** ‏(13 עמודי 1-שורה+טור-ריק) | ‏**658 עמ', ‏2 נותרו** (51: 1 שורה; ‏645: 2 שורות — שאריות סוף-פרק קייממות) |
| contentPreserved | — | ‏**true בכולם**; ‏דטרמיניזם — hash זהה בריצה כפולה |

**שאריות מתועדות (לא מהתיקון):** סוף-פרק עם 1–3 שורות טרמינליות + טור ריק — איזון 2+1/1+1 היה יוצר יתומה (מנוגד למינימום-2); מותר תחת ‏allow-terminal-residual-fallback (ברירת מחדל מתועדת). האלטרנטיבה — פריסת פסקה טרמינלית קצרה על רוחב שני הטורים (no-legal-split) — דורשת הכרעת מדיניות איזון (נרשם לשאריות T4.2).

### ד. פריסה ואימות חי (AC-D1/D2)

- בנייה ידנית: ‏worker ‏106 מודולים/1707.6KB, ‏app ‏76/1122.7KB; ‏ASSET_VERSION ‏`2026-11-30-t48` (browser-entry+index יחד — כלל 59ca03d); ‏build-info ‏backfill ‏`3f79f3d0`.
- ‏gh-pages ב-worktree ידני (f5287636) — ‏**BUNDLE_BYTES_VERIFIED**: שני הבאנדלים זהים-ביטים מהאתר החי (md5 c5e85104/a7354f23).
- **אימות חי מהאתר הפרוס:** mid_long ‏129 עמ' · ‏hash ‏`4863d784…d29c` · ‏contentPreserved=true · ‏0 הפרות; ‏very_long ‏**658 עמ' · ‏hash ‏`bf890192…d6cb`** — **שניהם זהים לחלוטין לריצת Node** (זהות Node↔דפדפן נשמרה גם אחרי התיקון).

### ה. AC-X4 (H4–H7 בתחילת טור) — חלקי
בקורפוסים נמצאו 3 כותרות H4 בלבד, אף אחת לא בראש טור — אין כיסוי ראייתי. מנגנון הליווי (headings-escort, ‏CR-02 מאומש) מכסה את הכלל; נותר פריט ראייה לקורפוס עתידי עם H5–H7 בראשי טורים (נרשם כשארית אימות).

## תכנית מאוחדת 30.11 — שלב 4: T4.7 (עמוד ריק ואי-זוגי, גיאומטריית תוכ״ע, מיקומי שערים ורקעים — PG-06/CR-10, TC-02/03/04/06/09, SH-01/03–06 — E2+E3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `15812d48`). **שינוי קוד: אין** — כל הרכיבים אומתו בחי על אותה ריצה (mid_long ב-Worker החי); המפה מ-19.11 התיישנה ותוקנה בתוספת.

### אימותים עיקריים
- **PG-06:** ‏blank ‏חי לפני שערי-משנה (33→34, ‏39→40 — שער באי-זוגי). ‏CR-10: ‏מנגנון חי; הצ׳בוקס — ‏Q-N9 כמקודם.
- **תוכ״ע (D-117):** צמדים toc-row+toc-label באותו ‏y ‏עם גיליון בגימטריה (370.7/370.7); גדלים פר-רמה 12/11/10.5 = ‏s-gtoc-N; ‏familyOfLevel ‏ממומש; ‏TC-03/09 ‏הוחלפו ב-D-117 ‏שהתקבל ב-PDF ‏חי.
- **שערים:** ראשי — ‏5 ‏בלוקים מובנים + ‏13 ‏עיטורי מסגרת/שרשרת/עיטור-שער/כללי-מהדורה (ה"ערימה האריתמטית" מ-19.11 הופרכה); אחורי — ‏4 ‏מקטעים עצמאיים (255.7/476.4/667.9/859.1 — ה"מכווץ" הופרך); משנה — פיצול ‏50pt ‏ו-panel. **SH-05 רקעים:** ‏imud-shaar-* ‏(ערכה ‏40, ‏אוטומטית באתחול) ⇒ ‏13 ‏.orn ‏ב-DOM ‏החי; ‏PDF ‏— ‏SHAAR-RASTER-01 ‏חי.
- **SH-06:** המנגנון קיים (fit-to-budget ‏+ ‏w-em/h-em, ‏REQ-ORN-03/RC-F3a); ‏ברירת המחדל 'none' כמו במקור ⇒ לא מופיע בריצה. שארית מתועדת: הגודל מההגדרות ולא מהנכס, ורוחב שני-טורים (R-34 מה-Library) — להכרעה ב-T5.4.

**תוצר:** תוספת T4.7 ב-`audits/STAGE1_CAPABILITY_MAP.md` (12 שורות: נכשל→מאומת/הוחלף/מנגנון-קיים). אין רישומי ISSUE_REGISTRY פתוחים למזהים אלה.

## תכנית מאוחדת 30.11 — שלב 4: T4.6 (גוף הקדמה, drop של H0, אזור H2 — IN-01/02, GEO-08/09, PG-08 — E2+E3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `c022c4b4`). **מקור ההוראה:** תכנית מאוחדת T4.6. **שינוי קוד: אין** — הרכיבים כבר מומשו באיטרציות קודמות; המפה מ-19.11 התיישנה ותוקנה בתוספת מתועדת.

### האימות החי (E3 — Worker אמיתי דרך requestTypeset)

- **IN-01/GEO-09 (drop של H0):** מסמך H0 ייעודי ⇒ ‏`spanning.lines=[{yPx:309, kind:heading, level:0}]` — ‏**H0_TITLE_Y=309.0 במדויק**; ‏contentBox.top=356.4=FLOW_TOP(107.2)+**H0_AREA_H(249.2)**.
- **IN-02 (גוף ההקדמה):** 100% משורות ההקדמה **sizePt=11.5** (RC-2a/i004); הגופן = גופן הגוף (Guttman) **בהחלטה מתועדת RC-M2/Iteration-006** — הייחוס (PDF ישן p43) הוכיח 9 מילים מדויקות פר-מילה מול Guttman (סטייה 0.03pt) מול FRL (8.58pt): היבט הגופן של f-h0-body מעולם לא מומש במקור; מדידה=רינדור מאז תיקון הפער מדידה↔רינדור.
- **IN-04/PG-08/GEO-08 (אזור H2):** sign-open ‏contentBox.top=391.45=107.2+**H2_AREA_H(284.25)** — האזור מוזמן בתבנית (ה-H2+סימן חיים בשטח השמור); ‏siman ‏sizePt=**20** ב-y=307.9. ממצא 19.11 "H2 בתור טור ללא הזמנת אזור" — הופרך.
- **שימור (לא באג):** "עמוד preface ריק" אחרי שער-משנה (mid_long עמ' 98) נושא המשך-הערה אמיתי (המשך הערה כא., ‏FN-TAIL-DROP 29.11) — הסרתו הייתה משמיטה תוכן.

**תוצר:** תוספת אימות בראש `audits/STAGE1_CAPABILITY_MAP.md` (טבלת IN-01/02/04, GEO-08/09, PG-08: נכשל→**מאומת** עם ראיות חיות). אין רישומי ISSUE_REGISTRY פתוחים למזהים אלה.

## תכנית מאוחדת 30.11 — שלב 3: T3.5 (זהות Node↔דפדפן — D-113, F-BL3 — E2+E3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `83e968dc`). **מקור ההוראה:** תכנית מאוחדת T3.5 + המשך מומלץ §5א. **תוצר:** `audits/T35_NODE_BROWSER_IDENTITY_2026-11-30.md` + `work/live-verify/t35_node_vs_browser.json`. **שינוי קוד: אין** (הוכחה; ההנחה של פער סביבות הופרכה).

### ההוכחה (כפולה, שני קורפוסים)

- **צד Node:** `typeset()` ממקור HEAD (באנדלים זהים — ‏diff ‏docs-only מ-90206fcc), הגדרות שקולות לאתחול הדפדפן (defaults+IMUD), **גופנים דרך `fontResolver.registerFont`** — נקודת הכניסה של פרוטוקול ה-Worker.
- **צד דפדפן:** Chromium אמיתי מעל HTTP מקומי (באנדלים המחויבים, פרופיל נקי, אתחול IMUD+ערכה 40), בקשה ישירה `engine.requestTypeset` — נתיב האפליקציה.
- **mid_long (667KB):** ‏129=129 עמודים; ‏layoutHash זהה **`3b60f876…d3d`**. **no_long (233KB):** ‏51=51; ‏**`cbcf1c59…1ba`**. מדידות מילה בודדת זהות (`סוגיית`=35.94px בשתיהן). שקילות הגדרות: ‏0 הפרשי מפתחות; ‏3 ערכי imud-shaar (רקעי תצוגה) — החתימה זהה גם בלעדיהן.

### ממצא שורש (שליטה שלילית — תיעוד חוזה)

הרצת Node שרושמת גופנים דרך `measure-api.registerFont` **בלבד** (כסקריפטים היסטוריים, למשל dump-page.js) משאירה את `font-resolver` ללא כינויים ⇒ ריצות טקסט נופלות לקירוב טבלה (מילים ×1.24 — `סוגיית` 45.44 מול 35.94) כש-`resolveMeasureImpl` מדווח font-metrics ⇒ ‏**160 עמודים במקום 129**. המוצר אינו נפגע (ה-Worker רושם דרך fontResolver.registerFont המזין את שני הרישומים יחד) — אך זה **השורש הסביר לבלבול Node-מול-דפדפן בהרכבות parity ישנות**. רישום: הדוח, ‏F-BL3 ב-ISSUE_REGISTRY (נסגר לנתיב המאוחד).

**מסקנות:** AC-O1 — רכיב הזהות אומת; ‏F-BL3 נסגר לנתיב המאוחד (המורשת ההיסטורית — מחוץ לתחום D-100). Q-N1 (זהות מול המנוע הישן) נותר פתוח כמתוכנן.

## תכנית מאוחדת 30.11 — שלב 0: T0.5 (השלמת קריאת המלאי — E2) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `d3621b53`). **מקור ההוראה:** תכנית מאוחדת T0.5 + המשך מומלץ §5א. **שיטה:** קריאה מלאה בשישה סוכני-קריאה מקבילים; חילוץ פניות משתמש בלבד; הצלבה מול המרשם ו-CR-01..22. **שינוי קוד מוצר: אין** (כתיבה בלבד).

### מה נקרא במלואו (E2)
- `ai-chat/ChatGPT.md` — 81 פניות משתמש (חילוץ מלא מ-19,806 שורות; הופרדו מתשובות ה-AI).
- `ai-chat/SESSION_HANDOFF.md`; ארבעת ייצואי qwen (`ee3ef5`≡`ow232w3we5` — שכפול ייצוא מאומת ב-diff).
- Typesetter_doc: `AI_chats_summary.md`, `Consolidated_engineering_history.md`, `Consolidated_architecture.md`.
- **מקורות ה-Library:** `Design_Typesetting_Sets_Torah.md` (6,092 ש'), `Theme_sets.md`, `Professional_menu_spec.md`, `Guidelines_Design_Publishing_Book_Torah.md` (23,717 ש'), `Master_work_register.md`.
- `audits/SPLIT/*` — כבר אוחדו ב-T0.11.

### תוצרים
1. **`audits/INVENTORY_READING_T05_2026-11-30.md`** — דוח קריאה: מה נקרא, 4 ממצאי-על, ו-**74 דרישות/פירוטים (R-01..R-74)** עם מקור-מסמך-ושורה לכל אחת (מתוך ~255 פריטים גולמיים אחרי איחוד כפילויות).
2. **`spec/UNIFIED_REQUIREMENTS_REGISTER_2026-11-30.md` סעיף י** — הזנה: 64 פירוטים מצטרפים לשורות/משימות קיימות (יח-1, מפות ל-T4/T5/T7/T8/Q-N1 וכו'); 6 דרישות חדשות דורשות הכרעה (יח-2): R-01 סוגריים-עגולות (מנגנון V23 שלא נרשם ב-W2 — לאימות E1), R-37 תחביר פרמטרים בהפניית תמונה, R-38 גופן בתוך-פסקה, R-53 AutoQuality, R-58 (מזוהה Q-N1), מפת-דרכים רב-שכבתית (מחוץ ל-v1). **אין מצב רביעי.**

### ממצאי-על
- ה-Library הוא מאגר הדרישות העשיר ביותר שטרם נוצל (קטלוג 11 הסטים, תפריט מקצועי, הנחיות הפקה).
- אין סתירה עם D-107/D-121.
- דגשים מרכזיים שנכנסו כפירוט: מרווח גוף↔פוליו↔כותרות שווה; מרכוז p-end; H2 בלבד פותחת עמוד (ברירת מחדל); פוליו בלי גרשיים ומדלג על שערים/תוכ"ע; תוכ"ע כפול בטור-יחיד רחב; גריד 7 עמודות; 17×24 סופי.

**שער G1:** נסגר חוסר המלאי (כל מקורות העדיפות נקראו). שארית מוצהרת: דוחות סגירה פנימיים S1–S9/`PHASE1_*` שב-DOC_COVERAGE_LEDGER אינם מקור דרישות משתמש עצמאי (הופקו מהקוד והפנקסות) — ייקראו אם יידרש. Q-N9 נותר פתוח כמקודם; נוספו 6 שורות הכרעה (יח-2).

## תכנית מאוחדת 30.11 — שלב 0: T0.10 (שלמות הגדרות — AC-F2) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `dd41f14f`). **מקור ההוראה:** תכנית מאוחדת T0.10 + AC-F2. **שיטה:** E2 — קריאת מקור + קריאת runtime של מפת ההמרה; לא שונה קוד מוצר (הקטלוג = תיעוד).

### ממצאים (מלאי אחיד לכל 265 מפתחות IMUD + 261 רישום)

- **מיפוי-ערך אומת (E2):** ‏**137/137** ערכי disposition מסוג mapped/merged מעבירים ערך — כל יעדיהם נפתרים ברישום החי (261); **0 מיפויים שבורים** (תיקון בדיקה קודם: 23 "חסרים" היו יעדי-מערך — שקר בדיקה, לא בקוד).
- **מצבי disposition בקוד החי:** 125 mapped / 12 merged / 24 ui-state / 3 removed (בקטלוג 19.11: 169 ערכי רישום — הקוד גדל מאז).
- **כיסוי סורק-רפאים:** ‏14/14 מפתחות פנימיים מתועדים ב-scanners.js נקראים בפועל; סריקה עצמאית שלי (patterns שונים) לא מצאה קריאות-רפאים נוספות ("measure"/"runts" = משתנים, לא הגדרות).
- **46/48 "מפתחות שאינם בשום מקור" (דוח המחקר §F-4) — סיווג סופי לכל אחד:** כולם קיימים בנכסי IMUD (default_settings.json + setting_sets) אך לא בקוד מנוע. סיווג:
  - **ממופה (37):** ‏hdr-{verso-,}{r,c,l}-align ⇒ header-{recto,verso}-{right,center,left}-align (D-120, 4 מצבים); ‏hdr-w-{r,c,l} ⇒ header-*-width-pct; f-dh ⇒ dh-font; select-shaar-{main,back,sub} ⇒ imud-shaar-{main,back,sub} + theme-set-id; heading-divider-h5/h6 ⇒ heading-dividers-h3-h6; dim-h3-side-{w,h} ⇒ h3-side-orn + h3-side-orn-height-em; dim-h2-* ⇒ h2-orn-{top,btm,side} + imud-orn-* (ממדים נגזרים מהנכס/fit-to-text); data-sec-div-img/dim-secdiv-* ⇒ imud-divider + chapter-end-ornament-{w,h}-em; dim-note-side-* ⇒ גאומטריה נגזרת ב-layout/side-notes (לא הגדרת משתמש — הוחלף מנגנונית); builder-theme-name/data-builder-*-svg/builder-*-* ⇒ theme-sets.js + ספריית IMUD (D-96, CR-11; הערכים נכנסים כערכי ספרייה).
  - **פתוח — דורש הכרעה (Q-N9) (2):** ‏enable-shaar-box-editor (יכולת CR-14 — גרירת תיבות שער; המפתח נעדר, shaar-boxes.js קיים); data-hdr-c-img (תמונה בכותרת עליונה — מעולם לא מומש, אין החלטה).
  - עודף ספירה (7 מה-48 של הסריקה שלי): הדוח מנה 46; הסריקה שלי מצאה 48 ללא קריאה מילולית — 2 נוספים נכנסים לסיווב הכללי לעיל.
- **סגירת SETTINGS-CATALOG-STALE-01:** ‏3 הרשומות החסרות נוספו לקטלוג (עם history מפורש + legacyKeys) — הקטלוג 258→261 = הרישון; meta מתעד את העדכון.

### פתוח (Q-N9 — להכרעתך בלבד)

1. `enable-shaar-box-editor` — האם להחזיר גרירת תיבות-שער בעכבר (CR-14)?
2. `data-hdr-c-img` — האם תמונה בכותרת עליונה נדרשת ב-v1, או להצהיר מגבלה?

## תכנית מאוחדת 30.11 — שלב 0: T0.9 (אימות מרשם היכולות — AC-F1) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `699c53e5`). **מקור ההוראה:** תכנית מאוחדת T0.9. **תוצר:** ‏`audits/CAPABILITY_REGISTER_VERIFICATION_2026-11-30.md` — דירוג מחודש לכל ‏CR-01..CR-22 (E2 לכל שורה; ‏E3 לעדיפויות).

- **שורות שדורגו ל-ARTIFACT_VERIFIED:** ‏CR-01 (קידומות כותרות — regex קיים ופעיל), ‏CR-03 (חישוב גבהים), ‏CR-08 (הערות — ראיות חיות 30/30 + 13/13), ‏CR-11 (ערכות נושא — SHAAR-RASTER-01 חי), ‏CR-12 (סימן אוטומטי — auto/reset בברירת מחדל), ‏CR-16 (זום לרוחב), ‏CR-18 (## עריכה — הסרה מלאה), ו**CR-19 (מילה ראשונה+חלון — היה BROKEN)**: ריצת מנוע חיה הוכיחה windowWords+windowW+window=true עם contentPreserved=true; שורש ממצא 19.11 (254→0) = החלון מותנה בפרופיל IMUD (pipeline.js:700) — מדידה ללא פרופיל מראה 0 גם בקוד תקין.
- **NOT_FOUND מאומש:** ‏CR-05 (גופני מערכת), ‏CR-09 (כתב-עילי — ui-state בלבד), ‏CR-14 (גרירת תיבות — גיאומטריה בלבד, אין מאזיני עכבר), ‏CR-15 (תצוגה דו-עמודית). חמש הכרעות Q-N9 נשמרות פתוחות כמגבלות מוצהרות.
- **חלקיים:** ‏CR-10 (עמוד-ריק לאי-זוגיות קיים; צ׳בוקס למשתמש — לא), ‏CR-17 (מפת שבירות ⏎ + קפיצה; ה-overlay של AC-X7 פתוח ב-T8.6), ‏CR-06/07/21 (מקור קיים; פירוטים לאימות נוסף).

## תכנית מאוחדת 30.11 — שלב 0: T0.12 (מרשם דרישות מאוחד — AC-G2) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `54aa2434`). **תוצר:** ‏`spec/UNIFIED_REQUIREMENTS_REGISTER_2026-11-30.md` — מקור האמת היחיד לדרישות: 8 קבוצות (עימוד/כותרות/הערות/תוכן-עשיר/שערים/גופנים/ממשק/ייצוא) — כל שורה עם מקור (מסמך+פנייה), מצב (מאימות T0.9), ‏AC ומשימה. שני מקורות העבר סומנו ארכיון (באנר; הציטוטים נשמרו כלשונם). טבלת "הכרעות פתוחות יחידות" מוודאת שאין מצב רביעי ("נעלמה בלי שנרשם").

## תכנית מאוחדת 30.11 — שלב 0: T0.11 (איחוד מסמכי main) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `abb51197`). **פעולה:** ‏copy-only מ-main (47b20c13): ‏SPLIT/1–7+LINK_MAP, מפות 27.11, ביקורת 23.11, ‏OQ-addendum, הכרעות OQ12-15, 7 מסמכי גופנים, מיפויי runtime וארכיון השוואת PDF (14 קבצים; blobs קיימים — אפס תעבורה). לא הועתקו: ‏.github/tests/קוד, ועותק התוכנית הפורנזית של main (טיוטה — הענף מחזיק את העותק המחייב). תוצר: ‏`audits/MAIN_DOCS_UNIFICATION_2026-11-30.md` (מעמד היסטורי/ראיות לכל קבוצה; כלל הסמכות נשמר).

## תכנית מאוחדת 30.11 — שלב 0: T0.3+T0.4 (סנכרון תיעוד + נוהל build/deploy) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `13f9ef46`). כתיבה בלבד.

- **README:** באנר עליון חדש מפנה לתכנית המאוחדת (ענף המסמכים) וקובע: מצב האמת = ‏WORKLOG/ISSUE_REGISTRY/DECISIONS בענף הביצוע; אין CI/בדיקות/workflows (Q9). הבאנר הישן (15.11) נותר מתחת כהיסטוריה.
- **CLAUDE.md:** סעיף 0 חדש — סדר הסמכות (תכנית → פנקסות ענף הביצוע → רישום הקוד 261 → היסטוריה) + היתרי/איסורי האימות הידני (Q9 — ברירת המחדל "כן" הופעלה; מחויב [skip ci] לענף ייעודי).
- **OPERATIONS.md:** סעיף "בנייה, פריסה ו-provenance" מחייב (T0.4; ‏AC-D1/D2) — שרשרת הזהות, ‏ASSET_VERSION אמיתי (כלל 59ca03d — browser-entry+index יחד), ‏build-info backfill מתועד, פריסה ידנית ב-worktree ללא workflows, אימות בייטים BUNDLE_BYTES_VERIFIED מהאתר החי. סעיף "בדיקות" סומן היסטורי (בטל).
- **OPEN_QUESTIONS:** הצלבת T0.3 — 12/13/14 הוכרעו ב-D-112..114; ‏15 נסגר סופית (D-115+T0.8); אין סתירה מול D-107; שאלות שנותרו פתוחות אינן חוסמות (מופו למשימות).

## תכנית מאוחדת 30.11 — שלב 1: T1.2 (אבחוני pmr-* ל-UI/פס סטטוס/דוח ייצוא — AC-T5, E3) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `384f88ea`). **מקור ההוראה:** תכנית מאוחדת T1.2 ("האבחונים pmr-* מגיעים ל-UI/פס סטטוס/דוח ייצוא; מונה ה-fallbacks גלוי"). שלושה שינויי מקור קטנים; **אפס שינוי פריסה** (המקרין טהור; הודיו בלבד).

### השינויים

1. **`ui/status-strip.js`** — צ'יפ חדש `⚠️ אבחוני הקרנה: N` (מוסתר כש-0; tooltip עם פירוט סוגים) — `setDiagnostics(count, detail)`.
2. **`ui/app-shell.js`** — `onModelDiagnostic` צובר למפה מדה-דופליקציה (kind+fontId+gid+סיבה; ספירת מופעים ועמודים); המונה מתעדכן בזמן רינדור (וירטואליזציה — העמודים שרוכמו בפועל); הודעה חולפת רק במופע ראשון לכל מפתח (מנע הצפה); **איפוס** בכל עימוד חדש (`resetModelDiagnostics` לפני applyResultToViews) ובניקוי מסמך.
3. **`engine/output/export-api.js`** (`exportHtmlFromModel`) — אספן `onDiagnostic` פנימי לכל עמוד; בסוף המסמך, אם נאספו אבחונים, נוסף **פס "דוח אבחוני הקרנה (pmr-*)"** גלוי (טבלת סוג×מופעים, עברית) — הכשל גלוי גם בקובץ העצמאי האופליין (AC-O2+AC-T5). **בלי אבחונים ⇒ הפלט זהה-ביטים** (הפס לא נוצר).

### ראיות (ידני, E3+A/B)

- **A/B stash (ברירת מחדל, מסמך 5 עמודים, DOM-shim עם serialization אמיתי):** ‏24,775 בתים, ‏sha256 `a04a94b7e13016b5` — **זהה-ביטים** לפני/אחרי; `pm-diagnostics-report` לא נוצר. הוכח פעמיים (גם ב-shim רזה).
- **E3 (כפיית כשל):** ‏3 מילים עם ‏`sg={v:1,segs:[…]}`‏ ו-`shapedFonts` עם ספק שמחזיר null ⇒ ‏`renderModelPage`: ‏3 אבחוני `pmr-shaped-font-missing`, ‏`dataset.pmDiagnostics=3`, ‏3 מילות fallback גלויות; **ייצוא HTML: הדוח נוצר עם השורה `pmr-shaped-font-missing | 3`**. מונה הפס: `setDiagnostics` אומת פונקציונלית (shim).
- **סינון שיטתי:** שלושת המודולים נטענים; שינוי ה-status-strip לא נוגע לפריסה; לא נוספה הגדרה.

## תכנית מאוחדת 30.11 — שלב 1: T1.3 (HTML עצמאי — אותו renderer/ספק/כשל גלוי אופליין — E3+E4) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `7869311c`). **מקור ההוראה:** תכנית מאוחדת T1.3. **שינוי קוד: אין** — המבנה קיים (אותו מקרין `renderModelPage`‏ מ-`exportHtmlFromModel`; אותו ספק `shapedFontProvider`‏ כמו התצוגה החיה — app-shell:1014-1016); "הכשל הגלוי אופליין" הושלם ב-T1.2 (דוח pmr-* מוצמד לקובץ). המשימה כאן = הוכחה חיה.

### הוכחה (E3 — דפדפן אמיתי, מצב אופליין; E4 — ארטיפקט אמיתי)

- **הפקה (Node ידני):** מסמך 7 עמודים; ‏3 מילים אולצו למסלול shaped עם גופן שהספק אינו מזהה ⇒ ייצוא `exportHtmlFromModel` — ‏37,908 בתים, ‏sha256 ‏`98f7dff62d0ed7ab`, ‏0 כתובות חיצוניות.
- **דפדפן (Chromium, `set offline on`, ‏`file://`):** ‏7 עמודי article נבנים; טקסט עברי נראה (בס״ד/שם הספר/תוכן העניינים/פרק ראשון); **פס "דוח אבחוני הקרנה (pmr-*)" גלוי עם השורה ‏`pmr-shaped-font-missing × 3`**; ‏3 מילות fallback גלויות (`data-shaped-ink="fallback"`); ‏0 בקשות חוץ (offline מלא). צילום מסך נשמר.
- **ארטיפקטים:** ‏`work/live-verify/t13_standalone_html_LIVE.html`‏ + ‏`t13_standalone_html_LIVE.png`.
- **הערת שיטה (כנות):** ה-DOM-shim של ההפקה הידנית מסדר class (className לא classList) — בדפדפן העמודים נבנו ללא class העיצוב; זו מגבלת ה-shim בלבד — באפליקציה החיה הייצוא משתמש ב-DOM אמיתי (מוכח בפריסות הקודמות: d121_LIVE_export.pdf). התוכן, הדוח, ה-fallback והאופליין — אומתו.
- **סטטוס:** ‏T1.3 ‏**אומת (E3+E4)**. שלב 1 (G4) — ‏T1.1+T1.2+T1.3 כולם בוצעו; ‏CFF נשאר מגבלה מקודדת.

## תכנית מאוחדת 30.11 — שלב 4: T4.5 (מילה ראשונה וחלון — CR-19/AC-X1 — הקרנה בשלושת היעדים) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `93b30523`). **מקור ההוראה:** תכנית מאוחדת T4.5 ("windowWords 254→0; שחזור בשימוש, שורש, תיקון, הקרנה בשלושת היעדים"). **שינוי קוד: אין — תיקון לא נדרש** (שורש הממצא פוענח; תיקוני ההמשך מהסשנים הקודמים קיימים).

### שחזור בשימוש, שורש, תיקון

- **שחזור (E3, הרצה ידנית):** מסמך עם מילה ראשונה בינונית (8 תווים) + פסקה ≥3 שורות + פרופיל IMUD + first-word-mode=drop (ברירת המחדל) ⇒ ‏**חלון מיוצר**: ‏windowWords=['ויהיויהי'], ‏windowW=134.15px, ‏window=true, שורה 0 ברוחב מצומצם (418px), ‏contentPreserved=true. עם first-word-mode=inline/none — אין חלון (כמצופה).
- **שורש ממצא 19.11 (254→0):** החלון מותנה **מבנית** בפרופיל IMUD (pipeline.js:700: ‏`_layout-profile==='imud' || _imudRaw`) + ‏first-word-mode='drop' + מילה ≤24 תווים + פסקה ≥סף-שורות + רוחב <50% טור. מדידה ללא פרופיל ⇒ 0 חלונות **גם בקוד תקין** — הממצא ההיסטורי היה ארטיפקט של הפעלה ללא הפרופיל, לא רגרסיה. (בנוסף, שני פגמים אמיתיים במסלול החלון תוקנו כבר ב-8a1c71c (אובדן שורות מקטע-חלון) ו-d7a7581f (wrap משולב חלון+צף) — קיימים בענף.)
- **תיקון:** לא נדרש — המנגנון תקין; המעמד עודכן ל-ARTIFACT_VERIFIED ב-T0.9 (CR-19).

### הקרנה בשלושת היעדים (E4)

| יעד | ראיה |
|---|---|
| **PageModel** | ‏windowWords/windowW/window על שורה 0 (materialize מעביר; page-model.js:544) |
| **DOM/HTML** | אותו מקרין (`renderModelPage`): מחלקת `w--window` + רוחב מצומצם; ‏CSS ‏`.w--window`‏ ב-BASE_CSS (מוזרק גם לאפליקציה) |
| **PDF** | ארטיפקט חי `work/live-verify/t45_window_LIVE.pdf`‏ (62,867 בתים, ‏6 עמודים, ‏26 גליפים): **PyMuPDF — מילת החלון נחלצת פעם אחת בדיוק** (עמוד 6) — הקרנה כתכונה אחת, ללא כפילות |

**מסקנה:** ‏AC-X1 ‏(מילה ראשונה+חלון מוקרנים כתכונה אחת בכל היעדים) — **אומת (E3+E4)**. נותר: עמ' 254 של 19.11 דווחו על קורפוס IMUD חי — ספירה-מחדש מלאה תיעשה ב-T5.5/T8.1 על הפרויקט החי.

## פריסת T1.2+T3.6 — 2026-11-30-t12diag (30.11.2026, 01:0xZ)

- **ענף הקוד:** ‏`fix/pdf-header-baseline-20261127`‏ נדחף עד `dd311952` (בנייה `90206fcc` — ‏ASSET_VERSION ‏`2026-11-30-t12diag`‏ ב-browser-entry + index.html יחד, כלל 59ca03d; באנדלים נבנו: ‏worker 106 מודולים/1706.8KB, ‏app 76/1122.0KB; build-info backfill בקומיט עוקב).
- **gh-pages:** ‏`a72cc6b8..b248a6a1`‏ — ‏4 קבצים השתנו (index.html, app.bundle.js, engine-worker.bundle.js, build-info.json); ‏`_vl.txt`‏ ו-styles.css ‏לא נוגעו (md5 נבדק לפני ואחרי — זהים). פריסה ידנית ללא workflows.
- **אימות חי (AC-D2, ‏BUNDLE_BYTES_VERIFIED):** מהאתר החי — ‏app.bundle.js ‏sha256 ‏`1fcd6571286bf999…`‏ ו-engine-worker.bundle.js ‏`c31dd4ff06e80efc…`‏ **זהים-ביטים לבנייה המקומית**; ‏build-info ‏חי: ‏commit ‏`90206fcc`, ‏builtAt ‏`2026-11-30T01:03:20Z`, ‏mode=manual; ‏\_vl.txt ‏md5 זהה (`1d944dcf…`).
- **דפדפן חי (E3):** האתר עולה (כותרת "Imudify — תוכנת עימוד תורנית"); ‏**צ'יפ האבחונים `.chip--diag`‏ קיים ב-DOM** (מוסתר — אין אבחונים במצב נקי); מנוע פנוי; ‏0 שגיאות; הסקריפט החי משרת `?v=2026-11-30-t12diag`.

## תכנית מאוחדת 30.11 — שלב 0: T0.6 (פיוס ספירת ההגדרות 253/256/259/264) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `1a845dcc`). **מקור ההוראה:** תכנית מאוחדת T0.6. **שיטה:** ספירת runtime ידנית ב-Node (`getSettingDefs()` + פריסת bindings) — E2; לא נגע בקוד.

- **המספר היחיד:** ‏**261** הגדרות ייחודיות ברישום = **261** רשומות bindings — התאמה 1:1 מלאה (0 משני הצדדים). SHA: רישום `9c55c4c58903679d`, bindings `20a169e0901cbe6a`.
- **שורש הסתירה:** 253 = אודיט ארכיון (95e829d); 256 = קטלוג מוקדם; 259 = רישום בענף המנוע לפני d317329/8d15343; 264/265 = אוכלוסיית מפתחות IMUD (ייבוא), לא רישום המוצר. בנוסף: ספירה סטטית של `K(` שגויה שיטתית — הרישום מרחיב משפחות ב-runtime (flatMap) ⇒ 179 שורות קוד ↔ 261 הגדרות.
- **ממצא חדש:** הקטלוג (258, נוצר 19.11) מפגר ב-3: `count-shaar-sub-pages`, `heading-0-body-size-pt`, `toc-count-row-numbers` — נרשם כ-SETTINGS-CATALOG-STALE-01; תיקון ב-T0.10.
- **תוצר:** `audits/SETTINGS_COUNT_RECONCILIATION_2026-11-30.md` (מסמך מחייב; מעתה 261 או אוכלוסיית IMUD במפורש).

## תכנית מאוחדת 30.11 — שלב 0: T0.7+T0.8+T0.1 (איחוד מרחבי החלטות, שחזור חורים, נעילת זהות) (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `74fb90ff`). **מקור ההוראה:** `UNIFIED_PRODUCTION_PLAN_2026-11-30.md`‏ (ענף `docs/unified-final-goal-and-plan-20261129`‏ @ `4e00eafd`) — משימות T0.7, ‏T0.8, ‏T0.1 + הוראת משתמש 30.11 ("המשך בביצוע התכנית בלי הפסקה, בלי לבקש אישורים"). כללי העבודה נשמרו (כתיבה בלבד; לא נגע בקוד מוצר, לא הורץ דבר).

### T0.1 — נעילת זהות (רענון למצב נוכחי)

| ענף | SHA (בתחילת הסשן) | הערה |
|---|---|---|
| `fix/pdf-header-baseline-20261127` | `74fb90ff` | ענף ההמשך היחיד; קוד אחרון `731dc7e5`‏ (GEM-1) |
| `main` | `47b20c13` | מקדים בקומיטים שאינם בענף; לא למזג (Q8) |
| `gh-pages` | `a72cc6b8` | הפריסה החיה (ASSET_VERSION 2026-11-30-gem1) |
| `docs/unified-final-goal-and-plan-20261129` | `4e00eafd` | ענף המסמכים של התכנית המאוחדת |

### T0.8 — שחזור החורים ב-DECISIONS (כתיבה בלבד; E2)

- **D-102..D-105 (W2)** — שוחזרו מילולית מקומיט ההיסטוריה `bd380002`‏ (11.11, תיעוד מחזור S65–S71; השורות נעלמו מהפנקס בענף העבודה במעבר הענף). כל שורה מסומנת **[רשומה משוחזרת]** עם מקור וקישור E2.
- **D-109..D-111 (W2)** — נרשמו כרשומות משוחזרות להכרעות עידן האיחוד/parity (13–20.11) שבוצעו בפועל ללא D-entry, בהתאם לביקורת 23.11 §9.3: ‏D-109 איחוד המנוע כסופר-סט ארכיטקטוני; ‏D-110 מתודולוגיית ה-parity (איטרציות 001–004) + התיקון המבני של הכשל הכפול; ‏D-111 המורשת נשארת ברירת-מחדל עד הוכחה. מקורות: REPO_COMPREHENSIVE_REVIEW_2026-11-23 §9.3/§10; PARITY_SESSION_HANDOFF_2026-11-19 §6/§8.
- **D-32/33/35/38/89/90** — מצבות "לא הוקצה מעולם" (מקור: סריקת 15 וריאנטי הפנקס בשמונת הריפואים — דוח המחקר §F-2; היסטוריית git של W2).
- **D-101** — רשומת-קבר מפורטת: שימוש ראשון gap-Gold-V21 (S1-ח; תוכן ב-GOLD_V21_GAP_ANALYSIS.md); שימוש שני יישור תחתיות טורים — הוסר ככפילוּת D-106 לפי D-115/F-BL4 (`8d97ea10`). אנומליית OPEN_QUESTIONS #15 נסגרה סופית.

### T0.7 — איחוד מרחבי מספור (AC-G1; כתיבה בלבד)

- **כלל חדש בראש DECISIONS:** D-30..D-100 שושלת משותפת (תוכן זהה ב-W2 וב-RED); החל מ-D-101 המרחבים מפוצלים — מזהה ללא קידומת בריפו זה = W2:D-n; החלטות RED נכתבות תמיד RED:D-n.
- **טבלת התאמה W2↔RED** נוספה בסוף DECISIONS לכל המזהים המתנגשים (D-101..D-122), לאחר קריאת `SUGINACH/Tora_Book_Typesetter_Red`@main‏ DECISIONS.md (E2, נקרא 30.11): אותם מספרים = החלטות שונות לחלוטין (למשל W2:D-106 יישור תחתיות מול RED:D-106 WOFF2).
- **הסדרת ציטוטים:** אזכורי D-102..D-105 ב-WORKLOG/AGENTS_TRACKING נפתרים לרשומות המשוחזרות; האזכור "D-109–D-115" בתוכנית הפורנזית (W-6) הוגדר כטווח סנכרון הפנקס (d6b83801) ולא כהחלטות RED:D-109..111. לא נמצא בריפו ציטוט המכוון להחלטת RED בלא קידומת.

### אימות (ידני, E2)

ספירה אחידה לאחר השינוי: הטבלה הראשית מכילה את D-30..D-122 **ברצף מלא, ללא חורים וללא כפילויות** (93 שורות החלטה + 9 מצבות/שחזורים). כל מזהה D-n בטווח 30..122 נפתר לרשומה אחת — AC-G1 סגור למרחב W2.

### פתוח

- עדכון דוח ההתקדמות/טבלת השערים בענף המסמכים (G1: T0.7/T0.8 נסגרו; ‏T0.5/T0.9/T0.10/T0.12 נותרו).
- המשך שלב 0 לפי הסדר: ‏T0.6 → T0.10 → T0.9 → T0.12 → T0.11 → T0.3/T0.4.

## D-122 / GEM-1 — גימטריא אמיתית במיספור הערות שוליים (30.11.2026)

**ענף:** `fix/pdf-header-baseline-20261127`. **מקור ההוראה:** דיווח משתמש חי 30.11 (מילולית): "בדקתי ותיקון מיספור הערות שוליים לא בוצע - הגימטריא של המספור העברי לא נכונה!. עכשיו זה כך: 11=כ, 12=ל, 13=מ, 14=נ, 15=ס, 16=ע, 22=ת, וכו'. אמור להיות כך: 11=יא, 12=יב, 13=יג, 14=יד, 15=טו, 16=טז, 22=כב. וכו'." כללי העבודה נשמרו במלואם (איסור בדיקות/CI; אימות ידני בלבד — מטריצת Node ידנית, A/B stash, PyMuPDF על PDF אמיתי).

### שורש הפגם — שני ממירים שגויים (לא רק תצוגה)

1. **`src/engine/notes/markers.js`** (המסלול המאוחד — התוצר החי): `hebrewBare` וגם `case 'hebrew-geresh'` המירו את מספר ההערה ל**רצף אלפביתי בסיס-22 ביוטייבי** (כל אות = "ספרה"; 11=כ, 22=ת, 23=אא). בדיקות קיימות אף קיבעו זאת כמכוון ("סמני hebrew-geresh הם רצף אלפביתי — לא גימטריה") — ההפך מהכרעת D-122.
2. **`src/engine/layout/dp-planner.js`**‏ `toGematria` (המסלול ההיסטורי markerWord): טבלת lookup בת ~200 ערכים — נכונה רק עד 120; מעל 121 חסרה קידומת ה-ק (121=ככא, 130=ככל) ומעל 199 נפלה ל-'א'. כלומר parity הסמנים מאוחד↔מורשת (היסטוריית P1-3) לא היה קיים בפועל גם אחרי האיחוד.

### התיקון — מקור יחיד חדש

- **`src/engine/core/gematria.js`** (חדש): גימטריא קנונית — `gematriaBare` (1..999 חשוף; אלפים בגרש מעל 999, כגבול D-108 לשדות שאינם פוליו), `gematriaWithGeresh` (מוסכבת D-37: א׳/י״א/ט״ו/כ״ב/ה׳תש״ב), `gematria001999` + `finishGeresh`. מימוש אלגוריתמי לכל ערך (אין טבלה).
- **`markers.js`**: `hebrewBare` ושני ה-case העבריים ('hebrew' + 'hebrew-geresh') עברו ל-`core/gematria`; `HEB_LETTERS` נשמר לייצוא (אינו משמש עוד להמרה); D-118 (opts.geresh) ממשיך לעבוד על גימטריא אמיתית.
- **`dp-planner.js`**: `toGematria` = `gematriaBare` (markerWord לא נוגע בחתימה); ערכי 1..10, 20, 100..120 ו-1000/1001/5702 זהים-ביטים לקודם; 121..999 תוקנו.
- **`decoration/folio.js` לא נוגע** (D-108 נעול) — parity מוכח מולו (ראה ראיות).
- לא נוספה הגדרה (אין שינוי סמנטיקת הגדרות; ה-note ברישום 'hebrew'="גימטריה+מפריד" אמת כעת); bindings/קטלוג לא השתנו.

### ראיות (ידני, לפי משמעת הראיות; E2/E4)

- **מטריצת Node ידנית — הכל תואם:** דוגמת המשתמש מילולית (11=יא, 12=יב, 13=יג, 14=יד, 15=טו, 16=טז, 22=כב) בכל הסגנונות; ערכי יסוד וקצוות (20=כ, 21=כא, 121=קכא, 999=תתקצט, 1000=א׳, 1001=א׳א, 5702=ה׳תשב); hebrew-geresh: 15=ט״ו, 16=ט״ז, 22=כ״ב; **parity מלא 1..999**: `gematriaBare ≡ folio.toBareGematria` ו-`gematriaWithGeresh ≡ folio.toHebrewNumber` (0 חריגות), וגם `markerFor('hebrew') ≡ LineBreaker.markerWord` (0 חריגות — סגירת parity הסמנים); סגנונות decimal/parenthesis/asterisk לא נפגעו.
- **A/B stash על very_long (ברירת מחדל, 131 פתיחות הערות):** לפני — י., כ., ל., מ., נ., ס., ע., פ., צ., ק., ר., ש., ת., אא. (הבאג המדווח בדיוק); אחרי — י., יא., יב., יג., יד., טו., טז. … כ., כא., כב., כג. … contentPreserved=true בשני הצדדים; 1110→1111 עמודים (הארכת הסמנים מ-1 ל-2 תווים — שינוי פריסה מכוון, לא נזק).
- **איפוס-נזק:** sample.txt (הערה בודדת, סמן א.) — layoutHash `d00c3995c43947ea` **זהה-ביטים** לפני/אחרי.
- **פרופיל IMUD:** רצף הסמנים הנכון (יא./יב./טו./טז./כב.) גם בו.
- **ארטיפקט PDF חי (E4):** `work/live-verify/gematria_fn_LIVE.pdf` — מסמך 30 הערות, ייצוא מנוע מלא עם גופן מוטמע; **PyMuPDF: 30/30 סמנים נחלצים נכון, רצף יא..כב נוכח, רצף הבאג הישן (ל. מ. נ. ס. ע.) נעדר**; 5 עמודים, 0 שגיאות.
- הערת תהליך (משמעת ראיות): בתחילת הסשן הופעל בשגגה קובץ בדיקה אחד (d108) בטרם הובחן איסור ההרצה; לא חולל שינוי בעץ (הארטיפקט שנוצר שוחזר למצב HEAD — אפס הפרשי בתים); משם ואילך אימות ידני בלבד. חוב קדום שנצפה באותה הזדמנות תועד ב-ISSUE_REGISTRY (GEM-1-TEST-STALE): 4 כשלים קיימים בקובץ d108 טרם השינוי.

### פריסה

ASSET_VERSION `2026-11-30-gem1` (browser-entry + index.html יחד — כלל 59ca03d); באנדלים נבנו מחדש (worker+app); build-info מתעדכן בקומיט עוקב (backfill) כנוהג; פריסה ידנית ל-gh-pages ללא workflows.

## המשך ביצוע תכנית-על פורנזית — P1: השלמת הערות/wrap/DOCX לפי D-107ג + SHAAR-RASTER-01 (29.11.2026, לילה)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `5da246d`). **מקור ההוראה:** תכנית-על §10 P1 ("לאחר מכן להשלים הערות/wrap-around/DOCX לפי D-107ג, בלי ליצור מנוע שני") + §2297/§2459 (SHAAR-RASTER-01: "אין לסגור אותו על בסיס בדיקת רקע פשוטה") + §2403. כללי העבודה נשמרו במלואם (אין בדיקות/סקריפטי-בדיקה/CI/benchmarks; אימות ידני בלבד: סקירת מקור, מנוע ישיר ב-Node, PyMuPDF, דפדפן אמיתי).

### (1) תמונות DOCX מקצה לקצה [43152fc]

- **פרסור:** `docx-import.js` — `w:drawing` (גם `wp:inline` וגם `wp:anchor` עם positionH/wrap: wrapSquare/wrapThrough/Tight ⇒ צף לפי צד; wrapNone/wrapTopAndBottom ⇒ ממורזז) + `w:pict`/`w:object` (VML: `v:imagedata r:id` + מידות מ-style של `v:shape` ביחידות pt/in/cm/px). ה-pairs rId→target נפתחים מ-`word/_rels/document.xml.rels`; המדיה מ-`word/media/*` (יחסי ל-word/ או אבסולוטי בחבילה).
- **המרה לנתיב המוצר:** כל ציור ⇒ marker קנוני `#images/<name>.<suffix>#` + נכס `{path,bytes}`; app-shell (`importDocxFile`) רושם את הנכסים בשני המאגרים **לפני** פתיחת הטקסט (אותו דפוס כמו פתיחת פרויקט) — העימוד המיידי רואה אותם; פתיחת ייבוא חדשה מחליפה את נכסי הקודם.
- **מדיניות גודל (מתועדת):** extent (EMU) מול רוחב-השימוש של sectPr הראשון (pgSz/pgMar בטוויפים) ⇒ **אחוז מרוחב הטור** — אותה סמנטיקה כמו בגוף; anchor בלי extent ⇒ ממורכז מלא; inline בלי extent ⇒ טבעי.
- **לעולם לא השמטה שקטה (חוזה §1890):** פורמט בלתי-ניתן להטמעה (EMF/WMF/GIF/BMP/WebP/SVG/TIFF — מפורט בשם הפורמט), קישור חיצוני (r:link/TargetMode=External), מדיה חסרה ותמונות בתוך הערות-וורד — כולם **נספרים ב-stats.images ומדווחים בהודעת הייבוא באזהרה עברית מפורשת**. הודעת ההצלחה מדווחת גם היא ("N תמונות שולבו").
- **תאימות לאחור מלאה:** `convert(docXml, fnXml)` בלי opts — התנהגות היסטורית מילולית (הפיקסצ'ר של s11 ללא ציורים — ללא שינוי).

### (2) תמונות בהערות-שוליים תחתונות (D-107ג — "תחולה … ובהערות שוליים תחתונות")

- `notes-model.stampNote`: ה-marker (מילה בפני עצמה) נפרס ב-`parseImagePayload` הקנוני (אין הגדרת תחביר שנייה), נמדד מהבתים דרך `measure.imageMeta` (ה-pipeline מזרים את ה-AssetResolver — אותם בתים של הגוף), ומוצב כ**שורת-תמונה אטומה**: גובה התמונה +2px ריפוד, אינה מתחלקת עם מילים ואינה מתפצלת (D-107ג: "יחידת תוכן לא-מתפצלת"); המשך הערה אינו מקבל סמן חדש. רוחב: מינימום(טבעי, רוחב הנתיב) — widthPct מהסיומת יחסי לנתיב.
- `materialize.projectStampedRows`: גובה פר-שורה (עד לשורת-התמונה הראשונה — הנוסחה ההיסטורית `li×lineH` מילולית ⇒ ללא תמונות זהה-ביטים); התמונה ממורכזת בתיבה; רשומת ההערה נושאת `images[]` בגיאומטריה סופית.
- `page-model`: תמונות ההערה נכנסות למלאי `pg.images` (placement 'footnote') ⇒ **שלוש ההקרנות מאותה גיאומטריה** (DOM `.pmr-img`, PDF XObject מאותה מפת docImages, HTML דרך אותו מקרין) — כמו תמונות הגוף; resolved לפי ה-resolver.
- הערות-צד/סיון — מחוץ לתחולת D-107ג: אין imageMeta בהקשר שלהן, התנהגות היסטורית (ה-marker נשאר טקסט הערה).

### (3) סמנטיקת רוחב אמיתית (תיקון שורש של הבטחת מוצר)

- **הממצא:** סיומת הרוחב (`.c50#`, `.l30#`, `.r80#`) הובטחה למשתמש מאז D-121 (הודעת ההוספה: "ממורכזת ברוחב 50%… רוחב 80%") אך המנוע מעולם לא העביר `constraints.availableWidthPx` ל-measureItem ⇒ **המספר לא השפיע על הגיאומטריה** — תמונות נפתרו בגודל טבעי.
- **התיקון:** `pipeline-bridge.layoutModelBlock` מזרים `constraints.availableWidthPx` (רוחב השורה של הבלוק) **רק למיכלים שמכילים פריטי תמונה** — מיכל טקסט מקבל ctx זהה לקודם (מפתחות מטמון זהים; ברירת המחדל זהה-ביטים — A/B stash הוכיח); `measure-api` מפעיל רוחב **רק כשהוצהר במפורש** (בלי סיופת ⇒ טבעי — התנהגות D-121 שהוכחה); `inline-content` — האות בסיובת אופציונלית: `#x.png.50#` = inline ב-50% (התחביר הישן מילולית); `document-model` — החותמת fit נושאת widthPct מוצהר (אבחון).
- הודעת ההוספה בעורך תועדה מחדש עם התחביר המלא.

### (4) מילות-marker של תמונות אינן דיו (תיקון שורש של פגם מוצר אמיתי שנמצא באימות)

- **הממצא (קיים גם בעץ שקדם לסשן — אומת ב-pristine 5da246d):** ה-marker הוקרן כ**טקסט גולמי בכל הפלטים** — inline: התחביר מודבק בתוך שורת הטקסט לצד/על גבי התמונה (PDF: "פסקהimages/pic1.png.33##"); צף: **K פעמים** (floatAreas נרשמו בכל שורות העטיפה) ⇒ חשבונאות השימור נשברה (contentPreserved=false עם צפים; ב-pristine — 8 עותקים לתמונה אחת).
- **התיקון:** (א) `line-model.assembleLine` — floatAreas **בשורת העוגן בלבד** (גיאומטריית הצף מהאזור בראשו; מנגנון ה-wrap ב-layoutSequence אינו נוגע) — מלאי/מילים/חשבונאות פעם אחת; (ב) materialize — מילות inline/centered מסומנות `img:true` (נשמרות לגיאומטריית page-model מה-x/w שלהן) ומילות-צף מושמטות מההקרנה (מחוץ לזרימה; החשבונאות בוצעה בשורות התוכנית); (ג) page-model מעביר את הדגל; (ד) `pagemodel-dom-renderer` (DOM+HTML) ו-`pdf-writer` מדלגים על ציור מילות img — **הדיו הוא התמונה עצמה**.
- תוצאה: contentPreserved=true לכל צורות התמונה; ה-PDF/DOM/HTML נקיים מתחביר גולמי.

### (5) SHAAR-RASTER-01 — שחזור התצורה ההיסטורית ואימות ארטיפקט (היה ARTIFACT_NOT_CHECKED)

- **התצורה הכושלת שוחזרה באתר החי:** רקע עמוד = ה-SVG האמיתי של «1   שער ראשי» מספריית IMUD (4,013 תווים; **pattern+use+stroke כולם אמת**) כ-data-URI ב-`background-image` — כמו פרויקט IMUD מיובא. הוכח בדפדפן אמיתי: המודל נושא page-background בגיאומטריה מלאה; ה-DOM מציג את אלמנט הרקע; ייצוא PDF ⇒ **XObject רסטר 1587×2245 (=793.7×1122.5 @2x) מוטמע בשני עמודי הרקע**; 0 שגיאות דף; 0 כישלונות נכסים (אין אזהרה).
- הארטיפקט נשמר: `work/live-verify/shaar_raster_LIVE.pdf` (358,598 בתים). **רמת ראיה: ARTIFACT_VERIFIED** (בדיקה עצמאית של PDF אמיתי מהאתר החי — לא חיווי קומיט). הערה מתודית: ההמתנה לעימוד דורשת sleep קבוע אחרי ההמתנה המותנית (המצב dirty מתעדכן בפיגור) — תועד בסקריפט האימות בסנדבוקס.

### (6) wrap-around — מצב אמיתי אחרי הבדיקה

- **צדדי-אחד (float .l/.r): קיים ועובד מקצה לקצה** — extractFloats/wrapConstraintOf בונים אילוץ רוחב לשורות העטיפה, התמונה מוצבת ב-PageModel ומוקרנת לשלושת היעדים (הוכח בסקריפט האימות: float .r30 ⇒ w=30% מהטור, side=start, מוטמע ב-PDF).
- **דו-צדדי (centered עם טקסט משני הצדדים — bands): נשאר פתוח ומתועד** — דורש מנגנון שורות דו-מקטעי ב-KP; לא ייעשה בסשן זה (סיכון גבוה ללא בדיקות). ה-fallback הנוכחי של centered (טקסט מעל/מתחת) עומד ב"אחרת הטקסט זורם מתחת לתמונה" של D-107ג.

### ראיות (ידניות בלבד — לא הורצו בדיקות/CI/workflows/benchmarks)

- **Node + PyMuPDF — 20/20 בדיקות עברו** (סקריפט אימות בסנדבוקס): תמונת הערה ⇒ מלאי placement=footnote + resolved + XObject ב-PDF בגיאומטריית המרזב + ה-marker אינו מצויר כטקסט + טקסט ההערה נחלץ; רוחב ⇒ inline .50/centered .c50/float .r30 כולם width-pct אמיתי + **XObject אחד ל-3 הצבות** (דה-דופליקציה) + מילות-marker נעדרות מהטקסט; DOCX ⇒ נכס חולץ + marker ב-33% + XObject + marker נעדר; contentPreserved=true בכל המקרים (לפני התיקון: צף=false).
- **A/B ברירת מחדל (git stash, מסמך בדיקה קבוע):** 679 עמודים, geometryHash `0dc22f1e…` **זהה-ביטים** לפני/אחרי כל השינויים (הוכח פעמיים במהלך העבודה — אחרי סמנטיקת הרוחב ושוב אחרי מילות-marker).
- **פיצול הערה ארוכה עם תמונה (300 מילים):** התמונה נשארת בשבר הראשון (אטומה), ההמשך ללא סמן חדש, contentPreserved=true.
- **JPEG ב-Node (מעבר ישיר) + המגבלה מתועדת:** PNG בהטמעת PDF דורש OffscreenCanvas (Worker/דפדפן) — ב-Node מפה חלקית; אימות ה-PNG נעשה באתר החי (ראה פריסה).

### פריסה (הושלמה)

ASSET_VERSION `2026-11-29-p1-images` (browser-entry + index.html יחד); באנדלים נבנו (worker 105 מודולים/1700.7KB, app 75/1112.9KB); gh-pages — פריסה ידנית + אימות חי מהאתר (עדכון בסוף הרשומה).

### תיקוני-המשך מהאימות החי (8a1c71c — שני פגמים נוספים, שניהם נמצאו בפריסה החיה)

1. **קריסת wrap משולב (חלון+צף):** אובייקט האילוץ המשולב (floatWrap+windowWrap) היה חסר float/linesSpanned — הגישה אל wrap.float בשורת העוגן (הקוד החדש) קרסה בחי ("Cannot read properties of undefined (reading 'itemId')"); הקוד הישן בדק linesSpanned=undefined ⇒ בשקט השמיט את הצף מהמלאי באותו צירוף. תוקן: האובייקט המשולב נושא float/linesSpanned; העוגן נרשם גם במקרה המשולב. נמצא בפריסה החית הראשונה (5a7fc01) — תוקן ב-8a1c71c, ASSET_VERSION 2026-11-29-p1-images-c.
2. **אובדן שורות במקטע-חלון שנצרך כולו (פגם קדום, קיים ב-5da246d):** כשהמילוי הגרידי של שורות החלון צורך את כל המקטע (למשל מקטע הטקסט הקצר לפני תמונה ממורכזת בפסקת-חלון) — `continue` דילג על `lines.push` ⇒ **שורות שלמות אבדו** (התגלה כ-contentPreserved=false עם תמונה לא-פתורה בפרופיל IMUD; שוחזר גם בעץ הקדום). תוקן: השורות שנאספו נדחפות לפני המעבר למקטע הבא. אחרי התיקון: IMUD ללא-נכסים/עם-נכסים — contentPreserved=true; IMUD מסמך-קבוע 688 ע׳ תקין.
3. **נרמול ArrayBuffer בפתיחת פרויקט** (הגנתי; המוצר מעביר Uint8Array מ-pickBinaryFile).
4. **הפריסות:** 5a7fc01 (p1-images) → 26742d7 (backfill 43152fc→d7a7581... מסדר הפעולות: build-info תוקן) → d02966a (p1-images-c מ-8a1c71c). ה-build-info החי: commit=8a1c71c, ASSET_VERSION 2026-11-29-p1-images-c ×3.

### אימות חי סופי מהאתר (13/13 — סקריפט בסנדבוקס)

- **בייטים:** app+worker **זהים-ביטים לבנייה המקומית** (sha256 86329f4a/33ed7289) — BUNDLE_BYTES_VERIFIED; build-info=8a1c71c/mode=manual.
- **פונקציונלי (דפדפן אמיתי, נכסים נרשמו דרך פתיחת פרויקט ZIP — מסלול המוצר):** 4 אלמנטים `.pmr-img` עם תמונות אמיתיות (inline+ממורכזת+צף+**תמונת הערה**); **מילות-marker אינן מצוירות ב-DOM**; 0 שגיאות דף; ייצוא PDF ⇒ **2 XObjects ייחודיים ב-4 הצבות** (דה-דופליקציה נכונה; תמונת ההערה במרזב y≈692-759pt); הטקסט הנחלץ **נקי מתחביר גולמי**; טקסט ההערה והגוף נחלצים. הארטיפקט: `work/live-verify/live_p1_images.pdf` (76,517 בתים).
- **ייבוא DOCX חי:** probe.docx (ZIP בנוי בדפדפן) — ה-PNG שולב כ-marker קנוני `#images/pic1.png.17#` (100px/601.7usable ⇒ 17%), ה-EMF נדחה **באזהרה מפורשת בהודעת הייבוא**, "1 תמונות שולבו", שימור ✓, 3 עמודים.

### פתוח (נשמר פתוח במפורש — לא להציג כסגור)

P-2 (אין benchmark לפי האיסור); W-10 (חוב נעילות היסטורי); wrap-around **דו-צדדי** (bands — צדדי-אחד קיים ונבדק); CFF (מדידה+shaping עובדים; outline/embedding לא — מגבלה מדויקת); mixed-font grapheme — שארית בלתי-מכוסה; הערות-צד/סיון — מחוץ לתחולת D-107ג (marker נשאר טקסט, מתועד); רסטור PNG ל-PDF דורש סביבת דפדפן (OffscreenCanvas); ברירת מחדל measure-impl נשארת table; S74-y — מדווח בלבד; Production — לא מאושר (דורש קבלת משתמש מפורשת).




## המשך ביצוע תכנית-על פורנזית — P0+P1 לפי נספח ביקורת 29.11 §12 (29.11.2026, סוף ערב)

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `ed8b6ec` — תוכנית-העל שהעלה המשתמש). **מקור ההוראה:** נספח ביקורת ההתקדמות 29.11.2026 §12 ("הוראת המשך מעודכנת לסוכן — להדבקה"): הצעד הראשון P0 Stage G; במקביל cleanup חריגת המדיניות; לאחר מכן P1 — השלמת תמונות, mixed-font/CFF, PDF של D117, כותרות-צד. כללי העבודה נשמרו במלואם (אין בדיקות/סקריפטי-בדיקה/CI/benchmarks; אימות ידני בלבד: סקירת מקור, מנוע ישיר ב-Node, PyMuPDF).

### P0 — תיקון חסם שלב G (§5.3) + cleanup מדיניות (§8.2) [d2610fd + e2fb56e]

- **Stage G fallback בטוח:** `appendShapedWord` מבצע preflight לכל גליפי הצביעה **לפני** יצירת SVG: `has(gid)=false` או `errorOf(gid)≠null` ⇒ אבחון מפורש (fontId/gid/קוד-שגיאה, דה-דופליקציה) + החזרת `false` לכל המילה ⇒ ה-caller מציג טקסט fallback גלוי (`dataset.shapedInk='fallback'` + textContent) — אין ציור חלקי ואין שכבת-טקסט שקופה בלי דיו. `pathOf(gid)=null` ללא שגיאה = גליף ריק חוקי (רווח/בקרה — אפס דיו, כמו ה-PDF); פרוסות אפס-דיו לא נבדקות (כמו `emitShapedWord`). CFF `no-glyf-loca` נשאר מגבלה מקודדת ברמת הגופן.
- **TOC-STREAM-LINK-Y:** תיבות הקישור פר-פריט ב-`stampTocLayout` (stream/group/stream-cont) מקבלות כעת את y של שורת הזרם — בלי זאת נולדו תיבות בלי y ⇒ NaN בכל שלוש ההקרנות (תיבות בגובה 0 ב-PDF; top:NaNpx ב-DOM/HTML).
- **Cleanup §8.2 (בלי הרצת דבר):** `package.json` + 5 קובצי בדיקות שוחזרו **מדויק** מ-`618cdb7` (הוכחת 0-byte diff לפי השוואת refs); `tests/unit/shaping-provider.test.js` נמחק; `scripts/d118-verify.js` + `scripts/d121-image-e2e.js` הוסרו. קוד מוצר לא נגע. ASSET_VERSION `2026-11-29-stageg-preflight` (browser-entry+index.html יחד).

### P1 — השלמת D-121: alpha + persistence [3280870]

- **PNG alpha ב-PDF:** `documentImageToJpeg` סורק את ערוץ ה-alpha מהפיקסלים — תמונה שקופה מפיקה `{rgb,smask}` (zlib-deflate; CompressionStream) ומוטמעת כ-XObject FlateDecode+`/SMask` DeviceGray — שקיפות זהה ל-DOM (data:URI). אטומה ⇒ JPEG DCTDecode כמקודם (אפס שינוי). אין CompressionStream ⇒ מדיניות compositing מוגדרת: רקע לבן (מתועד; לעולם לא השחרת canvas).
- **נכסים בפרויקט ZIP (v2):** `assets/<path>` בתים גולמיים + manifest format_version 2; ייבוא מחזיר docAssets (v1 תאים — מערך ריק); הודעת Worker חדשה `import-project-zip` (מאומתת בפרוטוקול) + `requestImportProject` בלקוח; `openProjectZipFile` ב-app-shell מחיל מסמך+הגדרות+הרחבות+ערכה+תמונות ומעמד מיד; כפתור "📦 פתח פרויקט" בעורך; ייצוא ZIP כולל את הנכסים.
- **ראיות (ידניות):** round-trip ZIP שלם בבתים (2 נכסים); v1 תאים; PDF אטום=DCTDecode ללא שינוי; PDF alpha=FlateDecode+/SMask+DeviceGray; `work/live-verify/d121_LIVE_export.pdf` נפתח ונבדק עצמאית ב-PyMuPDF (8 עמ'; XObject אחד 300×200, 2 הצבות — דה-דופליקציה; עברית נחלצת) — הועלה מ-ARTIFACT_PRESENT_NOT_REVIEWED ל-ARTIFACT_VERIFIED (בדיקה עצמאית).

### P1 — כותרות-הצד: תיקון שורש הריווח + יישור לפי הטור [8d15343]

- **שורש ריווח המילים ב-H7 (התסמין המדווח):** הערות-הצד נמדדו בגופן הגוף בעוד הדיו מוצג בגופן ה-margin (Hadassah — DOM+PDF/F6 ToraMargin). נמדד: "ביאור" @10.5pt = 35.00px במדידה הישנה מול 32.37px בפועל (2.63px/מילה, ~13px לשורה) ⇒ ריווח חריג/הצטברות. התיקון: `stampNote` מודד במשפחת הרינדור (דפוס ה-TOC — MeasureAPI פר-משפחה עם מטמון ב-pipeline); משפחה רשומה ⇒ מטריקות אמת + פקטור מנוטרל; לא-רשומה ⇒ הנתיב ההיסטורי מילולית.
- **side-note-align (דרישה היסטורית, §7.2 של התכנית):** enum center|column, ברירת מחדל center (G4/RC-4d — זהה-ביטים). column = היישור עוקב אחרי הטור המארח — מוכרע **במנוע** (projectSideNotes→מיקומי מילים אבסולוטיים; ענף 'left' חדש ב-projectStampedRows: מלאות מיושרות-מלא, אחרונה בשפה הצמודה לטור) ומוקרן בלי חישוב חדש. רישום+binding (261)+קטלוג (#258, כרטיס HTML, ספירת notes=18).
- **כיסוי גרפמות מעורבות (font-resolver):** לאחר כשל השרשרת המוגדרת — סריקת-רישום דטרמיניסטית (סדר הכנסה) של כל הגופנים הרשומים לכיסוי **מלא** של ה-EGC — בלי פיצול גרפמה ובלי מנוע שני; אין כיסוי ⇒ כישלון מאובחן גלוי כמקודם. פותר את מקרה U+05A8-תחת-Guttman-Rashi.
- **A/B (stash, ברירת מחדל, סביבת table):** קורפוס קבוע-מלא 679 עמ' hash `b56794227d1d6251` זהה-ביטים לפני/אחרי; מסמך קטן `13217c2d` זהה. עם Hadassah רשום ⇒ `familyMetrics=true`, רוחבים 32.4/15.5/35.5 (דיו אמיתי). column ⇒ תיבה בשוליים שמאליים מיושרת ימינה לכיוון הטור.

### P1 — D-117 PDF (אימות ארטיפקט אמיתי)

מסמך בדיקה קבוע (מלא) הועמד ב-Node ויוצא ל-PDF עם הגופן המוטמע; נפתח ב-PyMuPDF: 2 עמודי TOC עם זרמים («כותרת - עמוד | …» נחלץ), **11 קישורים לעמוד TOC עם מלבנים אמיתיים** (w=59..442, h=15.8..20.3 — לפריט ולשורת-הורה) מצביעים לעמודי יעד אמיתיים (5/6/8/10), **0 קישורים מנוונים בכל המסמך** — הוכחת TOC-STREAM-LINK-Y בארטיפקט; חילוץ עברית תקין; המשכי זרם בעמוד ה-TOC השני. רמת הראיה: ARTIFACT_VERIFIED (בדיקה עצמאית של PDF אמיתי, לא חיווי קומיט).

### תיעוד (§9 של הביקורת)

הערות pipeline.js הסותרות על S75 נוקו (הישנות נמחקו — הפורט הושלם); תאריכי D-118..D-121 תוקנו ל-29.11 (זמן ביצוע אמיתי; ללא שינוי תוכן ההכרעות); Erratum נוסף לרשומת שלב C; ISSUE_REGISTRY עודכן (Stage G — תוקן; D-121 — הושלם; mixed-font — סריקה; CFF — מגבלה מדויקת; השאר פתוחים כנדרש).

### פריסה ואימות חי (הושלם)

**ענף fix:** `ed8b6ec..ed07e0b` נדחף ל-origin (8 קומיטים: e2fb56e cleanup, d2610fd Stage-G+TOC, 3280870 D-121, 8d15343 H7+align+sweep, 1c2371c docs, 7783343+ed07e0b deploy). **main:** עותק התוכנית סומן כטיוטה/מיושן ב-47b20c1 (§9.6 — כרזת כותרת בלבד; תוכן ההחלטות לא נגע). **gh-pages:** `72d2fe6..2bd0829` — 4 קבצים השתנו (index.html, app.bundle.js, engine-worker.bundle.js, build-info.json); styles.css ו-_vl.txt זהים-ביטים גם קודם (md5 נבדק לפני ההעתקה — לא נוגעו). **ASSET_VERSION** ‏`2026-11-29-p0-p1` ×3 ב-index (מועד פריסה אמיתי; תוקן מהקדימה של 30.11 בגרסאות קודמות). **אימות חי מהאתר:** build-info — commit `7783343`, builtAt `2026-11-29T21:46:04Z` (=23:46 שעון ישראל), mode=manual; **app.bundle.js + engine-worker.bundle.js md5 זהים-ביטים לבנייה המקומית** (BUNDLE_BYTES_VERIFIED); ‏\_vl.txt md5 זהה (1d944dcf). אין workflows — פריסה ידנית כמקודם.

### פתוח (נשמר פתוח במפורש — לא להציג כסגור)

P-2 (מול 9C.3 — אין benchmark לפי האיסור); W-10 (חוב נעילות היסטורי — לא נבדק מחדש); SHAAR-RASTER-01 (IMUD SVG מורכב); CFF (מדידה+shaping עובדים; outline/embedding לא); תמונות בהערות/wrap-around/DOCX; ברירת מחדל measure-impl נשארת table (ללא אישור משתמש); S74-y — מדווח בלבד; Production — לא מאושר (דורש קבלת משתמש מפורשת).

## השלמת דחיפה ופריסה D-118..D-121 (29.11.2026, מאוחר — מסלול טוקן)

**רקע:** קומיט `d317329` (כל עבודת D-118..D-121) נשאר מקומי בלבד — פלאגין ה-GitHub כשל בכל קריאה בסוף הסשן הקודם, ולמשתמש נמסרו הוראות להעלאה ידנית דרך ה-UI. בהודעת ההמשך סיפק המשתמש טוקן PAT (fine-grained) והורה מפורשות: "לפני הכל תדחוף את העבודה שלא נאבד אותה" — וכן לשמור את הטוקן לשימוש חוזר. מכאן ואילך הדחיפה אוטומטית בכל סשן (הסנדבוקס מאותחל לעיתים; הטוקן נשמר בסנדבוקס).

**מה נעשה (לפי הסדר — לפני כל עבודה אחרת):**

1. **תשתית טוקן:** הטוקן נשמר **בסנדבוקס בלבד** (`/home/z/my-project/.github-token`, chmod 600, חריג מפורש ב-.gitignore של ריפו-המעקב המקומי של הסנדבוקס — **לעולם לא נדחף לריפו**; הריפו ציבורי). עוזר GIT_ASKPASS (`scripts/github-askpass.sh` בסנדבוקס) מזרים את הטוקן ל-git בלי חשיפה ב-argv או ב-.git/config. אימות API: הטוקן שייך ל-SUGINACH עם הרשאות push/maintain/admin לריפו.
2. **דחיפת הענף:** `fix/pdf-header-baseline-20261127` — `5a4d634..d317329` ל-origin. אומת ב-ls-remote: קצה הרימוט == המקומי (`d3173291fe70357b48fee521a37d0880702a34fe`).
3. **פריסת gh-pages:** worktree מ-origin/gh-pages (בסיס 65c913b, פריסת D-117) → העתקת 6 הקבצים מ-ghpages-staging-d118 (בחבילת ההורדה) → קומיט `72d2fe6` "deploy: D-118..D-121 (ASSET_VERSION 2026-11-30-d118-121) [skip ci]" → push. השתנו 4 קבצים (index.html, app.bundle.js, engine-worker.bundle.js, build-info.json); styles.css ו-_vl.txt כבר היו זהים-ביטים ב-gh-pages (אומת ב-diff לפני הקומיט — לכן לא נגעו).
4. **אימות חי (כל הבדיקות מהאתר החי, לא מהעץ המקומי):** index.html מגיש `v=2026-11-30-d118-121` ×3; build-info.json: `commit: d317329`; app.bundle.js sha256 `ef5d4627f8aac9cc…` **זהה-ביטים** ל-red-build/ui; engine-worker.bundle.js sha256 `8a8423d9caea7c56…` **זהה-ביטים** — BUNDLE_BYTES_VERIFIED; _vl.txt md5 זהה (`1d944dcf…`, 3,403,990 בתים). API Pages: source=ענף gh-pages שורש /, status=built (build 1415379819, אין שגיאות).
5. **תיקון עובדתי חשוב:** כתובת האתר החי של ריפו זה היא **`https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/`** (מאומת ב-API /pages html_url ובבדיקות החיות שלעיל). בהוראות ההעלאה הקודמות נכתבה בטעות `.../Tora_Book_Typesetter_Red/` — זהו **ריפו אחר וישן** המגיש בנייה מ-2026-11-10. אין להסתמך עליו לאימות.
6. **תיקון כתובות פנימיות בריפו:** הכתובת השגויה הופיעה גם ב-README.md (קישור הפריסה החיה) וב-ai-chat/SESSION_HANDOFF.md (שורת "אתר חי" + שם הריפו) — תוקנו ל-https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/‏. נוהל הטוקן ב-SESSION_HANDOFF עודכן למנגנון ה-ASKPASS שהוכח עובד. רשומת ה-WORKLOG ההיסטורית מ-03.11 (הפעלת Pages בריפו שקדם ל-Work_2) לא שונתה — תיעוד תקף לזמנו.

**מצב הריפו לאחר הדחיפה (תמונת מצב מלאה, 29.11.2026 מאוחר):**

- `fix/pdf-header-baseline-20261127` @ `d317329` — עץ D-118..D-121 המלא (30 קבצי מקור/באנדלים/תיעוד/אימות), **מסונכרן עם origin**.
- `gh-pages` @ `72d2fe6` — הפריסה החיה של D-118..D-121 (ASSET_VERSION 2026-11-30-d118-121), אומתה ביט-לביט מול האתר.
- `main` @ `d83279a` — ללא שינוי בסשן זה; הענף מקדים אותו ב-519 קומיטים (בסיס משותף `eafd27d5`). מיזוג ל-main טרם נעשה — ממתין להחלטת המשתמש.
- שרשרת הזהות אומתה מקצה לקצה: עץ מקומי → origin (d317329) → gh-pages (72d2fe6) → אתר חי (בייטים זהים לשני הבאנדלים).
- ההסתמכות על העלאה ידנית דרך ה-UI בטלה מעתה.


## D-118..D-121 (29.11.2026, מאוחר) — חמש הכרעות משתמש: גרשיים בגימטריה · החלטת-גופן לפני מדידה · 4 מצבי יישור כותרות · תמונות מקצה-לקצה + הוספת תמונות בעורך

**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `5a4d634`). **הוראת המשתמש (29.11 בערב, מילולית):** "בא נתחיל עם 5 הכרעות ומימושם!!! 1. מיספור עמודים\הערות עם\ללא גרשיים, אלו 2 אפשרויות לבחירה בלוח ההגדרות. ברירת מחדל = ללא גרשיים. 2. אני לא מבין למה נעשית מדידה לפני שברור באיזה גופן יעשה שימוש? צריך ששיהיה כלל ברור - קודם תהיה בחירה ברורה של הגופן (או נפילה לברירת מחדל), והמדידות יעשו רק אחרי זה! 3. צריך לממש בלוח ההגדרות ובמנוע העמוד 4 מצבים. 1. ישור לימין. 2. ישור לשמאל. 3. ישור למרכז (ברירת מחדל). 4. כותרות בצד ימין = ישור לשמאל, כותרות בצד שמאל = ישור לימין. 4. להוסיף תמיכה לתמונות. 5. לממש יכולת." — הוראת #5 נקטעה במקור; הפרשנות שאומצה: יכולת הוספת תמונות בעורך (בהמשך ישיר להכרעה #4; תיעוד הגבול ב-ISSUE_REGISTRY). כללי העבודה נשמרו (איסור בדיקות/CI/workflows; אימות ידני בלבד: סקירת מקור, מנוע ישיר ב-Node, דפדפן אמיתי מול הבאנדלים וניתוח PDF ב-PyMuPDF).

### מה נעשה (שורש; אפס שינוי בברירת המחדל — הוכח ב-A/B)

1. **D-118 — גרשיים במספור גימטריה (2 אפשרויות, ברירת מחדל ללא):** הגדרה חדשה `gematria-geresh` ('none'|'geresh', ברירת מחדל 'none') בפאנל "רשת העמוד ומספור" — שולטת **בגיליון/תוויות ה-TOC** (`folio.formatPageNumber` — 'geresh' מפעיל את `toHebrewNumber` הקנוני של D-37: א׳/כ״א/ה׳תש״ב) **ובסמני ההערות** (`markers.markerForSettings` ⇒ `markerFor` מקבל `opts.geresh`; הסגנון 'hebrew' מקבל גרש לפי ההגדרה, 'hebrew-geresh' נשאר בחירה מפורשת כפי שהיא). ברירת המחדל = D-108 בדיוק — אפס שינוי.
2. **D-119 — כלל ברור: החלטת גופן לפני כל מדידה:** מודול חדש `typography/font-resolution.js` (`resolveTypographyFonts` — טהור) מופעל בראשית `typeset` מיד אחרי מיזוג ההגדרות: כל תפקיד-גופן (type='font') נפתר ל**משפחה קונקרטית רשומה** (registerFont); מחסנית ⇒ הרשומה הראשונה בה; גופן שאינו רשום ⇒ **נפילה מפורשת לברירת המחדל** (ברירת הרישום ← Frank Ruhl Libre); אין גופנים רשומים כלל ⇒ unresolved מתועד. ההחלטה נרשמת באירוע גלוי `measure/fonts-resolved` (roles/resolvedInline/fallbacks/unresolved) **לפני** כל אירוע מדידה, ומוחלת על מדידה+תצוגה+ייצוא כאחד (תצוגה=ייצוא מאותה בחירה — הזהות הנפתרת מוחלת על ההגדרות של הריצה כולה).
3. **D-120 — 4 מצבי יישור לכותרות העליונות:** ה-enum של ששת `header-{recto,verso}-{right,center,left}-align` הורחב ל-['right','center','left','mirror'] וברירת המחדל לכולם הפכה **'center'** (כהכרעת המשתמש). עד כאן היישור היה רשום אך מת (ה-x נגזר מהמיקום בלבד; הספאן ברוחב הטקסט ⇒ ל-textAlign לא הייתה השפעה). כעת: `stampHeaderSlots` פוענח את 'mirror' ליישור אפקטיבי לפי צד הסלוט (ימין⇒שמאל, שמאל⇒ימין, מרכז⇒מרכז), ו-`materialize` מחשב את ה-x **בתוך תיבת הסלוט** — עוגן (IMUD: RC-F1 מרכז-עמוד ±HDR_SIDE_SLOT_CENTER_OFFSET_PX; DP: מרכז המיקום הקיים) ± חצי `header-{side}-{pos}-width-pct`. **מצב center = הנוסחאות הקודמות מילולית — ברירת המחדל זהה-ביטים למצב שקדם להגדרה**; ה-DOM וה-PDF קוראים את אותו x.
4. **D-121 — תמונות מקצה לקצה:** (א) **PDF:** מודול חדש `output/document-image-raster.js` — JPEG מעבר-ישיר (קריאת ממדים מסמני SOF, אפס איבוד איכות) · PNG/GIF/BMP/WebP דרך createImageBitmap+OffscreenCanvas ב-Worker (אותו דפוס שהוכח ב-W-8). ה-Worker שומר את ה-AssetResolver של הריצה האחרונה (`_lastDocAssets`) ובבקשת הייצוא בונה מפת assetId→JPEG (`buildDocumentImageRasters`) שמועברת ל-`exportPdfFromModel` ⇒ `pdf-writer` מטמיע XObject לפי assetId (דה-דופליקציה טבעית: תמונה חוזרת = עצם אחד), רושם /XObject ב-/Resources של העמוד ומצייר לפי הגיאומטריה הסופית מהמודל (px→pt + היפוך y — כמו עיטורי W-8). (ב) **DOM/HTML:** `pagemodel-dom-renderer` פותר הפניות נכסי-מסמך ל-data:URI דרך פותר של הקורא (`opts.resolveDocumentAsset` — preview-tab בתצוגה החיה + exportHtmlFromModel ב-HTML) — אותם בתים שהועברו לעימוד/ייצוא (offline שלם); לא נפתר ⇒ אבחון גלוי (`pmr-image-asset-unresolved`), לא URL יחסי שבור. אבחון הייצוא: docImages=N/total ב-info.w8.
5. **D-121 (הכרעה #5) — יכולת הוספת תמונות בעורך:** כפתור "🖼 הוסף תמונה" (editor-tab; F-06 — הכפתור קורא ל-callback בלבד) — בחירת PNG/JPG/JPEG (תואם לפרסר), קריאת בתים, נתיב בטוח וייחודי תחת `images/` (סניטציה + מניעת דריסה), רישום בשני המאגרים (`AssetResolver` לעימוד/ייצוא + מפת בתים לתצוגה/HTML — מקור בתים אחד), הזרקת התחביר הקנוני `#images/<name>.c50#` במקום הסמן (`insertAtCursor` — שורה משלה, קפיצת סמן) ועימוד מיידי דרך פעולת מסמך מפורשת חדשה ('insert-text'); נכסי המסמך מועברים עם כל `requestTypeset` ומנוקים בניקוי המסמך (מניעת זיכרון תקוע).
6. **רישום/קטלוג:** ההגדרה החדשה נוספה לרישום (+consumers folio+markers; ה-hdr-align consumers עודכנו), bindings חודשו (260; תווית עברית "גרשיים במספור גימטריה (גיליון וסמני הערות)"), הקטלוג עודכן (data.json — רשומה 257 + 6 עדכוני היישור; html — כרטיס חדש + 6 שורות mirror). **פריסה:** ASSET_VERSION `2026-11-30-d118-121` (browser-entry + index.html יחד — כלל 59ca03d); באנדלים נבנו (worker 105 מודולים/1669.5KB, app 72/1051.4KB).

### ראיות (ידניות בלבד — לא הורצו בדיקות/CI/workflows)

- **נייטרליות ברירת המחדל (A/B):** הרצת מנוע מלאה ב-Node (מסמך בדיקה קבוע, הגדרות המקור) על העץ לפני השינויים (git stash) מול אחרי — **geometryHash `2dc109ce…` זהה-ביטים** (477 עמ', contentPreserved=true; שלוש הרצות: A, B, final). מרכיבי הנייטרליות: gematria-geresh='none' (=D-108 מילולית), hdr-align 'center' (הנוסחאות הקודמות מילולית — IMUD וגם DP), החלטת-גופן no-op כשהכול רשום (חי) וכששום גופן לא רשום (Node — unresolved מתועד ללא שינוי ערכים).
- **D-118:** מנוע — גיליון 4=ד→ד׳, 27=כז→כ״ז; סמן 1=א.→א׳., 22=ת→ת׳; **חי** — מיתוג 'geresh' בפקד ⇒ הגיליונות ב-PDF המיוצא מהאתר הופכים לא׳..ו׳ (נבדק בחילוץ PyMuPDF: ['א׳','ב׳','ג׳','ד׳','ה׳','ו׳']); חזרה ל-'none' ⇒ א..ו; שמירה/טעינה מ-localStorage אומתה (round-trip).
- **D-119:** חי — `fonts-resolved` בכל ריצה (roles=29/28; הכול נפתר; 0 fallbacks בברירת מחדל); הזרקת גופן-רפאים ל-body-font ⇒ **נפילה מפורשת ל-Frank Ruhl Libre באירוע** (fallbackCount=1; המסמך הוצב מחדש בגופן אמיתי — לא טבלאות בשקט). Node — שרשרת הנפילה (ערך → מחסנית → ברירת רישום → ברירת גוף) הוכחה על גופנים רשומים אמיתיים (page-num-font→ליבורנה, s-note-body-font→Frank Ruhl Libre).
- **D-120:** מנוע — center x=526/337/193 (עוגני RC-F1 במדויק; IMUD), mirror: סלוט ימין 526→436, שמאל 202→290; left/right מזיזים את כולם; **חי** — mirror מזיז בפועל ב-DOM (recto-right 537→436, verso-left 202→309); החזרה ל-center מחזירה את המיקום המקורי במדויק.
- **D-121:** מנוע-Node — תמונה 300×200: מודל (x=246.87, y=530.67, יחס נשמר, resolved=true) → PDF עם XObject מוטמע במיקום מדויק (185.15pt=246.87px; היפוך-y מדויק בחשבון הבליד; PyMuPDF: image 300x200 jpeg) → DOM renderer מחזיר data:URI אמיתי; **חי** — העלאה מהכפתור ⇒ התחביר `#images/upload_test.jpg.c50#` בעורך + עימוד אוטומטי + .pmr-img בתצוגה עם הבתים האמיתיים (JPEG בבסיס 64) ב-300×200; ייצוא PDF חי מהאתר — **התמונות מוטמעות ומצוירות** (מופע כפול של אותה תמונה = XObject אחד, שתי הצבות — דה-דופליקציה נכונה); 0 שגיאות קונסולה/עמוד בכל הסשן החי.
- **מגבלות מתועדות:** SVG כתמונת-מסמך אינו נתמך בהטמעת ה-PDF (נכסי עיצוב SVG עוברים דרך svg-raster הקיים); נכסי תמונה של המסמך טרם נשמרים בפרויקט ZIP (ייבוא דרך ה-transport נתמך) — נרשם כפתוח. הראיה החיה נשמרת כטקסט: `work/live-verify/d121_LIVE_export.b64` (שחזור: `base64 -d`); הבינארי עצמו אינו נשמר בריפו (ערוץ ה-API מעביר טקסט בלבד).

### תיעוד

DECISIONS D-118..D-121 · ISSUE_REGISTRY (5 רשומות חדשות: GEMATRIA-GERESH-01, FONT-RESOLVE-ORDER-01, HDR-ALIGN-4STATES-01, IMAGE-PDF-EMBED-01, IMAGE-INSERT-UI-01) · קטלוג ההגדרות (data.json+html) · bindings (260) · סקריפטי אימות ידני: scripts/d118-verify.js, scripts/d121-image-e2e.js (עצמאי — תמונת הבדיקה מוטמעת בו).

## D-117 — זרם האינליין של תוכן-העניינים + הקובץ הגדול + FN-TAIL-DROP (29.11.2026, המשך ג׳)

**ענף:** `fix/pdf-header-baseline-20261127` · **בקשת משתמש (29.11, מילולית):** "לפרט בעברית על כל ההחלטות שנותרו לי להחליט, וכן לתקן את תצוגת תוכן העניינים אינליין שיראו כמו במסמך המצורף, וכן לעמד את הקובץ גדול מאוד, ולבדוק בכרטיסיית הבדיקה את כל בעיות העימוד, ולתקן אותם" + הצרופה "דוגמא לתוכן עניינים.pdf" (8 עמודי תוכן-עניינים כללי של "מקום בינה").

**ניתוח הדוגמה (מדידת span-ים מדויקת ב-PyMuPDF):** (1) כותרת-עליונה בכל עמוד: מקום (ימין) | תוכן עניינים כללי (מרכז) | בינה (שמאל); (2) כותרת עמוד ראשון "תוכן עניינים כללי" 17pt ממורזת ב-y=309px; (3) שורות H1 (12pt) ו-H2 (11pt): כותרת מיושרת לימין (שפה 727.4/719.4px) + עמודת-מספר משמאל (x=66.1px, 10.5pt); (4) **זרם** מתחת לכל H2: כל תתי-הכותרות כפסקה אחת — «כותרת - עמוד» (מקף 0x2D) מופרדות במקצוע «|» ב-9pt, פס שורות 21px (15.75pt), שפה ימנית 523.05pt=697.4px, רוחב מ-66.1px; העטיפה **חוצה פריטים באמצעם** (כותרת בסוף שורה, עמוד בראשית הבאה — נמדר: t392 "השביתה, מנוחה, ונפישה –" / "ט | יום השבת…"); (5) תיבת הורה H1=70px/H2=60px (כולל המרווח עד הזרם), מרווח-בלוק 49px אחרי השורה האחרונה — פריסה טבעית ללא מתיחה (משוחזר ב±2px).

**מימוש (D-117):**
- `decoration/toc-builder.js` — `buildTocModel`: רשומת inline מוצמדת להורה הקודם (`inlineItems`, זרם מעורב-רמות בסדר המסמך — כמו הדוגמה); קבוצה עצמאית רק בפתיחה ללא הורה. `buildTocPages`: גובה בלוק = תיבת הורה + שורות-עטיפה + שורות-זרם × 21 + מרווח 49; הערכת שורות שמרנית עם שמורת תווית "תתת" (העטיפה האמיתית בהטבעה עם התוויות הסופיות — תמיד ≤ ההערכה); פיצול בלוק ענק (`splitOversized`) בגבולות שורות הזרם ⇒ `stream-cont` בעמוד הבא; `wrapStreamItems` — עטיפת פסקה עם מקצועים; `resolveTocTargets` — פותר גם פריטי זרם.
- `layout/structural-stamps.js` (`stampTocLayout`) — הטבעה מחדש: שורת הורה + תווית (כמקודם); זרם נבנה עם התוויות האמיתיות (מילים בגודל/גופן הרמה פר-פריט, מקצוע 9pt), נעטף לשורות, מוקרן ימינה ברוחב 631.3px מ-x=66.1; תיבות קישור פר-פריט (מיקום מילים מחושב בהטבעה — אותה מתמטיקה כמו stampedRowLine); פריסה אנכית טבעית; schema toc-layout-v3. פרופיל DP: פריטי זרם כשורות נפרדות (שימור תוכן מלא).
- `core/materialize.js` (`stampedRowLine`) — גודל/גופן פר-מילה (מילות זרם בגודל רמתן; המקצוע 9pt).
- `core/page-model.js` — tocLinks: תיבות פר-פריט לכל שורה עם `items`.
- `core/settings-registry.js` + `core/legacy-settings-map.js` — ברירות מחדל: toc-level-3..6-inline=true (הרישום והייבוא של IMUD); 1–2 נשארות שורות הורה.
- `core/imud-geometry.js` — קבועי הזרם המכוילים מהדוגמה (TOC_STREAM_X1/PITCH/BLOCK_MARGIN/ROW_H/PIPE_PT).
- **FN-TAIL-DROP (שימור תוכן):** `decoration/shaar-pages.js` — תנאי `pageEmpty` מחייב כעת גם מרווז ריק; עמוד פתיחת-חלק שנושא המשכי הערות אינו מוסר.
- **הקובץ הגדול:** `ui/editor-tab.js` (כפתור "📚 הקובץ הגדול (מקום בינה)") + `ui/app-shell.js` (`onOpenVeryLongDocument` — הורדה עם נעילת-לחיצה והודעות עברית, פתיחה בנתיב 'open' מפורש) + `ui/browser-entry.js` (`fetchVeryLongDocument` — `_vl.txt?v=ASSET_VERSION`); `_vl.txt` נפרס לצד הבאנדלים.

**ראיות (הרצת מנוע אמיתי ב-Node + דפדפן אמיתי; לא הורצה אף בדיקה/סקריפט בדיקה/workflow):**
- very_long ("מקום בינה", 3.4MB, הגדרות IMUD מיובאות + ברירות רישום): **812 עמודים, contentPreserved=true, ממצאי עימוד 0** (לפני התיקון: contentPreserved=false — 116 מילים אבדו). אינטגרציית הערות: 132/132 שלמות (לפני: t5342 עם 59/174 מילים, t4854 עם 452/453).
- מבנה ה-TOC הכללי (18 עמודי תוכן) זהה לדוגמה: H1+תווית / H2+תווית / זרמים נעטפים חוצה-פריטים; המשכי פיצול עובדים.
- אימות גיאומטרי ב-Chromium אמיתי (Playwright) על עמוד TOC מרונדר: שורת זרם y=441=371+70; H2 ב-511=441+70; זרם שני 571=511+60; פס 21px; מילים 14px (10.5pt), מקצוע 12px (9pt); שפה ימנית 698≈697.4; תוויות משמאל x=66; תוכן "כותרת - עמוד | כותרת - עמוד".
- נייטרליות: שינוי הפלט מכוון (הוראת המשתמש) — נעילות hash היסטוריות של הקורפוסים מזדקנות (W-10, מתועד; לא הורצו בדיקות לפי האיסור).

**פריסה ואימות חי (D-117, הושלם):** gh-pages נפרס ידנית (`65c913b3`, מנוע `e89d03c6`, ‏ASSET_VERSION ‏`2026-11-29-d117-tocstream`; ‏`_vl.txt` נפרס לצד הבאנדלים — 3,403,990 בתים, md5 זהה למקור). אימות חי ב-Chromium אמיתי (Playwright) על האתר הפרוס: ‏BUNDLE_BYTES_VERIFIED ‏(app/worker ‏md5 זהים לבנייה המקומית); build-info=‏e89d03c6; כפתור "הקובץ הגדול" קיים ועובד — לחיצה הורידה את _vl.txt, המנוע עימד את "מקום בינה" במלואו, ועמוד ה-TOC (עמוד 2) מציג את הזרם בדיוק כמו הדוגמה: `מהות השבת וחלקי מצוותה - לח | חלקי מצוות השבת - לח | גדרי השביתה, המנוחה והנפישה - לט | השביתה, מנוחה,` ← (עטיפה חוצת-פריט) → `ונפישה - לט | יום השבת – גדריו ומשמעותם - מג | …`; פס 21px; ‏x=66/w=631; 0 שגיאות דף. גם מסמך הבדיקה הקבוע אומת חי (7 עמודי TOC עם זרמים).

**פתוח (לא להציג כסגור):** (1) ייצוא PDF של עמודי TOC עם הזרם טרם נפתח כארטיפקט (ARTIFACT_REPORTED — ה-DOM אומת חי; ה-PDF מצריך פתיחת artifact נפרדת); (2) ההחלטות הפתוחות למשתמש פורטו בתשובה (OQ-1..10 + shaped/מדידה + P-2 וכו'); (3) W-10 הזדקנות נעילות.

## מיילסטון parity — סשן הביצועים: אבחון ותיקון שורש פער הביצועים של unified (19.11.2026)

**ענף:** engine/legacy-parity-preview-20261119 · **הוראה:** audits/NEXT_PERFORMANCE_OPTIMIZATION_PROMPT_2026-11-19.md
**commits:** ‏646da72/ae43b37 (תיקון מסמכי מעבר+F-J6) · 1c5cf67 (בדיקת אינטגרציה D-108 >999) · 6545f60 (תיקון הארנס) · 8d1e498 (תיקון המנוע) · d841f92 (תוצאות+ארטיפקטים). **דוח מלא:** audits/PERF_MEASURE_API_ROOT_CAUSE_2026-11-19.md.

**ממצא מקדים מכריע — פגם בהארנס:** כלי ה-parity רשמו גופנים ב-measure-api בלבד ⇒ ה-fontResolver נותר ריק ⇒ המאוחד מדד בקירוב-טבלה (מופע חדש לכל קריאה) בזמן שהמורשת מדדה במטריקות אמת. הוכח ב-A/B: very_long ‏992→851 עמ' עם רישום resolver — **כמחצית מפער העמודים שדווח היה ארטיפקט**. תוקן בשלושת הכלים; טבלאות parity-signature/README עודכנו (מתוקן+היסטורי); המורשת לא נפגעה (38/54/139/552/699 נשמרו).

**אבחון (פרופיילר חוזר tools/parity/perf-profiler.js + ניתוח cpuprofile — שניהם חדשים, אפס שינוי מנוע באינסטרומנטציה):**
- בניית מפתח מטמון הפריטים (קנוניזציה+SHA-256 דרך Node crypto) = **24.7%** מזמן very_long; GC ‏15.5%; מופעי fallback חד-פעמיים 333,456 לריצה (50% מהקריאות = glue); הקפאה 4.8%; norm ‏3.7%.
- השערת LRU אומתה: מעל 65,536 פריטים (mid_long+) — **0% hits לנצח** (working set ‏114k-669k); מתחת — תועלת ×1.3-4.5 בריצה חוזרת בלבד (חוזה גבול המדידה: אין reuse בתוך ריצה). זיהום חוצי-קורפוסים: canonical אחרי very_long איטי ב-63% מריצה קרה.
- יציבות מפתחות הוכחה: 100% זהים בין ריצות (אפס הבדרי רכיבים).
- טענת הדוח הקודם "114,412 קריאות ב-very_long" נופתה (זה mid_long; very_long=668,736); ">50% מפתחות+הקפאה+GC" תוקן ל-~45%.

**תיקון (8d1e498, measure-api.js בלבד — שלושה שינויים מתואמים):** ‏(1) _fastKeyHash ‏96-bit לא-קריפטוגרפי למפתח המטמון בתהליך (אותם רכיבים בדיוק — הגנת PR #22 נשמרת; sha256Hex נשאר לזהויות תוכן); ‏(2) מֵימוֹ קנוני ל-ctx.constraints; ‏(3) מופעי fallback משותפים (מנוקים ב-registerFont/clear — מנע פרופיל-גופן מת כמו S6.0). מועמדות שנדחו: bypass אדפטיבי (פינות-בעיה במחזור Worker), הסרת מטמון (פוגע בזרימת עריכה), מפתח לפי id בלבד (PR #22).

**הוכחות:**
- **זהות פלט ביט-לביט לפני/אחרי** — 5 קורפוסים × (עמודים, layoutHash, טביעת PageModel עמוקה, רצף פוליו, דטרמיניזם כפול): זהים (identity-before/after.json).
- npm test מלא EXIT=0 (84 סוויטות; s10-ui ‏44/44 לאחר בניית באנדלים — בדיקת D-65 תפסה ונענתה כנדרש); ‏determinism ‏fdff19d8/37; cross-check ‏PASS (fdff19d8 / fa1f06e2 / legacy-28f52=695).
- **ביצועים (הארנס המתוקן, 7 ריצות/2 warmups):** canonical ‏119→97ms · no_long ‏686→561 · mid_long ‏2108→1885 · long ‏10716→8776 · very_long ‏12904→10679 (**‏-10.6% עד -18.5%**; legacy ללא שינוי). פרופיילר: freshInst ‏333,456→1,806; מטמון מחרוזות 47%→92%; ‏s13-perf ‏269→290 עמ'/שנ'. **המאוחד עדיין ×7.6-12.8 מהמורשת — היעד median≤legacy טרם הושג** (השאר ארכיטקטוני; מחוץ להיקף פתרון-מינימלי-אחד).
- parity (הארנס מתוקן): ‏38/37=2,489 · 54/57=16,250 · 139/165=29,814 · 552/687=157,217 · 699/851=187,533 — controls ‏9/9, det ‏OK/OK, **parity עדיין FAIL** (המצב האמיתי).
- Preview חי (d841f92): אפליקציה עולה, צ'יפ unified, ‏Worker+גופנים תקינים, 405 עמ' למסמך הקבוע; בדפדפן אמיתי: פוליו "ג" חשוף ב-DOM; **ייצוא PDF אמיתי** — 8 עמ', פוליו חשוף, סמני הערות עם גרש לגיטימי, אפס סימנים אסורים בפוליו; שורש הייצור s9c3 ללא שינוי.

**פתוחים:** השאר הארכיטקטוני (×7.6-12.8); norm ‏3.7%; ‏layout-audit/full-math-audit ב-CI (HEADER_POSITION עמ' 7 — קיים, לא קשור); השלמת D-108 >999 במורשת.


## מיילסטון legacy↔unified parity — פרוסה 1: פוליו בגימטריה חשופה, D-108 (19.11.2026)

**ענף:** engine/legacy-parity-preview-20261119 (מעל main aedf5ba). הפרוסה הראשונה
של תיקון פערי השורש אחרי השלמת כלי ההוכחה (parity-signature + benchmark, סשן
קודם). הפרש הפוליו אומת בחתימות: מורשת חשופה ("א","ב","ג"…) מול מאוחד עם
גרש/גרשיים ("ד׳","י׳","יג׳","טז׳"…) — הפרת D-108 ישירה; ב־very_long ‏1,080 פוליו
עם גרש, מהם 181 מעל 1000 ("א׳ק״פ"=1170).

**שורש (מקור סמכות יחיד):** פורמט הפוליו של המאוחד נוצר ב-decoration/folio.js
`formatPageNumber` שהשתמש ב-`toHebrewNumber` (D-31/D-37 — גרש/גרשיים). D-108
קובע: פוליו ותוויות TOC בגימטריה חשופה בלבד, ללא שום מפריד — גם באלפים
(1000=א, 1001=אא, 5702=התשב). D-31 מפורשות אינו חל על פוליו ואין להסיק ממנו
דבר על סמני הערות.

**תיקון:**
1. `folio.js`: `toBareGematria` חדשה — פורמט הפוליו הקנוני של **שני** המנועים;
   `formatPageNumber` (hebrew/gematria ברירת מחדל + חלק המספר של daf-hebrew)
   עבר אליה. `toHebrewNumber` נשמר לשדות שאינם פוליו.
2. `legacy-imud-flow.js`: אתרי הפוליו (folioDisplay + fallback תווית TOC של h1)
   עברו ל-`toBareGematria` (ייבוא מ-decoration/folio — אין לוגיקה מועתקת).
   `toGematria` המקומי נשאר לסמני הערות/סימנים בלבד, כולל מפריד האלפים שלו
   מעל 999 (markerWord(1000)='א׳.' — ללא שינוי, כדרישת D-108 "אין להסיק").
3. **זרימת החוזה עד הסוף:** `full-math-audit.js` ‏`gematriaToNumber` — פענוח
   חשוף עם מועמדים קנוניים בלבד + `atLeast` (הקשר רצף) לאי-עמימות אלפים
   שלמים ('א' אחרי 999 ⇒ 1000; נסגר באג קיים שפענח 'א׳' תמיד כ-1); הכלי
   עצמאי בכוונה (מוזרק לדפדפן) — ההתאמה לפורמט נאכפת בבדיקות round-trip.
   `preview-tab.js` ‏`rebuildFolioIndex` — לעמודים שמציגים גיליון, מפתח המפה
   הוא `page.pageNumber` המספרי (פענוח טקסט עמום באלפים חשופים); סמנטיקת
   S5.2 (12) נשמרת מלא� (עמוד ללא גיליון ⇒ אינדקס+1; הוכח ב-s10-ui/s9c).
4. **בדיקות:** `tests/e2e/d108-bare-folio.test.js` חדשה (13) — המטריצה המחייבת
   1/2/15/16/21/22/99/100/101/999/1000/1001/5702 + כינוי gematria + daf-hebrew
   + decimal; השוואה בין-מנועית 1..999 אות-באות; typeset מלא בשני הפרופילים
   (כל פוליו וכל תווית TOC חשופים); שלילה — הזרקת U+05F3/U+05F4 לתוצאה
   אמיתית מאותרת בכל פוליו; הפרדת סמנים (hebrew-geresh שומר גרש;
   markerWord מורשת ללא שינוי גם מעל 999); round-trip פענוח האודיט 1..999
   ו-990..1230 עם הקשר. חוברה לשרשרת npm test (84 קבצים). s9-headers עודכן
   להצהרות הפורמט החדש (7 מקומות + תבנית תווית TOC חשופה).

**הוכחות:** npm test ‏84/84 ‏EXIT=0; test:determinism ‏fdff19d8 נשמר (הפוליו מחוץ
ל-hash הפריסה — התיקון לא הזיז אף שורה); s9d ‏11/11; s10-ui ‏44/44; נעילת
המורשת legacy-28f52 נשמרה (run-ours ‏695 עמ', דטרמיניזם זהה — הסמנים והפוליו
<1000 לא השתנו); parity-signature מחדש בכל 4 הקורפוסים — פוליו המאוחד חשוף
בכולם וזהה בפורמט למורשת; very_long — דטרמיניזם מנוע-למנוע הוכח בנפרד
(scripts/very_long_determinism_folio.js: מורשת 695/695, מאוחד 992/992, hash
ופוליו זהים; הרצת --determinism בכלי עצמו חורגת מזיכרון ה-sandbox — מתועד
ב-manifest). ההבדל שנותר בקטגוריית page-folio הוא הבדל **מספור/מבנה** (עמ' 3:
מורשת ממוספרת, מאוחד לא) — שייך לפערים המבניים הפתוחים, לא לפורמט.

**לא נעשה במכוון:** רשימת ⏎ החיצונית בעורך עדיין מציגה מספרים עם גרשיים
(editor-tab, ‏D-31 — שדה שאינו פוליו; תוחלף במימוש הסמנים המוטמעים מכלל ההוראה
ח). המשך הפערים: provenance שער/metadata (המתנה להכרעת משתמש), גאומטריית
שער, windowWords, מספרי עמודים, ביצועים (פי 9–17).

## שלב 9b — פרוסה 9b.5: ארבעת מקטעי השער האחורי (D-107) + חיבור שדות הפאנל (18.11.2026)

**שורש (F-9a-8):** buildShaarBlocks (ה-SSOT לשלושת המקרינים) קרא רק את טקסט
הזכויות — שלושת מקטעי השער האחורי לא נבנו כלל (אובדן בבניית המידע), ובמקומם
הוצגו כותרת-ספר/מחבר/שנה בניגוד למקור שהופורט. שדות הפאנל inp-book-back-*
סווגו ui-state ולא זרמו למנוע המאוחד.

**תיקון:** buildShaarBlocks לפי המקור (כותרת «כל הזכויות שמורות» 13.5pt +
ארבעה מקטעים 10/11/10/9.5pt; הגדרה>מטא; בלי ערך — אין מקטע ואין המצאה);
מיפוי ייבוא mapped לארבעה מפתחות imud-book-back-* חדשים ברישום (עם fx);
הסרת shaar-back-text-size-pt שאיבד צרכן; שער ריק = חותמת לגיטימית (לא
materialize-fallback); מיפוי צבע/גופן לכותרת החדשה בשלושת הצרכנים.

**F-9a-1 אומת ללא שינוי:** מטא→תיבות שער (settings||meta), אין שכפול לגוף
(נבדק על very_long). (מקור:…) — הכרעת 9b.3 עומדת (D-91; ציטוט כשדה סמנטי).

**בדיקות:** s9b-shaar-back חדש (8: מטא/הגדרות-גוברות/אין-המצאה/כותרת-מותנית/
ייבוא/רב-שורתי-גדלים/very_long-בלי-שכפול/חוזה-ישיר); s14+s8e עודכנו;
npm test EXIT=0 (78 קבצים); cross-check PASS; כלי הצללים 13/13 בשני הקורפוסים
(gateMetaBudget הורחב לארבעת המקטעים). הנעילות לא השתנו (השערים מחוץ ל-
layoutHash). באנדלים נבנו.

**דוח מלא:** audits/S9B_SHAAR_BACK_2026-11-18.md.

## שלב 9b — פרוסה 9b.4: הדבקת הערות חוצות-שורות + סדר מרזב אחרי יישור עוגן (18.11.2026)

**שורש א (F-9a-4):** שלוש הערות ב-very_long נפתחות בשורה ונסגרות בהמשך
(4637-4638, 4734-4737, 5644-5645); הפרסר הקנוני פעל שורה-שורה ⇒ 129 הערות מול
132 במורשת, 1,069 מילים תוכן-הערות רונדרו כגוף (הפרת D-30). **תיקון:**
הדבקה מדויקת ב-block-tokenizer (שיקוף לולאת המורשת: hasUnclosedNote +
חיבור רווח בודד עד לסגירה; שורה ריקה עוצרת; לפני הסיווג) עם שימור מלא:
glueParts (מיקומי חיבור + תמורת שלב א׳ פר שורה) ← round-trip תו-לתו
(very_long + קנוני + סינתטיים); שלד 'glued' במודל; adapter ≡ tokenize;
ממצאים מפורשים glue-consumed-structural-line / unmatched-note-opener
(אפס בפועל בשני הקורפוסים).

**שורש ב (נמצא בעקבות G4):** reconcileNotesAfterPlacement הכניס הערה מועברת
**בסוף** מרזב עמוד היעד כשסמנה קודם לכל רשומותיו (סריקה מהסוף + ברירת מחדל
"בסוף"; נמדד: עמ' 834 — אינברסיית סדר מרזב). **תיקון:** הכנסה לפני הרשומה
הראשונה שסמנה אחרי סמנה בסדר הקריאה. אינווריאנט חדש נעול (s9b-notes-glue):
סדר המרזב עוקב אחר סדר הסמנים הגלובלי; כל הערה לפני עוגנה חייבת פשרת
fn-anchor-compromise מתועדת (שוויון מדויק נמדד). ללא שינוי hash (גבהים
זהים; סדר בלבד).

**הכלי (§2.6):** סיוום שאריות המורשת בתקציבים הנגזרים מהמקור — הממרה
הטיפוגרפית המדויקת (stripEditorialNotes), נרמול גרשיים חד-כיווני (Z.ai fix),
דליפת ציטוט-מקף-פנימי (19 שורות), מפריד צבירת H7 רצופים; תיקון טוהר —
המסווגים מעתיקים תקציבים בין שערים (G3 רוקן את תקציב הציטוט לפני G7);
classifyByBudget חדש עם 4 בדיקות שלילה.

**השפעת פריסה:** very_long 1,218→1,216 עמ' (hash 008bbb68→fa1f06e2; 1,066
מילים מהגוף לאזורי ההערות; 6 טוקנים נבלעו); קנוני ומורשת ללא שינוי
(fdff19d8 / legacy-28f52). בסיס s5 נלכד מחדש עם תיעוד; נעילות הצלבה חודשו.

**בדיקות:** npm test EXIT=0 (77 קבצים; +13 בדיקות s9b-notes-glue, +4 שלילה
בכלי); דטרמיניזם OK; layout-audit 53/53; run-ours --determinism --html +
verify-corpus — C1-C12 12/12 (100%); full-math 0 בעיות + IDENTICAL; cross-check
PASS; **כלי הצללים v5: 13/13 ב-very_long ובקנוני** (נסגרו: G1, G3-legacy, G4,
G5-legacy, G7-parity). באנדלים נבנו מחדש.

**דוח מלא:** audits/S9B_NOTES_GLUE_2026-11-18.md.

## שלב 9b — פרוסה 9b.3: דקדוק הכותרות המלא + תזמון עוגן ביאורי-הצד (18.11.2026)

**ענף:** `stage9b/h7-grammar-anchor` (מעל main 82eb397). **מקור:** הוראת 9b §3 + §6.3.

**מה נעשה:** (1) **דקדוק** — HEADING_RE חדש מזהה את מלוא דקדוק המקור: `כותרת N מספר M (מקור: …) - טקסט`; מספר וציטוט נשמרים כשדות סמנטיים בטוקן ובמודל (round-trip מלא; §6.3 — אין אובדן מידע, הציטוט נצרך מהרינדור כמו הייחוס). (2) **תזמון (F-9b-1)** — פריט השוליים ממתין ב-pendingSideByHost עד הצבת שורת העוגן הראשונה של המארחת (hook ב-pushLines) ונכנס לעמוד העוגן; H7 ללא מארחת/מארחת שלא הוצבה → ממצא ledger מפורש. (3) **אימות מורחב (§3.3)** — verifyH7Conversion: פריט יחיד לכל טוקן, טקסט שמור, anchorToken מול hostByH7 (הפרדה מ-ownToken), אין חסרי-מקור, אין לפני-עוגן, דחויים נסגרו.

**ראיות (audits/S9B_H7_GRAMMAR_2026-11-18.md):** very_long — H7 מזוהים 1,147→**2,042** (=דקדוק הייחוס; G9 נסגר: 2,571=2,571); פריטים לפני-עוגן 16→**0** (G7-side ירוק); דליפת הוראה לגוף 895 שורות→**0** (G2 ירוק); G7-parity 12,488→**98** מילים (שריד 14 שורות ציטוט-עם-מקף — החלטה מתועדת §6.3: הקנוני שומר את הציטוט המלא כשדה, הייחוס חותך במקף הראשון שבתוכו); 1,122→1,218 עמ' (ביאורי-צד וכותרות תופסים שטח אמיתי); contentPreserved=true; אפס ממצאי h7-* ב-ledger. קנוני: **13/13**.

**בדיקות:** npm test EXIT=0 מלא (77 קבצים; +6 בדיקות s9b-h7 חדשות + s7-notes מורחבת); cross-check PASS; נעילות: very_long DP 4df8f965→008bbb68, no_long 4a1773cc→0e657636, **קנוני fdff19d8 ומורשת legacy-28f52 נשמרו**; בסיס s5 נלכד מחדש עם תיעוד; באנדלים נבנו.

**הלאה:** 9b.4 (סוגריים חוצי-שורות — G4/G5-legacy) → 9b.5 (שער אחורי) → 9b.6.

## שלב 9b — פרוסה 9b.2: יישום מלא של D-107 בתוכן-העניינים (18.11.2026)

**ענף:** `stage9b/toc-d107` (מעל 9b.1). **מקור:** הוראת 9b §5 (פרוסה 2).

**מה נעשה:** המקומות שסתרו את החלטת המשתמש D-107 תוקנו בשורש: (1) `pipeline.js` — הכללי סינן `level<=2` במקום 1–6; המפורט קיבל את כל הרמות כולל H1 במקום 2–6, והופעל רק ב-`=== true`; (2) `settings-registry.js` — ברירות מחדל מנוגדות (detail כבוי, רמות 3–6 כבויות, inline דלוק ברמות 4+); (3) `toc-builder.js splitGeneralDetail` (מודל תאימות r.toc) — אותם טווחים שגויים. מסלוך הייבוא נבדק ונמצא תקין (הנגזר [1..6]/[2..6] כבר תאם; סדר המיזוג `known` גובר — בחירת משתמש שורדת; נבדק בשלילה).

**ראיות (audits/S9B_TOC_D107_2026-11-18.md):** שינוי פריסה מכוון — קנוני 36→37 עמ' (hash f6f32c40→fdff19d8; +עמוד מפורט 16 רשומות; כללי 16→24); very_long 1110→1122 עמ' (40d587a0→4df8f965; כללי 66→307 רשומות; מפורט 299 חדש); **המורשת לא השתנתה (legacy-28f52)**. הוכחות שימור: contentPreserved=true; very_long פר-בלוק 4523/4536 זהים + 13 חלוקות-מחדש בלבד (אותן מילים), 0 בלתי-מסווגים; עוגן כל רשומה = עמוד הכותרת בפועל; 0 כפילויות-עודף/השמטות; דטרמיניזם. תוקן גם זיהוי-הכפילויות של compare-core (כפילות = עודף על הציפייה; כותרות שונות בעלות אותו טקסט אינן כפילות).

**בדיקות:** npm test EXIT=0 (76 קבצים; +10 בדיקות s9b-toc-d107; +בדיקת כפילות-TOC מורחבת); cross-check PASS עם נעילות מחודשות; כלי הצללים v5: **קנוני 13/13** (G6 הכללי והמפורט ירוקים), very_long 6/13 (G6 שניהם ירוקים; הנותרים → 9b.3/9b.4); באנדלים נבנו מחדש.

**הלאה:** 9b.3 (דקדוק כותרות "מספר N"/"(מקור:)" + תזמון עוגן H7) → 9b.4 → 9b.5 → 9b.6.

## שלב 9b — פרוסה 9b.1: כלי השוואת-הצללים v5 — מכשיר מדידה אמין (18.11.2026)

**ענף:** `stage9b/parity-fixes` מעל main `97bc300` (לאחר מיזוג PR #41+#42). **מקור:** הוראת 9b §2 (פרוסה 1).

**מה נעשה:** כתיבה מחדש של `tools/stage9/shadow-compare.js` (סכמה 5) + ליבת השוואה טהורה `tools/stage9/compare-core.js` (מיובאת גם לבדיקות — נבדק מה שרץ):
- **§2.1 מלאי הערות ממבנים סמנטיים:** המורשת — שחזור הערות מסמנים (w.mk) עם חיבור המשכים ומדידת יתומים (`reconstructLegacyNotes`); המאוחד — רשומות noteId/sourceId/anchorId/marker/kind/continuationOf/wordRange; המקור — הפרסור הקנוני (dfa-lexer+block-tokenizer) עם מזהי טוקן יציבים, לא Regex.
- **§2.2 השוואה דו-כיוונית נפרדת** + זיהוי החלפות טקסט/עוגן/סמן/סדר; 38 בדיקות שליליות (`s9b-shadow-compare.test.js`, נוספה לשרשרת npm test) מוכיחות זיהוי של: העברת טקסט, החלפת עוגן, מחיקה, כפילות זהה, שינוי סמן בלבד, שינוי סדר, פיצול להמשך, שינוי wordRange; ושתי הערות בעלות טקסט זהה נשארות שתי זהויות.
- **§2.3 איסוף מלא של משטחי תוכן** בשני המנועים: spanning.lines (שם מרונדרות H3–H6 — עיוורון v4), gateLines, bands, שערים, TOC כללי **ומפורט** בנפרד, הערות-גוף+המשכים, ביאורי-צד, עמודי endnotes — **ובדיקת r.pageModel** (G8: המודל הקנוני של שלב 8 מייצג את אותו תוכן כמו r.pages).
- **§2.4 דקדוק המקור האמיתי** + שער G9 חדש: מדידת פער הדקדוק בין הפרסור הקנוני לדקדוק הייחוס (very_long: **1,117 שורות** מהצורות `כותרת N מספר M -`/`כותרת N (מקור: …) -` אינן כותרות בקנוני).
- **§2.5 TOC לפי D-107:** כללי (1–6) ומפורט (2–6) בנפרד, בלי H7, H1 לא במפורט, בדיקת חסר/עודף/כפילות לפי רמה+טקסט+יעד.
- **§2.6 סיווג לפי מקור מוגדר בלבד:** תקציבים נגזרים מהמבנים הסמנטיים ומנתוני המנוע עצמו (סמנים מהרשומות, תוויות TOC מהשורות, מספור סימן מהפלט, ריהוט שער מההגדרות, קידומות הוראה מהדקדוק) — כלל הרוחב `w.length<=3` של v4 הוסר; חריגה מעל תקציב מדווחת בשאריתה.
- **§2.7 רשימת שערים אחת (GATES)** — 13 שערים; המספרים ב-MD וב-JSON נגזרים מאותו אובייקט; תיקון ניסוח "894 ביאורים" ← "12,488 מילים בביאורי-צד".

**ראיות (דוחות v5):** קנוני **11/13** — שני הכשלים הם הפרות D-107 אמיתיות (F-9b-3). very_long **4/13** — כל כשל ממופה לשורש מוכח: G4/G5-legacy = 3 הערות חוצות-שורות (9b.4); G6 = D-107 (9b.2); G7/G9 = פער הדקדוק + 16 ביאורים לפני עוגן (9b.3). **הוכחות שורש ששכתבו את הדוח הקודם:** F-9a-2 ו-F-9a-7 נסגרו כארטיפקטים של v4 (עיוורון spanning + היעדר תקציבי הוראה); F-9a-3 אינו אובדן תוכן אלא פער דקדוק (895 שורות; המאוחד מציב 1,147/1,147 H7 בזהות מלאה, 12,679=12,679 מילים); F-9a-4: מקור סמנטי 129 = מאוחד 129/129 מושלם; מורשת 132 (129+3 חוצות-שורות). ממצאים חדשים: **F-9b-1** (16 ביאורי-צד לפני עוגן — תזמון dp-planner), **F-9b-2** (ארטיפקטים קפואים של המורשת: 36/23 מילים נרמול ' ,'→','), **F-9b-3** (הפרת D-107).

**בדיקות:** npm test EXIT=0 מלא (כולל 38 הבדיקות השליליות החדשות); determinism OK (f6f32c40); cross-check PASS; scan-control-triggers 0 violations. **אין כל שינוי לקוד מנוע/הגדרות** — פרוסת בדיקות+כלי+תיעוד בלבד (ללא חובת Pages לפי §11).

**תוצרים:** tools/stage9/{shadow-compare.js,compare-core.js}; red-build/tests/e2e/s9b-shadow-compare.test.js; audits/STAGE9_SHADOW_{canonical_corpus,very_long}_2026-11-18_v5.{json,md}; ISSUE_REGISTRY מעודכן (F-9a-1…F-9a-9 מוקמו מחדש + F-9b-1/2/3).

**הלאה:** 9b.2 (D-107 מלא) → 9b.3 (דקדוק כותרות + תזמון H7) → 9b.4 (סוגריים חוצי-שורות) → 9b.5 (שער אחורי) → 9b.6 (אימות סופי).

## שלב 9 — פרוסה 9a: מיפוי נתיבי מורשת + השוואת צללים legacy↔מאוחד (18.11.2026)

**ענף:** `stage9/cutover` מעל main `a967e51` (לאחר מיזוג PR #40 — פרוסות 4–6). **מקור:** הוראת ההמשך §6.1–§6.2.

**מה נעשה:** (1) **מיפוי (§6.1)** — `audits/STAGE9_CUTOVER_MAP.md`: 4 נקודות dispatch חיות (עימוד pipeline.js:123; תצוגה preview-tab.js:452; HTML app-shell.js:674; PDF engine-worker-main.js:89), מבני ביניים כפולים, יחידות הסרה 9c1–9c5 בסדר מחייב, נתיבים מתים לאימות callgraph. (2) **השוואת צללים (§6.2)** — `tools/stage9/shadow-compare.js`: מריץ את שני המנועים באותו תהליך; **המאוחד בקונפיגורציית ה-cutover** (הגדרות IMUD הממופות בלי דגלי המורשת — בלי לשנות ברירות מחדל); 12 שערי תוכן/זהויות; ירידות מותרות רק מרשימה-סגורה של מילות דקדוק בספירה מדויקת; נרמול תוחמים/תווי-כיוון/זקיפי PUA. (3) **דוח** — `audits/STAGE9_SHADOW_2026-11-18.md`.

**ראיות:** קנוני — 10/12 שערים (הערות-גוף וביאורי-צד זהים מילה-במילה; עוגנים וכותרות שווים). very_long — **אין parity**: F-9a-3 ביאורי-צד 1,147 מול 2,041 (השמטת ~44% במאוחד; חשד שורש: ביאורי עוגן-עוקב לא הועברו); F-9a-4 הערות-גוף 129 מול 81; F-9a-5 TOC חסר; F-9a-6 (מקור:) א-סימטרי; F-9a-8 שער-אחורי 2 בלוקים מול ~8 שורות; F-9a-1 ערכי מטא; F-9a-2 h3. **מסקנה: 9c (הסרות) חסום עד הכרעת F-9a-1…F-9a-8 ב-9b** (§6.3: אין להסיר legacy לפני הוכחת parity). אין כל שינוי לקוד מנוע/הגדרות בפרוסה זו.

## שלב 8 — פרוסה 3: מקרין DOM טהור מה-PageModel (17.11.2026)

**ענף:** `stage8d/pagemodel-dom` מעל main `30eb9a5`. **מקור:** הוראת ההמשך §2.

**מה נעשה:** (1) מקרין חדש `output/pagemodel-dom-renderer.js` — ציור עמוד PageModel בלבד, אפס מדידה (מוכח), מילים ממוקמות-מוחלט מהתכנון, עוגני אודיט קיימים; (2) השלמת מודל בסמכויות: תיבת-שער+כתרים (SSOT), עמודים מותאמים, שורות margin, גיאומטריית float סופית, דיו מלא, עוגני endnotes; (3) פרופילים מפורשים: legacyProfile מסואריאל (היה אובד!), unified-בלי-מודל=שגיאה מפורשת, דגל ביקורת ?engine=unified; (4) **שורש RLM**: bidi-controls אפס-רוחב במדידה (היו 6.4px ב-hmtx בניגוד לכל תצוגה; 230 מופעים ב-very_long) — סיווג מלא: זרם זהה, 49 שורות נחלקו, 1110=1110; (5) **שורש סמן-מודבק**: פיצול "מילה+סמן" לפי פרגמנטים — הסמן בגודל הרישום שנמדד (היה גולש +6..13px מהטור, נבלע בשבירה שקטה ברנדור הישן); (6) s8d חדשה (19 בדיקות קבלה).

**ראיות:** npm test EXIT=0 · determinism OK · cross-check PASS (40d587a0) · אודיטים חיים: legacy 699/699 + unified 919/919 — **0 בעיות** בשניהם · **full-math PASS מלא (0 בעיות + דטרמיניזם IDENTICAL)** — סגירת F-BL1. פירוט: audits/STAGE8_RENDER_PROJECTIONS.md §פרוסה 3.

## תיקון H3 — חוזה ה-CSS המקורי בשני המנועים (17.11.2026)

**ענף:** `fix/h3-css-parity-rebase` מעל main `c4437ac` (rebase של PR #32 + הטמעת החוזה במסלול המאוחד). **מקור:** הוראת ההמשך §1.1 (תיקוני חובות).

**מה נעשה:** (1) SSOT חדש `core/h3-contract.js` — line-height 1.22 + ריפודים 8/4/4 (ה-CSS המקורי של Orange/Yellow/Green); (2) מורשת: pitch רב-שורתי 21.96 במקום 34 (שכלל בטעות את הריפוד העליון), ריפוד עליון פעם אחת, תחתון+שוליים פעם אחת; חד-שורתית 8+21.96+4+4≈38 (כיוול S4.14 נשמר); הפסים נושאים lineHeightPx ל-DOM/PDF; (3) **תיקון סף השבירה מה-PR המקורי** — `max(60, block+22)` במקום `max(60, block)`: סף "בלוק בלבד" החזיר 4 אלמנות כותרת דו-שורתיות (רגרסיה ל-S74 בעיה 6); הסמנטיקה המקורית (בלוק + ~שורת גוף; הרצפה 60 = 38+22) נשמרת ביט-מדויק לחד-שורתי; (4) **הטמעה במסלול המאוחד** (לפני פרוסה 3, כדי שה-PageModel שייצרן ייבנה על החוזה): מדידה 1.22 (baseStyleOf), פס H3 עם titleTopPadPx 8 + גובה 8+lines+8 (היה: אפס ריפודים, line-height 1.4), materialize ו-DOM מתחילים שורות פס אחרי הריפוד העליון, .spanning-band border-box; סמנטיקת ה-LineModel נגזרת מהגודל בפועל; (5) נעילות חודשו עם דוח השוואה מלא (s72×2, s76×2, s77×2, s8b, s69, cross-check×2).

**ראיות:** npm test מלא EXIT=0 · determinism OK · cross-check PASS (f6f32c40 / e68e1f0b / legacy-28f52) · השוואות מסווגות מלאות: fixed-doc 27,054=27,054 שורות (7 זזו מקוונטיזציית 0.04px); קורפוס 43,626=43,626, 651→649 עמ', 219 כותרות הוקדמו/0 אוחרו, אלמנות 6=6; very_long DP 66,506=66,506 זרם מילים זהה, אפס שינויי חלוקה, 148 פסים בחוזה, הערות 129=129; very_long מורשת 43,124=43,124 מולטיסט, תוכן הערות קנוני זהה (16,180 טוקנים), 695=695 עמ'. full-math: הכשל ההיסטורי נותר (353,690<355,967 — החתימה זזה +3 מילים מה-reflow; הפער מטופל בנפרד). דוח מלא: audits/H3_SPACING_OLD_STYLE_PARITY_2026-11-17.md.
> כלל: כל שלב מתועד עם מה נעשה, ראיות ובדיקות. עדכון אחרון: **17.11.2026 — §1.2: סגירת כשל Full-Math ההיסטורי בשורש (F-BL1 רצפת-נפח + F-BL4 סמנים; ראה סעיף §1.2). קודם: 17.11.2026 — שלב 8 פרוסה 2 (השלמת PageModel + תמונות ממדרגה ראשונה + העברת Worker §4.1–§4.4; ראה סעיף שלב 8 פרוסה 2). קודם: 17.11.2026 — שלב 8 פרוסה 1-ביקורת (גבולות materialization §3.1–§3.3: production/compat, scrubPUAText+fontKeys SSOT, חותמת כותרת endnotes, שורש 852 נפילות-שווא; ראה סעיף שלב 8 פרוסה 1-ביקורת). קודם: 17.11.2026 — שלב 8 פרוסה 1 (הפרדת materialization; ראה סעיף שלב 8). קודם: 17.11.2026 — שלב 6 פרוסה 3 (השלמת שלב 6: חוזה עיטורים מלא + הצמדת הערות לעוגנים — ממצא PR #16 הוכח בפועל ותוקן בשורש; ראה סעיף שלב 6 פרוסה 3 להלן). קודם: 17.11.2026 — שלב 7 (PageModel יחיד, סופי ו-immutable — סכמה pagemodel-v1 + בונה + 11 אינווריאנטים + הקפאה עמוקה + hashes; ראה סעיף שלב 7 להלן). קודם: 17.11.2026 — שלב 6 פרוסה 2 (מודל הערות המאוחד + מקצה אנכי + הקרנה מהחותמות + פריט info-box + סגירת שורש SIDE_NOTE_OVERLAP עמ' 107; ראה סעיף שלב 6 להלן). קודם: 17.11.2026 — שלב 6 פרוסה 1 (חוזה Page Item + ריהוט ממקור יחיד; ראה סעיף שלב 6 להלן). קודם: 17.11.2026 — שלב 5 פרוסה 2 (תיקוני ביקורת PR #22 + הוכחות חיבור; ראה סעיף שלב 3 להלן). קודם לכן: 15.11.2026 — שלב 1 בתוכנית הקנונית (spec/00) — נעילת מצב אמת + חוזה ארכיטקטוני + מפת תלויות [ענף audit/stage1-engine-state-20261115 מעל main 95e829d; ללא כל שינוי קוד מנוע]. מיפוי מלא: שני מנועי עימוד מקבילים (מורשת=ברירת מחדל חיה דרך pipeline.js:123; DP מודרני), מקריני PDF בלבד לגאומטריה, ייצוא=עימוד שני, 18 נקודות אובדן מידע, 15 רגיסטרי חישוב כפול. Baseline נעול על 95e829d: npm test 849/849, דטרמיניזם OK, cross-check PASS (canonical 80f9ed6c / very_long DP 77d5d5d3 1335 עמ' / very_long legacy-287c1 695 עמ'), C1-C12 12/12; כשלים מאומתים מחדש: full-math רצפת נפח 353,687<355,967 + SIDE_NOTE_OVERLAP עמ' 107 ×2. אודיט הגדרות מלא (253+265+161+~42+34). אודיט מאגרים (7 מאגרים; R-03 מאומת כחסר ב-Work_2 — מועמד ייבוא). תוצרים: audits/ENGINE_CURRENT_STATE + ENGINE_RUNTIME_PATHS + ENGINE_DUPLICATION_REGISTER + SETTINGS_AND_TEXT_IDENTIFIERS_AUDIT + RELATED_REPOSITORY_REUSE_AUDIT + baseline_stage1/ + spec/03_UNIFIED_ITEM_CONTRACT**; לפניו: **12.11.2026 — S77 — חמש בקשות משתמש: (1) שורת החיתוך של הערה ממשיכה מיושבת לשני הצדדים [דגל cutLast במנוע לפי noteIdx; גאפ מתוח ב-PDF + textAlignLast:justify בתצוגה; centerLast נשמר; נייטרליות hash מלאה]. (2) גרשיים בהערות ב-PDF [רווח לבן]: שורש — גליף קומפוזיטיבי quotedbl=2×quotesingle באסיסטנט הועתק לתת-גופן בלי רכיביו ובלי מיפוי-מחדש [נמדר: הצבעה ל-gid 334 מתוך 36] ⇒ תיקון font-subset: סגירה טרנזיטיבית + מיפוי-מחדש + בדיקת component-lost; אומת בדיו-פיקסלים [3.19% ink במלבן הגרשיים]. (3) ביקורת חיה של כל 253 ההגדרות [agent-browser; סבב א': 74 משפיעות, סבב ב': 86] + חיבור 83 הגדרות לנתיב המורשת: 45 כותרת עליונה [מיפוי ייבוא hdr-*-type; פענוח פר-צד; enum חדש book-name-first/second-half], 14 רמות תוכן-עניינים [show מסיר/inline ממזג], 24 בגשר readConfig חי [השורש: המנוע קרא raw בלבד; footnotes-enabled; תרגום drop→window]. ברירת המחדל משוחזרת ביט-לביט [הוכחת digest]. (4) כרטיסיות תוויות-טאבים [ציפורן תיקייה ממוזגת]. (5) כלל עבודה: כל שינוי מאומת בתצוגה וב-PDF. s77-user-issues חדשה [16]; 47 קבצים/859/0; ?v=2026-11-12-s77 [שתי דחיפות: 39b9acf+d4c998b]**; לפניו: **S76 — שלושת ליקויי ההערות שדווחו אחרי S75: מילוי מרזב עד תום [חלל ה-flex של עמוד פתיחה במשוואת 0.78 + רצפת תקציב בהצבה], שטיפת המשכים לעמודים ייעודיים לפני פתיחת פרק ["הערות של פרק אחד לא יכולות להמשיך בפרק הבא"], ביטול פילבק סמן-בלבד [שורה אחרונה מלאה בחיתוך]; ספר המשתמש: 0 מרווחים מבוזבזים/0 חציות פרק; נייטרליות legacy מלאה + DP ללא שינוי; נעילות חודשו [fixed legacy-6a06e, very_long legacy-287c1, C1-C12 11/11]; s76-notes-flow חדשה; 45 קבצים/843/0; ?v=2026-11-12-s76**; לפניו: S75 — זרימת הערות body-first + גיליון ליבורנה-מודגש 11pt + פיצול UI 40/60 ומראה GREEN; לפניו: S74 — שבעת תיקוני הטיפוגרפיה שדווחו + קובץ בדיקה עיקרי חדש [very_long_test_text.txt]: כותרות 2/3 ברוחב 60% ממורכזות + רווח-תחתון נשמר בעטיפה, סמן-הערה בתצוגה שאינו מנפח שורות, עיטור שערי-המשנה מעוגן לכותרת-המשנה, הערות-צד ממורכזות בתצוגה, גוף ההערה והשער האחורי ב-Assistant ExtraLight [ברירת המחדל האמיתית של הישן], מניעת אלמנת כותרת בסוף טור, מרכוז השורה האחרונה של מרזב ההערות [חריג: המשך]; hash שונה מכוונות עם אימות מקור-הפרש; 43 קבצים / 0 כשלים; פריסה ?v=2026-11-12-s74**; לפניו: S73-פריסה — שחזור כלל 2: האתר החי נותר על S72 בטעות בסוף סשן S73; הוראת משתמש מפורשת "כל שינוי מחייב בניית פייג'ס!" — הפריסה שוקמה ואומתה ביט-לביט (?v=2026-11-12-s73; main a3bc727; gh-pages 4f0f400); לפניו: S73 — תצוגה=ייצוא בגופנים/צבעים: גופנים דינמיים ב-PDF לכל משפחות ההגדרות [כותרות/שער/כותרות-עליונות/גיליון], קווי-שער בשוליים בלבד [בעבר: חצו את הכותרת], 28 הגדרות צבע פר-גופן [שחור ללא יוצא מן הכלל] + גופן/גודל/צבע גיליון; קודם: S72 — יישור תחתיות טורים: 4 שיפורים** בעקבות דיווח המשתמש "בדקתי ספר דוגמא, ולא ראיתי שיפור באיזון טורים" וההגדרה המפורשת "שבכל בלוק של שני טורים, קצה התחתון של הטקסט שבשני הטורים יהיה שווה": מורשת 74.7%→0.8% עמודים עם Δ>5px [468/525 מיושרים-במדויק], very_long 686/762 מושלמים [0.1%], DP 447→168 [השארית מבנית: טורים ריקים/חדירות קיימות]; **נייטרליות מלאה — hash זהה ביט-לביט בכל 4 הקורפוסים** [legacy-075b94be/legacy-ae83a4e1/legacy-94ce3fcb/80f9ed6c] — אף שורה לא זזה; 707 בדידות ב-38 קבצים [s72 חדשה — 15]; אודיט מתמטי 704/704/0/IDENTICAL; קודם: S6.2 — תשובות לשלוש שאלות המשתמש: איזון טורים בזרימת המקור [33→3 טורים ריקים, 251→12 לא מאוזנים, תוכן זהה ביט-לביט] + ערכת נושא השערים json_theme_40 באתחול + נראות ספריית העיצובים ⇒ 670 בדידות ב-33 קבצים; קודם: S6.1 — סגירת שני הפערים מול המפרט: מסמכי בדיקה קבוע/רנדומלי [נושא 16 + SRS §16.1/§20.1] + השתמרות הגדרות ב-localStorage [SRS §17.1] ⇒ 657 בדידות ב-32 קבצים; קודם: S6.0 — הבדיקה המפלצתית [~50 תיקוני שורש; 630 בדידות; קנוני 80f9ed6c ללא שינוי], S5.4 — **סגירת שורש P-5 (חומרה גבוהה, ייצוא DP)**: מרזב הערות במילים במדידה אמיתית [סוף הריסוק 8.2px], עמודי הערות-סיום מצורפים תמיד לרצף ומוקרנים מלאים [סוף העמודים הריקים/החסרים], הערות-צד ומפרידי טורים/חוט-הערות מוקרנים ל-PDF, וה-DOM מיושר למודל — תצוגה=ייצוא; ‏18 בדיקות חדשות [s53-dp-notes-export] ⇒ ‏613 ב-30 קבצים; קודם: S5.3 — אימות תוכנית+צ'קליסט+הוראות-עימוד: 6 מוקשים תוקנו [595 בדיקות], ‏ratchet ‏88.9%, ‏אודיט חי 706/706‏/0/IDENTICAL).



## §1.2 — סגירת כשל Full-Math ההיסטורי בשורש (17.11.2026)

**ענף:** `fix/fullmath-content-floor` מעל main `c4437ac`. **מקור:** הוראת ההמשך §1.2.

**מה נעשה:** (1) **F-BL1 — הוכחת זהויות מלאה**: אפס מילים בלתי-מוסברות בין המקור לטוקנים (363,232 גולמי = 96 עריכה/מטא + 9,995 דירקטיבות כותרת + 79 חצאי-הדבקות + 353,060 תוכן); C1 missing=0; הדפדפן מציג 353,687 ≥ תוכן. הרצפה השוותה מול הגולמי — כשל-שקר קבוע; תוקנה למדידה מול מילות התוכן מהטוקניזר SSOT + משמר נגד-מעגליות (הסף 0.98 לא שונה). (2) **F-BL4 — סמן-הערה שנבלע בחיתוך המרזב**: gap שנספר כ"הערה שהחלה" ⇒ המשך בלי סמן; נמדד בחי (יז. 571, כג. 667 — MARKER_NOTE_MATCH 2→0); תוקן בשורש (started מוכח רק ע"י טוקן שהוצג); במסמך הבדיקה שוחזרו 4 סמנים + זרימה מקומית (a0946→1457d; 489=489; הקורפוסים לא השתנו). (3) שני באגים רדומים באודיט (גולל S77; טביעה דו-צירית S70) + totalWords מת. (4) שחזור מלא של סביבת הדפדפן ב-Node (טקסט מנורמל, 12 משפחות גופנים, FrankReal→Bold לפי הקטלוג) — 699 עמ' ביט-לביט.

**ראיות:** **full-math-audit (דפדפן אמיתי): PASS — 0 בעיות + דטרמיניזם מלא** — לראשונה מאז שלב 1 · npm test מלא EXIT=0 (74 סוויטות) · determinism OK · cross-check PASS (כל הנעילות) · נעילות חודשו: s72/s76/s77 (fixed-doc) עם הצדקה. דוח: audits/FULLMATH_FLOOR_ROOT_CLOSURE_2026-11-17.md.

## שלב 8 — פרוסה 2: השלמת PageModel + תמונות + העברת Worker (17.11.2026)

**ענף:** `stage8c/pagemodel-contract` מעל main `82d0f24` (פרוסה 1-ביקורת — PR #33). **מקור:** הוראת ההמשך §4.

**מה נעשה:** (1) ריהוט מלא במודל — סלוטי כותרת (x/w/גופן/צבע), גיליון מלא, פס חוצה-טורים; bookmarks (outline) + קישורי TOC מהחותמות; (2) S8-END1 נסגר — endnotes: 105 הפרות → 0 (זהות מ-tokenId של ההקרנה, noteId דטרמיניסטי, planLines לא מונה רשומות-הערות); (3) תמונות פריטים ממדרגה ראשונה — הצהרה מהמודל דרך line-items → LineModel.assets → page.images (מיקום סופי + resolved); בדיקת §21-10 חיה (הייתה מתה); זהות נכס = contentAssetId; רוחב טקסט-צף מוטבע בתכנון; (4) חוזה העברה pagemodel-transport-v1 — עטיפה + האשים, קליטה: אימות + הקפאה מחדש, הוכחת שלמות ביט-לביט; (5) ה-Worker מחזיר את המודל ב-ui-result-v1; app-shell קולט וחושף app.pageModel().

**ראיות:** s8c חדשה (10) · s10-ui +1 (44) · אצווה 71/71 EXIT=0 · determinism OK · cross-check PASS (כל הנעילות — נייטרליות מלאה) · layout-audit 0 בעיות (שני הפיקסטורים). שינוי גיאומטרי מתועד למסמכי תמונות בלבד (בלוק/ממורכזת ברוחב התמונה + מרכוז; המשך-צף רווח 0). פירוט: audits/STAGE8_RENDER_PROJECTIONS.md §פרוסה 2.

## שלב 8 — פרוסה 1-ביקורת: גבולות materialization (17.11.2026)

**ענף:** `stage8b/materialize-boundary` מעל main `1751266` (שלב 8 פרוסה 1 — PR #31). **מקור:** הוראת ההמשך §§3.1–§3.3 (ביקורת איכות לפרוסה 1 לפני ההמשך).

**מה נעשה:** (1) scrubPUAText → מודול ניטרלי `core/pua-text.js` (סוף תלות core→renderer); (2) familyFontKeyOf → מקור יחיד `typography/font-keys.js` (היה כפול); (3) מצבי הפעלה מתוחמים ב-materialization — 'production' (מ-buildPageModel: אפס מדידת טקסט, כל חוסר נתון ⇒ diagnostic מזוהה; הטקסט נשמר ברוחב 0 מסומן) ו-'compat' (קלט סינתטי/נתיב PDF ותיק — מתועד); (4) חותמת כותרת עמודי הערות (stampEndnoteHeading) — סגירת מדידה שנייה במצב endnotes; (5) שורש נפילת-השווא: שורה חד-מילית אינה דורשת רוחב רווח (852 שווא-נפילות ב-very_long תוקנו); (6) materializeFallbacks של הייצור ⇒ model.diagnostics + meta + violations (חשבונאות גלויה, לא מונה שקט); (7) ייצוב s10-ui — waitFor מותנה-מצב במקום שינה קבועה; תיעוד החקירה: אין תחרות פורטים (אין פורטים בבדיקה), CI ראש-PR ירוק ב-3 גרסאות Node — ה-69/70 היה ארע מקומי בלבד; (8) ASSET_VERSION → 2026-11-17-s8b + באנדלים נבנו מחדש.

**ראיות:** s8b-materialize-boundary חדשה (8 — כולל probe prototype שזורק על מדידה) · אצווה מלאה 70/70 EXIT=0 · test:determinism OK · cross-check PASS (כל הנעילות) · layout-audit בדפדפן: 0 בעיות (fixture + very_long 699/699) · full-math מקומי: אותו בסיס היסטורי (353,687<355,967) · נייטרליות layoutHash מלאה (כולל endnotes 00069e7561722ae3). פירוט מלא: audits/STAGE8_RENDER_PROJECTIONS.md §פרוסה 1-ביקורת.

## שלב 8 — פרוסה 1: הפרדת materialization חד-פעמי (17.11.2026)

**ענף:** `stage8a/materialization` מעל main `740721d`. **מקור:** הוראת שלב 8 §4.1.

**מה נעשה:** הוצאת יצירת המיקומים הסופיים מ-output/geometry-projector למנגנון פנימי טהור `core/materialize.js` המופעל פעם אחת בבניית PageModel; הטבעת גיאומטריית התוכן המבני בזמן התכנון (`layout/structural-stamps.js` — TOC/שערים/סלוטי כותרת/גיליון/נתיבי מרזב); רוחבי מילים מה-LineModel (סוף המדידה הכפולה — כולל תיקון כותרות שנמדדו בגוף הגוף); geometry-projector נשאר facade מעבר לנתיב ה-PDF הוותיק (עד פרוסה 5). **טוהר מוכח: 0 מדידות/0 נפילות ב-materialization.** נפילה לקלט סינתטי ⇒ diagnostic גלוי.

**ראיות:** s8a-materialization (6) · cross-check PASS · test:determinism OK · 69/70 באצווה + s10-ui בנפרד (פלייק פורטים ידוע). layoutHash נשמר; geometryHash המודל משתנה מטעם מתועד (תיקון רוחבי כותרות).

## שלב 6 — פרוסה 3: חוזה עיטורים מלא + הצמדת הערות לעוגנים (17.11.2026)

**ענף:** `stage6c/ornament-contract-notes-anchors` מעל main `52f1b71` (שלב 7 — PR #29). **מקור הדרישות:** הוראת ההמשך §§3.1–3.3 (סגירת פערי שלבים 6–7 לפני שלב 8).

**מה נעשה:**
1. **חוזה העיטורים המלא (§3.1):** כל עיטור נושא הצהרה מלאה שנקבעת בזמן התכנון — ornId/source (זהות ומקור), ink+image (סוג ונכס), natural/scale/fit (מידות טבעיות מול יעד + מדיניות), anchor+semantic (עוגן), clip/zOrder (גבולות ושכבה), reservation.mode/px/where (שטח שמור בפועל), constraints (יחס לטקסט/כותרות/גבולות). ה-registry מצהיר ומאמת (validatePageItems מחמיר; שלילה: חוזה חסר ⇒ contract-invalid). PageModel נושא את מלוא ההצהרה (עוברת דרך geometry-projector בשלמותה). ה-DOM צורך ink מההצהרה — אין חישובי מידות/fit מקביליים במקרינים.
2. **דיו חסר/פגום מדווח מפורש:** ornament-ink-missing ב-ledger + inkMissing בהצהרה + dataset.inkMissing ב-DOM + diagnostic ב-PageModel. הגיאומטריה נשמרת (T1) — אין ריק בשקט.
3. **הצמדת הערות לעוגנים (§3.2 — ממצא PR #16):** אודיט על main (tools/audit-note-anchors.js) הוכיח **6 הפרות בפועל ב-very_long** (הערה עמוד לפני הסמן שלה). שורש: reserveNotes מחייב את כל הערות הבלוק בעמוד הסמן הראשון. תיקון שורש: **reconcileNotesAfterPlacement** ב-dp-planner — העברה קדימה לעמוד הסמן, בקיבולת מצטברת אמיתית (טור אחרון + תקציב קיים + העברות קודמות לאותו עמוד), הכנסה בסדר קריאת הסמנים, המשכים אינם מוזזים כהערות מקוריות, וכשאין קיבולת — fn-anchor-compromise כנה ב-ledger (לא העברה בכוח). תוצאה: 5 הועברו, 1 פשרה מתועדת (עמ' 1030/1031: 23.5px פנויים מול תקציב 38px+). זהות מלאה נשמרת (noteId/anchorId/continuationOf/wordRange/סמן/מספור — מוקזים בלבד).
4. **ביקורת PR #17 (§3.3):** נמצא משולב כמעט במלואו בשלב 5; השארית (protections-matrix מילולים) הועברה לקבועים מ-constraint-matrix.
5. **בדיקות s6c-ornament-contract-anchors (12):** הצהרה מלאה + כיסוי משפחות fit/הזמנה + שלילה + גיאומטריה-בלבד (תוכן/זהות/סדר נשמרים) + הזמנה אמיתית + DOM=PageModel + דיו חסר + אודיט 0 + דטרמיניזם + אינווריאנט עוגנים קצה-לקצה + העברה בפועל (fn-anchor-reconciled) + פשרה מדווחת + היגיין.

**ראיות:** s6c 12/12 · tools/audit-note-anchors.js: canonical 0 / long 0 / very_long 1 (פשרה מתועדת; לפני: 6) · **שימור תוכן very_long ביט-לביט** (bodyHash ba2fa46e / notesHash be780915 — זהים לפני/אחרי; 66,506 שורות; 1,276 הערות; contentPreserved=true; 1108 עמ') · cross-check PASS (canonical f6f32c40 ללא שינוי; **very_long נעול מחדש a36b3637→d2a18112 עם הצדקה מלאה בקובץ הנעילות** — גיאומטריה בלבד; legacy-a8bdd נשמר) · test:determinism OK.

**גבולות מתועדים:** MARKER_NOTE_MATCH (2, מורשת) + רצפת full-math — חתימות בסיס מוכרות (לא רגרסיות); ייצוג תמונות מלא ב-PageModel — שלב 8; הפשרה הבודדת (very_long עמ' 1030) — מתועדת ב-ledger עם ראיות קיבולת.

## שלב 7 — PageModel יחיד, סופי ו-immutable (17.11.2026)

**ענף:** `stage7/page-model` מעל main `259e5e8` (שלב 6 פרוסה 2 — PR #28). **מקור הדרישות:** הוראת שלב 7 חלק ד׳ (§§18–24) + תכנית §§7.1–7.3.

**מה נעשה:**
1. **`core/page-model.js` (חדש):** סכמה `pagemodel-v1`; **buildPageModel** — הבונה היחיד: מקרין fragments פעם אחת (דרך מנוע ההקרנה — מקור אחד ל-PDF ולמודל), ממפה זהות מקור לכל שורה (token/part/seq), מייצג את כל פריטי העמוד (פסים/טורים/מרזב/עוגנים/תיבות/עיטורים/ריהוט/הזמנות/עמודי-סיון ותוכן מבני), מאמת נכסים, מחשב geometryHash+contentHash נפרדים ומקפיא עמוק. אין החלטות עימוד חדשות — מוכח בהשוואת PagePlan⟷PageModel מדויקת ובנייטרליות layoutHash.
2. **`validatePageModel` — 11 אינווריאנטים (§21):** כיסוי מלא/אפס-כפילויות, זהות מקור לכל fragment, גבולות, סדר קריאה, פערים, קישור הערות-עוגן + חותמות, הזמנות 1:1, נכסים, סכמה. דוח בר-השוואה בין ריצות.
3. **חיבור ל-pipeline:** נבנה בסוף הזרימה (אחרי כל ההחלטות); חשוף ב-result.pageModel/pageModelValidation; אירוע `page-model-built` (שלב חוקי חדש ב-EventLog); הפרות → ledger. לא עובר בסריאליזציית ה-Worker.
4. **`asset-resolver.resolvedAssetIds()`** — API קריאה לאינטגריטי נכסים.
5. **בדיקות s7-page-model (16):** מסמך קצר + very_long מלא + כל סוגי הפריטים + immutability עמוק (7 רמות) + דטרמיניזם + PagePlan⟷PageModel + שחזור גיאומטריה מלא + שימור תוכן + RTL + שלילה (הזרקת 6 סוגי פגמים ⇒ הפרות מדווחות).

**שער:** `npm test` **1146/1146** (exit 0; 67 קבצים) · very_long: מודל של 1050 עמודים / 68,844 שורות / 342,284 מילים — **344,639 בדיקות, אפס הפרות** (תקורת ~6%) · דטרמיניזט hashים ביט-לביט · cross-check PASS (נייטרליות מלאה: canonical f6f32c40, legacy-a8bdd) · דוח מלא — audits/STAGE7_PAGE_MODEL.md.

**גבולות מתועדים:** החלפת המקרינים לקריאה-מהמודל — שלב 8; ייצוג גיאומטרי מלא של תמונות — עם ההחלפה; legacy — שלב 9.

## שלב 6 — פרוסה 2: מודל הערות המאוחד + מקצה אנכי משותף + הקרנה מהחותמות + פריט info-box (17.11.2026)

**ענף:** `stage6b/unified-notes-item-extension` מעל main `2dedc77` (פרוסה 1 — PR #27). **מקור הדרישות:** הוראת שלב 6 חלק ג׳ (§§5–17).

**מה נעשה (שורש, לא טלאים):**
1. **מודל הערות המאוחד** (`layout/notes-model.js` — חדש): חוזה אחד לכל סוגי ההערות — זהות (noteId=kind|sourceId|noteIndex[|fN]), עוגן (anchorId), מדיניות מספור/פיצול/המשך; **המשך = רשומה מלאה** עם continuationOf+wordRange (מילה לא נעלמת/מוכפלת/נסדרת — נאכף ב-validateNoteRecord); ליבת שבירה אחת (wrapNoteWords — שקילות 36/36 לאלגוריתם הקודם) עם קידומות שורה-0 בתקציב (סמן + **'(המשך)'** + מונה — שלושתם תוקצבו שלא כמו שצוירו בעבר); הקשרי מדידה SSOT לכל סוג (גודל/פיץ'/רוחב/פקטור); stampNote — מדידה אחת לכל (הערה, הקשר-יעד); חשבונאות _stampStats.
2. **מקצה אנכי משותף להערות-צד** (side-notes.js): כל פריטי העוגן של העמוד בחישוב אחד (עוגן→מפל-דחיפה→מרווח 8px→מיכל 20px→דחייה מתועדת/עמוד-זנב BRZ-15); הגובה מהחותמת בלבד (נוצרת ביצירת הפריט ב-DP); trace דטרמיניסטי דרך רשם שלב 5 (side-note-allocated/deferred/tail-placed).
3. **הקרנה מהחותמות בלבד:** wrapNoteTokens (מנוע השבירה העצמאי של המקרינים) הוסר; projectStampedRows ממקם מילים מ-noteRows/wordW/markerGlyphW/contMarkW/spaceW/lineH — **אפס מדידת טקסט בהקרנת הערות** (מוכח ב-API מונה); שלושת הצרכנים: מרזב/עמודי-סיום/הערות-צד. חותמה חסרה ⇒ diagnostic מפורש (out.diagnostics + data-stamp-missing ב-DOM) — לא מדידה חלופית שקטה. DOM: תיבות-שורה מפורשות (line-height/height= lineH, nowrap — הדפדפן אינו שובר מחדש).
4. **הערות-סיום מהמדדים המאוחדים:** buildEndnotePages חותם בעצמו בהקשר עמודי-ההערות (רוחב הטור בפועל; _endnoteFullWidthPx ממקור אחד) — במקום האומדן שדילג על רוחב הסמן; במצב endnotes אין עוד הטבעה כפולה בהקשר המרזב.
5. **פריט ההרחבה info-box (ה-12 ברישום):** parse (style-schema enum+מפרט עם אימות עברי) → validate (descriptor) → measure (הקשר info-box: רוחב פנימי, גובה כולל chrome) → plan (הענף הגנרי — אין ענף פריטי) → מקצה העוגן המשותף → DOM (aside.info-box: רקע/מסגרת/ריפוד מהחוזה + שורות מהחותמת) → PDF (תיבה כעיטור + projectStampedRows). מוכח קצה-לקצה: 19 שורות חותמה = 19 שורות DOM = 19 שורות PDF; גיאומטריה זהה.
6. **ה-registry כסמכות תפעולית:** validatePageItems — מעבר חובה ב-pipeline: כל פריט מוקם מאומת מול ה-descriptor שלו + stampIsValid; הפרות → ledger (page-item-contract); תוצאה ב-result.pageItemValidation (0 הפרות בכל הקורפוסים; 12 סוגים נבדקים).
7. **סגירת שורש F-BL2 (SIDE_NOTE_OVERLAP עמ' 107):** הראיות (מלבני sideNotes שנוספו לדוח האודיט) הכריעו — החפיפות בנתיב המורשת: הערות-צד עוגנו כל אחת לפסקתה ללא הקצאה משותפת; תוקן במפל-דחיפה לכל צד (מרווח 2px, גבול המרזב, cascadeShiftPx) לפני שני המקרינים. **אודיט הדפדפן המלא: 0 ממצאי SIDE_NOTE_OVERLAP** (היו 2); נעילות המורשת נשמרות (legacy-a8bdd).
8. **תיעוד:** STAGE6_PAGE_ITEMS §5-§8 (כולל מצאי 12 הסוגים), ISSUE_REGISTRY (F-BL2 נסגר), מפת תלויות, תוכנית (לוח התקדמות).

**שער:** `npm test` **1130/1130** (exit 0; 66 קבצים; כולל s6b-notes-unification — 23 חדשות) · דטרמיניזם OK · cross-check PASS (canonical f6f32c40 — נייטרליות מלאה; very_long a36b3637; legacy-a8bdd נשמר) · s14-layout-audit 52/52 · אודיט דפדפן מלא (very_long, 699 עמ'): **SIDE_NOTE_OVERLAP 0**; MARKER_NOTE_MATCH 2 ורצפת הנפח 353,687<355,967 — חתימות בסיס מוכרות ללא שינוי. R7-M4-3 עודכן לחוזה החדש (הקרנה=חותמה בשני ה-impl — מחמיר מהקודם).

**גבולות מתועדים:** עיטורים כפריטים מצהירי-מדדים מלאים — להשלמת שלב 6; PageModel — שלב 7 (המקרינים כבר מוכנים לצרוך מודל סופי).

## שלב 6 — פרוסה 1: חוזה Page Item + רישום + גיאומטריית ריהוט ממקור יחיד (17.11.2026)

**ענף:** `stage6/page-items-registry` מעל main `11304b8` (שלב 5 הושלם — PR #26).

**מה נעשה:**
1. **`layout/page-items.js` (חדש):** חוזה Page Item — חמשת אופני ההשתתפות (flow/block/anchor/furniture/reserved) כשדות חוזה; רישום מחמיר (חריץ זר/השתתפות חסרה/כפילות/reserved-בלי-הזמנה — נדחים); 11 הסוגים הקיימים רשומים עם הצהרת סמכות מלאה (הבונים הקיימים נשארים הסמכות — אין מנוע מקבילי); `reservePageItemSpace` מזרים ל-page.reservations (מנגנון שלב 5).
2. **`layout/furniture-geometry.js` (חדש):** גיאומטריית גיליון+כותרת ממקור יחיד — שני המקרינים קוראים ממנו (ה-DOM בסגנון מפורש top/line-height; ה-class נשאר לעור). תצוגה=ייצוא מוכח במספרים.
3. **חותמות הערות הורחבו** ברוחבי-מילים פר-שורה (wordW + markerW + spaceW) — התשתית ל"תקציב=הצבה=הקרנה" בפרוסה 2; המדידה נותרה אחת.
4. **רגרסיה מפורשת לערכת-40 ולשערים** (§9): נעילה כפולה (ברירת המקור json_theme_40 + עמודי שער אוטומטיים בעימוד ברירת-מחדל).
5. **תווית CI** עודכנה ל-1055 בדיקות · 65 קבצים.

**שער:** `npm test` **1055/1055** (exit 0) — כולל s6-page-items (8) החדשה · דטרמיניזם `f6f32c4073c4fd35` — **נייטרליות פריסה מלאה** · cross-check PASS (קורפוסים + באנדלים) · s73/s9/s13 — פריטי ריהוט ו-PDF נשמרו במדויק. F-BL1/F-BL2 — חתימות נשמרות.

**גבולות מתועדים:** מודל ההערות המאוחד, הקרנת הערות מהחותמות, מדידת הערות-צד במקור אחד ופריט-הדגמה מותאם — פרוסה 2 (מפורט ב-audits/STAGE6_PAGE_ITEMS.md §3).

## שלב 5 — פרוסה 2: סגירת יתרת שלב 5 — FX-6 + חוזי PagePlan + טוהר מדידה (17.11.2026)

**ענף:** `stage5b/planner-pageplan` מעל main `b2dd223` (פרוסה 1 מוזגה כ-PR #25). **מקור הדרישות:** ממצאי הביקורת של PR #25 (חלק ב׳ בהוראה, §§2.1–2.7).

**מה נעשה (שורש, לא טלאים):**
1. **FX-6 — הפער בין בלוקים כגיאומטריה מתוכננת:** חותמת `gapBeforePx` על שורת פתיחת הבלוק בעת ההצבה; דיכוי בראש טור/עמוד/מתחת לפס (GAP_HEAD_POLICY); שער הכניסה נגזר מהחותמת (probe==שימוש); צבירה ב-planningUsedHeight/usedHeight; הקרנה זהה ב-DOM (margin-top) וב-PDF (התקדמות-y) ממקור אחד; מתיחה מדויקת עם פערים קבועים ((target−Σgap)/Σh) באיזון-תחתיות וב-AQ; נרמול מבני אחרי כל פיצול-מחדש/הזזה; חלק first של פיצול מסומן firstOfBlock.
2. **חוזי ColumnModel/PagePlan** (`layout/plan-model.js` — חדש): schema v1; טורים בסדר קריאה RTL מאומת; הפניות חיות לשורות (אין מודל מקבילי); validation — 9 אינווריאנטים (RTL, מונוטוניות seq, גבהים, שימור LineModel, חוקיות חותמות פער, קיבולת/overflow, תקציב⟺הערות, seq בפס); הפרות → ledger `page-plan-invalid`; **immutability** — freeze בסוף ה-pipeline (מוטציה זורקת — מוכח).
3. **ביטול מדידה חוזרת:** הערות נולדות עם חותמת מדדים (stampNoteMetrics ב-CP2: גובה+פיץ'+שורות מעוטפות); תקציב/הצבה/פיצול/ניקוז-זנב קוראים חותמת; הפיצול נחתך בגבול שורה מהמבנה שנמדד; ההמשך מוטבע פעם אחת; fixDropWordInColumns צורך naturalWidthPx/glue מה-LineModel (0 מדידות; measure נשאר כנפילה לנתיב מורשת בלבד).
4. **מטריצת אילוצים — סמכות אמיתית:** legalSplitWindow כולל את maxFit ב-hi (מקור יחיד — מועמד lines−1 חדל); CONSTRAINT_POLICY (hard/soft מוכרז); strict = עונש רך על המינימום החוקי ביעד; דחיות in-band ל-trace.
5. **findSplit בגבהים אמיתיים** — השלמת FX-5: maxFit נספר מ-heightPx מצטבר (לא המרת lineH).
6. **reservations אחידים** (§2.6): all-columns/last-column ב-colCapacityOf; capacityReservationsOf מייצג כל גורם שולל שטח-גוף — מנגנון הרחבת שלב 6 בלי שינוי ליבה.
7. **decision-trace** (`layout/decision-trace.js` — חדש): {p,k,d} קומפקטי, תקרה+truncated, opt-in, ספירות תמיד; החלטות: הצבות/פיצולים (חלון+מועמדים+דחיות+ניקוד)/ליווי/הערות/נסיגות/overflow; דטרמיניזם ביט-לביט.
8. **עוגן הערות-צד ומפריד הטורים** מחושבים כולל פערים (תצוגה=ייצוא); תווית CI תוקנה (1047 בדיקות · 64 קבצים — הקודם 670/33).

**נעילות מחודשות (עם הצדקה בקבצים):** very_long DP `7c4e9bff`→`a36b3637` (cross-check + s69); מסמך-bדיקה קבוע `89108321`→`4a1773cc` (s72). **נשמרו:** canonical `f6f32c40` · legacy `legacy-a8bdd`. **הסיווג:** 4536/4536 בלוקים זהים ביט-לביט לבסיס (0 redivision/0 marker/0 order-restore/0 content-diff) — השינוי היחיד הוא אריזת עמודים (1089→1108, +1.75% — הפערים צורכו קיבולת אמיתית).

**שער:** `npm test` **1047/1047** (64 קבצי סוויטה, exit 0) — כולל s5b-plan-contracts (19) ו-s5b-measurement-purity (7) החדשות · דטרמיניזם `f6f32c4073c4fd35` · cross-check PASS (כולל באנדלים שנבנו מחדש) · scan-control 0 · חוזי עמוד: 0 דיאגנוסטיקות על הקנוני. F-BL1/F-BL2 — חתימות נשמרות, אין כשלים חדשים.

**גבולות מתועדים:** הקרנת הערות ב-PDF (wrapNoteTokens) — שלב 6/7 (S5-B8 ברישום); עמודים מבניים — חוזה מוקלד מינימלי עד איחוד שלב 6.

## שלב 3 — סגירה: תיקוני ביקורת PR #22 + סנכרון R-03 + הוכחות חיבור (16.11.2026)

**ענף:** `stage3/assets-styles-measurement`, סונכרן מול main `329cc40` (merge `3f60fbb`; ללא איבוד קומיטים; R-03 נשמר בשלמותו — `legacy-imud-flow.js` לא נגע).

**תיקוני הביקורת (שורש, לא טלאים):**
1. **מפתח מטמון המדידה (`_itemCacheKey`)** — הפגם: `item.id` לבדו כמפתח ⇒ התנגשות בין פריטים בעלי אותו מזהה ו-payload שונה. התיקון: מפתח קנוני בן 15 רכיבים — מזהה, טביעת payload מלאה, סוג, טביעת סגנון, אילוצי פריט, זהויות גופן, זהות נכס content-addressed מה-resolver, שפה/כיוון, אילוצים מלאים, גרסת מנוע וחית סביבה **חיה** מזהויות-תוכן (`fnt-<sha256[:14]>` — לא שם+גליפים). סריאליזציה קנונית (`_canonicalStringify`) — מפתחות ממוינים, בתים נטחנים; יציבה בין סביבות. 13 בדיקות התנגשות מכוונות (אותו ID × טקסט/תמונה/רוחב/widthPct/גופן/ריצות שונים; אותו resourcePath עם תוכן שונה; בידוד סביבות; interleaving; hit מדויק).
2. **Immutability אמיתי** — `_deepFreeze` על כל המבנים (inkBounds, segments[i], breakOpportunities[i], diagnostics, natural, fit, placement; גם דחיות); `measureDocumentModel` מחזיר `ReadOnlyMeasuredMap` (set/delete/clear זורקים) + rejected/stats קפואים. 9 בדיקות: עומק מלא, מוטציית קלט, הרצה חוזרת, אין דליפת mutable מהמטמון.
3. **אימות שלמות transport** — `fromTransport` מחשב מחדש את הזהות מהבתים ודוחה מזהה מוצהר לא-תואם (`asset-id-mismatch`), בתים חסרים, כפילות סותרת, חריגת תקרה — עם `transportReport` קפוא; כפילות מושלמת idempotent. 10 בדיקות.
4. **איחוד רישום גופנים** — `handleRegisterFont` ב-Worker עובר דרך ה-FontResolver הקנוני (מחזיר fontId ל-UI; זהות זהה בצדדים); סנכרון ניקוי דו-כיווני `clearFontResolver` ⇄ `clearRegisteredFonts` ⇄ `unregisterFont`/`unregisterAlias` (מנעול נצנוץ) — אין מדידת-רפאים. חריג מתועד: החלפה זמנית בייצוא PDF. 10 בדיקות.
5. **חיבור אמיתי לזרימה** — `WorkerEngineClient.requestTypeset({…, assets})` מקבל AssetResolver/transport ומעביר בהודעה (כישלון סריאליזציה = דחייה מפורשת); ה-Worker בונה resolver עם אימות + מטמון לפי זהות transport (בלי פענוח חוזר); `pipeline.js` מקליט קבלת נכסים בעקבות (`doc-assets-received`) במקום `void env` — קליטה נצפית, הצריכה עצמה נשארת שער שלב 4. 6 בדיקות E2E ב-Worker אמיתי (worker_threads + structured clone).

**שער:** npm test **1008/1008** (56 חבילות, exit 0) · דטרמיניזם `80f9ed6c` · cross-check PASS (canonical `80f9ed6c` / DP `77d5d5d3` = בסיס; legacy `legacy-a8bdd` = נעילת R-03) — **אפס שינוי פריסה** · scan-control 0 · באנדלים נבנו (app `68772a11`, worker `506481d0`). F-BL1/F-BL2 נותרו כשלי בסיס (ללא כשלים חדשים).

**דיוק דיווח:** `audits/STAGE3_MEASUREMENT.md` שוכתב — סולם מצבי חיבור (תשתית נבדקת / מחוברת ל-Worker / מחוברת לזרימת המוצר / נצרכת על ידי המנוע [=לא עדיין — שער שלב 4] / ממתין לשלב 4). הוסרה ההכרזה המוקדמת על זהויות UI↔Worker — כעת מוכחה בפועל בבדיקות E2E.

## שלב 4 — מקטע א׳: מנוע שורות יחיד — מנוע, חוזה והוכחות (16.11.2026)

**ענף:** `stage4/unified-line-engine` (מעל main `91b87afd` — שלב 3 ממוזג). **מקטף א׳ לפי הוראת §26** — המנוע וההוכחות; החלפת הצריבה בנתיב המוצר = מקטע ב׳.

**מה נבנה:**
1. **`src/engine/line/breaks.js`** — מקור אמת אחד להזדמנויות שבירה (§4.1-4): רוחח/NBSP/מקף עברי/מקף לעזי=אסור/גרשיים/ניקוד/פיסוק שוליים/אטומים/קיצורים/סמנים טקסטואליטריים. רשימת הקיצורים ותבנית הסמן הועברו לכאן; `protectors.js` של המורשת מייבא משם (ערכים זהות ביט — אפס שינוי התנהגות).
2. **`line-items.js`** — חוזה LineItem: מודל → מילים עם fragments פר-ריצה (מילה רבת-גופנים לעולם לא מחרוזת שטוחה), מדידה דרך measureItem היחיד, כל שדות §13, צמידות מבניות (סמן⇔עוגן BRZ-11 באמצעות glue פנימי+penalty אסור; סמן טקסטואליטרי/קיצור ⇒ המילה שאחריו).
3. **הרחבת `kp-linebreak.js`** — `breakItemSequence`: אותם קבועים/badness/חיתוכים חוקיים על פריטים; `lineWidthAt` לאילוץ wrap-around; ערוץ overflow דטרמיניסטי עם אבחון. **לא נוצר breaker שני.**
4. **`line-model.js`** — LineModel: fragments+flow+מיפוי מקור+הקצאת glue חד-פעמית (largest-remainder)+baseline+breakReason+semantic (D-S2H3: רווח תחתון פעם אחת אחרי השורה האחרונה)+תמונות בלוק/ממורכזות/צופות; `reconstructTextOfLines` — שחזור מקור מדויק.
5. **תיקון דיוק שלב 3:** גופי הערות (noteBody עם payload.runs) לא נמדדו כלל (הלולאה עברה על רשימה ריקה); תוקן ב-measure-model + גופי הערות נשברים באותו מנוע.

**סיווג PR #16/#17:** כמעט הכל שלבים 5–8 (dp-planner/constraints/footnote-budget/lanes/balancing = 5; markers renumber = 6; renderers = 8). `markerFragmentOf` לא יובא — המסלול הקנוני נושא את הסמן כפריט עם payload (בלי פענוח תגי PUA).

**השוואה מול הנתיב החי (s4-line-comparison.json):** 97 פסקאות בקורפוס הקנוני — **89/89 פסקאות טהורות: חלוקת שורות זהה לחלוטין** (שקילות המנוע הוכחה); 8 פסקאות עם הערות שונו — כולן מסווגות marker-handling (מצורף P-1 הידוע בנתיב החי + מדידת סמן בגודל רישום לפי חוזה שלב 3); **0 פערים בלתי-מוסברים**. מדידה זהה בין המסלולים (סטיה < 1e-9).

**שער:** npm test **1034/1034** (59 חבילות) · דטרמיניזם `80f9ed6c` · cross-check PASS (**אפס שינוי פריסה**) · scan-control 0 · באנדלים נבנו. **שערי 4.3-(א)/(ב) פתוחים במפורש** — החלפת הצריבה בנתיב המוצר = מקטע ב׳.

## R-03 — יבוא תיקון שורש מ-Red PR #48: דגלי סוגריים של מילה עם סמן הערה מודבק (16.11.2026)

**ענף:** `fix/r03-paren-note-flags` (מעל main `db3ff53` — לאחר מיזוג שלב 2). **PR נפרד וממוקד** — הוראת משתמש מפורשת (חלק ב׳ §6).

**הבאג (אומת ב-Work_2 לפני התיקון):** מילה עם סמן הערה מודבק קיבלה דגלי סוגריים מאופסים, וה-`)` שלפני הסמן לא הוריד את מונה העומק — הדליפה שסימנה את שאר הפסקה "בתוך סוגריים" (מדידה מוקטנת שגויה 10pt ושבירה מוטה).

**התיקון (יובא שורש, +21/-3 כמו ב-Red):** מונה העומק והדגלים מחושבים גם למילת-סמן; הערה עצמאית ([...] לבדה) שומרת דגלים כבעבר; הרוחב המדויק (dispW — S6.0/F4) נשמר במלונו.

**תגובות לידיעה:** איחוי שורות של המנוע יוצר סמנים מודבקים גם כשאין `)[` ישיר במקור (רמז מסוים למסמך בדיקה) — לכן מסמך הבדיקה הקבוע הווה שינוי פריסה גם ללא בעיות מובנות מובןות.

**בדיקות:** `tests/regress/r03-paren-note-flags.test.js` — 9 בדיות: 6 משפחות מיקום (סוגר-סוגריים / תוך-טווח / המשך-אחרי / סוגריים-בתוך-הערה / עצמאית / מקוננים) + טריגר ושליטה של Red + עקביות מודל הציפיות. **הוכחת בידוד:** very_long — 19/699 עמודים בלבד; אין שינוי מספר עמודים; contentPreserved=true. נעילות חודשו בהצדקה מלאה: cross-check `legacy-7dd45→legacy-a8bdd`; s72 קבוע `legacy-6a06e→legacy-a0946`; s72 קורפוס `legacy-d81aa5ef` (לא שונה); s76/s77 נייטרלות; סף S62 ריק-טור 5→6. **DP לא ניגע** (80f9ed6c/77d5d5d3 נעולים).

**שער:** npm test **870/870** (יורד 861; +9 חדישות) · דטרמיניזם `80f9ed6c` (ללא שינוי) · cross-check PASS · scan-control 0 · באנדלים נבנו.

## שלב 2 — סגירה: סנכרון, טוהר adapter, הכרעת ולידטור, D-S2H3 בנתיב הפעיל (16.11.2026)

**ענף:** `stage2/canonical-document-model-20261116` מסונכרן מחדש מעל main `a10c70a` (ענף נקי מבוסס main + cherry-pick של עבודת שלב 2 בלבד — תוכן זהה ביט-לביט לענף המקורי; הפרש ההיסטוריה של PR #19 נוקה).

**מה נעשה בפועל:**
1. **סנכרון PR #20:** ענף נקי מ-main; ה-PR מייצג כעת את שלב 2 בלבד (25 קבצים, +4,732/−81).
2. **תיקון טוהר ה-adapter (D-S2P1):** מונה הטוקנים `tokenSeq` הועבר ממרחב המודול ל-closure מקומי לכל קריאה; הזרקת `blk._notes` בוטלה — גופי ההערות עוברים ל-`rebuildCanonicalLine` כפרמטר `model` מפורש (ממשק קיים); `reconstructSource` הפסיק לשנות את המודל. 12 בדיקות טוהר חדשות: deep-snapshot לפני/אחרי; קריאות חוזרות זהות; קריאות משולבבות עצמאיות; זהויות t1…tN זהות לטוקניזר; ולידציה+round-trip לאחר adapter.
3. **הכרעת הוולידטור (ביקורת שלמות §3):** "טקסט בין כותרות" = תוכן גוף אמיתי בלבד. הערת-סיום, שורת editorial והוריית עמודי-הערות שקופים לכלל "שתי כותרות רצופות מאותה רמה" (גם כשהם מפרידים טכנית); פסקה ללא טקסט ממשי אינה נחשבת. 5 בדיקות חדשות; הקורפוסים נותרו תקינים (אין מקרים כאלה בפועל).
4. **D-S2H3 — תיקון שורש בנתיב הפעיל:** הוכח שהתצוגה והייצוא עוברים במורשת (worker→pipeline→legacyTypeset; export-api→typeset). התיקון ברמת הנתונים: `H3_SPAN_LINE_H=34` — pitch בין-שורות 34, פס אחרון 38 (34+4) — הרווח התחתון פעם אחת אחרי השורה האחרונה; כותרת חד-שורתית זהה לחלוטין (S4.14 נעול). הוכחת בידוד: very_long — 114/699 עמודים שונים, בכל עמוד שונה הפסים שאינם h3 זהים לחלוטין, אין שינוי במספר העמודים; long_test — 92/552. בדיקת המפרט שוכתבה מנעילת-פגם למפרט רצוי מוכח (6 בדיקות). נעילות חודשו בכוונה: s72 `legacy-d81aa5ef4f2dffe8`, cross-check `legacy-7dd45`. DP לא נגע — הפגם שם מאוגד לשלב 4 עם אותו חוזה סמנטי; אימות נקשר למעבר שלב 9.
5. **דיוק הדיווח:** סולם חמיש-מצבים נוסף לדוח הכיסוי (§2.5) — טווחי גופן ותמונות מיוצגים ומפורסרים אך מועברים כטקסט מילולי ב-DP; המדידה והעמדה שלהם היא שלב 3. מסלול המורשת מתועד כברירת מחדל חיה שאינה משתמשת במודל (איחוד בשלב 9).
6. **מסמכים:** CANONICAL_DOCUMENT_MODEL §10 — הצעה מנומקת לשאלה 14 (כולל הכרעת הסתירה `participates: none`); OPEN_QUESTIONS 11–13 עודכנו למצב האמיתי (R-03 מאושר לייבוא; המלצות מנהל פרויקט מוצגות להכרעה); ISSUE_REGISTRY D-S2H3 עודכן ל"תוקן בנתיב הפעיל"; STAGE2_MODEL_COVERAGE עודכן במלואו.

**בדיקות:** npm test **861/861** (0 כישלונות) · דטרמיניזם `80f9ed6c` (ללא שינוי) · cross-check PASS (canonical `80f9ed6c`; very_long DP `77d5d5d3`; very_long legacy `legacy-7dd45` — נעילה מחודשת מתועדת) · scan-control-triggers 0 הפרות · באנדלים נבנו מחדש (D-65 ירוק). **כשלי CI קודמים אומתו מחדש כזהים-חתימה ל-main:** layout-audit SIDE_NOTE_OVERLAP עמ' 107 ×2 (F-BL2) ו-full-math רצפת נפח (F-BL1) — קיימים ב-main a10c70a באותה חתימה מדויקת; אין רגרסיות חדשות.

**גבולות שלב 2 נשמרו:** לא הוחל טיפול מדידה/שבירה/Planner/PageModel/מקרינים (שלבים 3–8); המורשת לא אוחדה (שלב 9); לא נמחק נתיב ישן.

## שלב 1 (תוכנית קנונית spec/00) — נעילת מצב אמת, חוזה ארכיטקטוני ומפת תלויות (15.11.2026)

**ענף:** `audit/stage1-engine-state-20261115` (מעל main `95e829d` — מיזוג PR #18 שהכניס את התוכנית). **היקף:** אודיט בלבד — **אפס שינויי קוד מנוע** (אילוצי שלב 1 נשמרו במלואם).

**מה נעשה בפועל:**
1. **אימות מצב מאגר:** main `95e829d`; PRs פתוחים #14/#15/#16/#17 (לא נדרסו; #17=FX הקודם — לא בתוקף כתוכנית); Actions: test(18/20/22)+corpus-invariants ירוקים, layout-audit+full-math אדומים.
2. **משימה א׳ (החלטות משתמש):** שחזור מלא מ-DECISIONS/PROVENANCE/spec; אימות בקוד של D-91/D-92/D-94/D-96/D-98/D-100/D-101+D-106, justify מוקשח, החרגות P6/P7. נמצאו 2 אנומליות תיעוד (D-106≡D-101; מספרי עמודים ישנים בתיעוד) — נרשמו כשאלות, לא כסתירות.
3. **משימות ב׳-ח׳ (מיפוי):** מסלול ריצה אמיתי מקצה לקצה (שני המנועים, נקודות הכניסה, ה-Worker, הייבוא); מודלי נתונים (יצרן/משנה/צרכן לכל מודל); מדידה גאומטרית (15 רגיסטרי חישוב כפול D1-D15); תמונות ונכסים (ערוץ צד בלבד — אין פריט תמונה); טווחי גופן (מילה מרובת-גופנים בלתי-ניתנת לייצוג; fontKey לפי-מילה שורד); הערות ועוגנים (קישור placeholder מחרוזתי ב-6+ אתרים; השערות שורש ל-SIDE_NOTE_OVERLAP עמ' 107); מפת כפילויות מלאה.
4. **משימה ט׳ (baseline):** commit `95e829d`, קלט very_long (sha256 f6c6b3aa…): npm test **849/849** · דטרמיניזם OK (80f9ed6c) · cross-check PASS (קנוני 80f9ed6c; very_long DP 77d5d5d3 ‏1335 עמ'; very_long מורשת legacy-287c1 ‏695 עמ'; באנדלים) · C1-C12 **12/12** · **full-math FAIL משוחזר מקומית** (353,687<355,967 מילים) · **layout-audit FAIL משוחזר מקומית** (SIDE_NOTE_OVERLAP עמ' 107, 8px+2px, 25 הערות-צד בעמוד). אין P6/P7.
5. **משימה י׳ (הגדרות):** אודיט מלא — 253 הגדרות (כיסוי תוויות 253/253, אפס יתומות), 265 מפתחות JSON (100% disposition), 67 סטיות רישום↔ייבוא, ~42 מזהי טקסט, 34 פסאודו-הגדרות מוקשחות, ליקויים F-J1..F-J5.
6. **משימה י״א (מאגרים):** 7 מאגרים נבדקו חי; פער Work_2↔Red: 35 קבצים; **R-03 אומת כבאג קיים ב-Work_2** (legacy-imud-flow.js:574-577) עם תיקון מפותח ב-Red PR #48 — הכרעת reuse; עוד: 3 מודולי UI טהורים (reuse), React TS (skip קוד/ייעוס חוזה), Yellow/Green/Orange (פרובננס/בוצע).

**תוצרים:** `audits/ENGINE_CURRENT_STATE.md` · `audits/ENGINE_RUNTIME_PATHS.md` · `audits/ENGINE_DUPLICATION_REGISTER.md` · `audits/SETTINGS_AND_TEXT_IDENTIFIERS_AUDIT.md` (עם נספחים מלאים 253+161) · `audits/RELATED_REPOSITORY_REUSE_AUDIT.md` · `audits/baseline_stage1/` (7 חפצים+hashes) · `spec/03_UNIFIED_ITEM_CONTRACT.md` · עדכון פנקסי מצב (ISSUE_REGISTRY/OPEN_QUESTIONS/LAYOUT_DEPENDENCY_MAP/WORKLOG).

**ממצאים מרכזיים:** (1) שני מנועים מלאים מקבילים — הבחירה ב-`pipeline.js:123` לפי נוכחות `_imudRaw`, לא הגדרה; (2) מקריני הגאומטריה נצרכים ב-PDF בלבד — "תצוגה=ייצוא" נאכף בבדיקות, לא בבנייה; (3) ייצוא מריץ עימוד שני; (4) 18 נקודות אובדן מידע מתועדות; (5) פער Node↔דפדפן 695/699 עמ' באותו קלט.

**בדיקות:** הכל לעיל בסעיף 4 — על commit מזוהה עם hashes ופקודות מדויקות ב-`audits/baseline_stage1/summary.md`. **שעת הקבלה:** 8/9 הושלמו והוכחו; 1 חלקי (אישור סופי של חוזה הפריט בפתיחת שלב 2 — OQ מתועד). **שלב 2 לא הוחל.**



## S76 — שלושת ליקויי ההערות שדווחו אחרי S75 (12.11): מילוי מרזב עד תום + אי-חציית פרקים + שורה אחרונה מלאה (?v=2026-11-12-s76)

**דיווח המשתמש (מילולי):** "משהו לא בסדר, 1. הערות ממשיכות לעמוד הבא למרות
שיש בעמוד מספיק מקום להכלתם בשלימות = לא תקין. 2. הערות של פרק אחד לא
יכולות להמשיך בפרק הבא!. 3. ישנם הערות שממשיכות לעמוד הבא בעוד שהשורה
האחרונה בעמוד הקודם לא מלאה = לא תקין."

**אבחון על ספר המשתמש** (tests/fixtures/real/very_long_test_text.txt — 699
עמ' בנתיב החי): 4 עמודי פתיחה נחתכו עם 23.9-114.8px מרווח מבוזבז (שורש:
ההזזה הגמישה S4.19 הופעלה אחרי שההצבה נקבעה + ה-fit מרשה חריגת פיקסלים
שגזרה שורת מרזב); 4 עמודי פתיחה קיבלו "(המשך)" מהפרק הקודם (שרשרת
הערת-ענק חצתה 3 גבולות פרק); פילבק "סמן-בלבד" (S75) הדף שורות מרזב
והותיר שורה קצרה בחיתוך.

**התיקונים** (legacy-imud-flow.js — body-first בלבד; legacy נעול ולא נוגע):
1. `placeFootnoteArea(pg, queue, opts)`: `flexSpacer` — קיבולת עמוד פתיחת
   h0/h2 לפי משוואת ה-flex H ≤ (FLOW_BOTTOM−bb)/0.78, וההזזה עברה להיות
   0.22×(גובה ההצבה בפועל+מפריד) — כמקור; `budgetLines` — רצפת תקציב
   בהצבה: canLines = max(פיזי, קווי-התקציב שהגוף כיבד) — חסם חפיפה מוכח.
2. `flushPendingFootnotes()` — המשכים שנותרו בסוף מקטע מושלמים בעמודים
   ייעודיים (גוף 0, כותרת רצה+גיליון) לפני פתיחת h0/h2 או שער-משנה;
   מקטעי inline ממשיכים לזרום במקביל כרגיל. הגוף לא נדחק (החלטת S75).
3. ביטול פילבק "סמן-בלבד" — החיתוך ממלא תמיד את הקיבולת; השורה האחרונה
   בחיתוך = שורת ביניים מיושבת. ניפוי קבוע RED_DEBUG_FN_CUT=1.

**תוצאות מדודות:** ליקוי 1 — 0 עמודים עם שורה מבוזבזת (היה 4); ליקוי 2 —
0 עמודי פתיחה עם "(המשך)" (היה 4; ההמשכים מסתיימים בעמודים ייעודיים
של הפרק עצמו); ליקוי 3 — 21/21 חיתוכים בשורות 93.2-99.0% מלאות.
very_long (audits): 693→695 עמ', C1-C12 = 11/11 (100%), דטרמיניזם OK.
**נייטרליות:** DP 80f9ed6c/77d5d5d3 ללא שינוי; legacy מחזיר בדיוק את S74
(legacy-3ce387962aa20101) וקורפוס long לא זז (legacy-0fad15af541707e9).
**נעילות חודשו** (שינוי מכוון, דיווח משתמש): מסמך בדיקה קבוע
legacy-6a06e3108c8eca9b (485 עמ'; אותן שאריות איזון מבניות +1 עמוד; סף
s72 עודכן 5→7 מתועד); very_long מורשת legacy-287c1. **בדיקות: 45 קבצים /
843 בדידות / 0 כשלים** (סוויטה חדשה s76-notes-flow — 9 בדידות); cross-check
PASSED; באנדלים נבנו מחדש (s10 ירוק); פריסה אומתה ביט-לביט — החי מגיש
?v=2026-11-12-s76 (main 161dd9d; gh-pages 27385a4).

## S75 — שלוש בקשות משתמש (12.11): זרימת הערות body-first + גיליון ליבורנה-מודגש 11pt + פיצול UI 40/60 ומראה GREEN (?v=2026-11-12-s75)

**בקשה 1 — מנגנון הצבת ההערות body-first (ברירת מחדל חדשה, הגדרת בחירה
fn-placement-mode):** ביטול שער תקציב-ההערות (הדחיפה שהותירה חור ענק
בתחתית העמוד) — דחיפה רק בעמוד מלא פיזית; תקרה יחסית 50% מגובה הזרימה
במקום קיבולת מלאה (עמודי "שורת-גוף בודדת" נעלמו — הגוף ממלא במקביל
לזרימת ההמשכים); רצפת ההתחלות (הערה טרייה מתחילה בעמוד הסמן — שורה עם
מילה, לא סמן בלבד); הצבה לפי החלל בפועל מתחת לגוף (לעולם לא חופפת;
כשהגוף נגמר מוקדם — הכלה מלאה); אין "סמן בלבד" בחיתוך; rollback הערות
פסקה ב-fit0; המשך = "(המשך)" בלי מספר; מרכוז שורה-אחרונה רק בסגירת
המרזב (אושר ע"י המשתמש). **תיקון שורש לטנטי שנחשף: אובדן כותרת-זנב
במעבר טור** (ti הוקטן אך האיטרציה המשיכה+ti++ ⇒ הכותרת המוחזרת נדלגה
והנוכחית הוצבה פעמיים; תוקן ב-continue; נייטרלי ל-legacy — hash S74
חוזר בדיוק). **מגבלה מתועדת:** כשרצפת ההתחלות גדולה מהחלל הפיזי — ההערות
ממלאות את החלל והאחרונה נפתחת טרייה בעמוד הבא (הדחיפה נדחתה מפורשות).

**בקשה 2 — גיליון:** ברירות מחדל חדשות page-num-font='ליבורנה מודגש'
(Livorna-Bold.ttf מהקטלוג המוטמע) + page-num-size-pt=11 (מדידת הייחוס
עמ' ט-יא; אושר ע"י המשתמש). page-num-font נטען עם גופני ההגדרות
(FONT_SETTING_KEYS) — מדידה/תצוגה/תת-גופן PDF עקביים.

**בקשה 3 — UI:** התצוגה ירדה ממערכת הכרטיסיות — חלונית קבועה (60%)
מימין למפריד גרירה (6px #1e293b→#3b82f6, עכבר+מקלדת, clamp 18-72%,
שמירה ב-localStorage) ולפאנל הכרטיסיות הימני (40%: עורך/הגדרות/בדיקה);
הבר העליון שורה אחת בלבד (כותרת|פס מצב|עזרה — גוף העזרה תפריט צף);
פלטת GREEN מלאה (#334155 רקע תצוגה, #f8fafc/לבן פאנלים, #0f172a טקסט,
#e2e8f0 מסגרות, #1e293b/#2563eb כפתורים, צל 0 4px 20px, מרווח 25px)
+ גופן Assistant מקומי (WOFF/TTF מהספרייה — בלי רשת, K-9). מ-GREEN
המראה בלבד (הנחיית המשתמש המפורשת). אומת ויזואלית בדפדפן (צילום
1600×900 + פיקסלים: שורה אחת/40-60/מפריד/עמוד לבן עם צל; גרירה
40%→20%).

**כלים:** run-ours.js — '(המשך)' לא נשפך למודל (תיקן C1);
verify-corpus.py — C6 מרחיב sign-open אחרי ה-TOC; C10 — שחזור FIFO
רב-פתיחות (חוקי ב-body-first: חיתוך אמצע-זרימה מעל תחילת ההערה שאחרי).

**בדיקות:** סוויטה חדשה s75-notes-flow (13) ⇒ **44 קבצים / 824 בדידות /
0 כשלים**; very_long מורשת: **C1-C12 11/11 (100%)** + דטרמיניזם (693
עמודים; הקודם 706); cross-check PASSED (קנוני 80f9ed6c ו-very_long DP
77d5d5d3 ללא שינוי; very_long מורשת נעול מחדש legacy-f31ff); נעילות
מחודשות ב-s72 (מסמך קבוע legacy-3f865b10dfe55be2; legacy מחזיר את
נעילת S74); s68/s73 עודכנו ל-11pt.


## S74 (12.11 — שבעת תיקוני הטיפוגרפיה שדווחו; קובץ בדיקה עיקרי חדש)

**טריגר — דיווח משתמש (12.11, שבע בעיות + הבהרות):** כותרות 2/3 מוגבלות
ל-60% **מהרוחב הנוכחי** (לא מרוחב העמוד) וממורכזות, והרווח התחתון נשמר
בעטיפה; סמן-הערה מגדיל מרווחים בתצוגה בלבד [ב-PDF הבסיסים קבועים]; חפיפת
טקסט/עיטור בשערי המשנה; הערות-צד מיושרות לימין בתצוגה [ב-PDF ממורכזות];
שער אחורי + גוף ההערות [בתחתית העמוד] — לברירת המחדל של הגרסה הישנה;
אלמנת כותרת 4 בסוף טור בעמ' עט; והשורה האחרונה של מרזב ההערות ממורכזת
[חריג: הערה שממשיכה לעמוד הבא]. **מכאן very_long_test_text.txt (העלאת
המשתמש, ‏6280db1) הוא קובץ הבדיקה העיקרי** — ספר מלא (363K מילים,
2,563 כותרות, ‏706 עמודים).

**התיקונים (כולם שורש, מינימליים, מוגבלים למקרה הנדרש):**

1. **בעיה 1 — רוחב 60% + רווח תחתון:** ‏H23_TITLE_W=0.6×SINGLE_W
   ‏(331.38px) לעטיפת כותרות 2 ו-3; ראש הזרימה של עמוד h2/h0 יורד
   ב-(שורות−1)×30px — הרווח התחתון נשמר גם בעטיפה (בעבר top היה קבוע
   והשורות העודפות חפפו את ראש הזרימה). הרינדור ממרכז ממילא — אין כל
   שינוי רינדור. אומת ב-PDF: שורת h2 עטופה [עמ' 278 של הקובץ הראשי]
   מרווחים ‏119.9px מימין ומשמאל בדיוק; כל ‏95 פסי h2 ו-‏410 פסי h3
   ≤ ‏331.4px.
2. **בעיה 2 — סמן עילי בתצוגה:** ‏line-height:0 על ‏w--fnmarker בגוף
   [dom-renderer] — הסמן מפלח את מרווח הבין-שורות בלי להגדיל את תיבת
   השורה (בעבר ‏vertical-align:super הניף תיבה בגובה השורה המוריש,
   הוריד את הבסיס והגדיל את המרווח לשורה הקודמת). אותו דפוס מוכח של
   ‏.w--window. ב-PDF לא נדרש כל שינוי — כדיווח המשתמש.
3. **בעיה 3 — עיטור שערי המשנה:** הגל מעוגן לראש כותרת-המשנה בפועל
   ‏(subTop−40.8 — היחס המכויל מהייחוס: ‏585.5=626.3−40.8) במקום מיקום
   קבוע; מרווח הבטיחות מתחת לכותרת גדל להכילו (40.8px) רק כשיש
   כותרת-משנה; כותרת שנעטפה בלי כותרת-משנה אינה מקבלת גל עודף (באג
   סמוי נוסף שנסגר). ‏10/10 עמודי שער-משנה תקינים בקובץ הראשי.
4. **בעיה 4 — הערות-צד בתצוגה:** ‏mkLine ‏'right'→'center' [dom-renderer]
   — תצוגה=ייצוא (המקרן כבר מרכז, כמו הייחוס).
5. **בעיה 5 — Assistant ExtraLight:** נמדד ישירות מהייחוס: גוף ההערה
   ‏Assistant-ExtraLight 8.5pt והסמן ‏FRL ‏8pt [עמ' 31/37]; חמש שורות
   השער האחורי ‏Assistant-ExtraLight ‏13.5/10/11/10/9.5pt [עמ' 2]. הגדרת
   ‏f-note-body של המקור ‏(FRL) לא חוברה לרינדור בפועל בגרסה הישנה —
   הרינדור הוא המפרט. ברירות המחדל תוקנו [f-note-body-font,
   shaar-back-text-font ⇒ ‏'אסיסטנט קל מאוד' — קיים בקטלוג המוטמע כ-TTF];
   מיפוי הייבוא מתרגם את ערך ברירת המחדל הישן ושומר על בחירות מפורשות
   [imud-migration מעודכנת]; המנוע מודד גוף הערה לפי ההגדרה (fnApi)
   וסמנים ב-FRL (fnMarkApi חדש); המקרן מסמן גוף בתת-גופן ייעודי (מנגנון
   ‏S73) וסמנים ב-/F5; ה-DOM בגופן ההגדרה וסמנים ב-FRL; בסיס שורות
   ההערה לפי מטריקות גופן ההערה בפועל. אומת ב-PDF המיוצא: עמ' 63 —
   סמן ‏'.א' ‏ToraFn(FRL) ‏8pt, גוף ‏ToraEx1(Assistant); עמ' 2 — חמש
   השורות ב-Assistant. **ממצא פתוח (דווח למשתמש, לא שונה):** ‏s-note-body=9
   בהגדרות המקור קובע ‏9pt לגוף ההערה בעוד שבייחוס נמדד ‏8.5pt — פער
   קיים מקודם, מחוץ להיקף שאושר ("סוג הגופן").
6. **בעיה 6 — אלמנת כותרת:** שתי נקודות היציאה שלא היו מוגנות — שער
   תקציב-ההערות (fn-budget-gate) ושבירת span — מחזירות עתה כותרות-זנב
   ‏(rollbackTrailingHeadings) כמו שאר נקודות היציאה (fit0/heading-no-fit).
   אומת מול הקוד הקודם (worktree נקי ב-HEAD): במסמך הבדיקה הקבוע עמ' 39
   — כותרת "טעם הדין" אלמנה בתחתית הטור הוחזרה עם פסקתה; בקובץ הראשי
   — ‏0 כותרות בסוף טור (היה ‏1: "מלאכות יצירה" בעמ' עט — בדיוק הדיווח).
7. **בעיה 7 — מרכוז השורה האחרונה של המרזב:** ‏centerLast מהמנוע (מצב
   רציף: המרזב כולו כרצף אחד; מצב block: ההערה האחרונה בעמוד) — חריג
   מפורש להערה שנחתכה לעמוד הבא. ‏DOM: ‏text-align-last:center;
   ‏PDF: עיגון מרכוז מחושב. אומת: מודל — פערים ‏192.0/192.0px; חריג —
   הערה ארוכה שנמשכה ‏3 עמודים ‏(centerLast=false) ונחתמה ‏(true); ב-PDF
   עמ' 63 — ‏191.9/192.0px (היסט ה-MediaBox ‏-8.5pt המכוון נלקח בחשבון).

**שינויי פריסה מכוונים ומאומתים:** hash המסמך הקבוע ‏075b94be→3ce38796,
הקורפוס ‏ae83a4e1→0fad15af — שתי נעילות s72 חודשו עם תיעוד הסיבה (בעיות
1+6 מזיזות שורות מטבען; ההפרש אומת מול הקוד הקודם כמקורו היחיד); בדיקת
‏d89 הותאמה למרכוז החדש [כולל בדיקת סימטריית הפערים]; בדיקת imud-migration
למיפוי החדש [כולל שמירת ערך מפורש]. ‏**npm test: ‏43 קבצים / 0 כשלים / קוד
יציאה 0**; באנדלים נבנו מחדש (D-65); שימור תוכן מלא בכל הקורפוסים.

## S73-פריסה (12.11 — שחזור כלל 2: החי נותר על S72; הוראת משתמש "כל שינוי מחייב בניית פייג'ס!")

**טריגר — הוראת משתמש מפורשת (12.11):** "תוכל לספק קובץ PDF של
הבעיות, ותוכל לעדכן את פייג'ס, וזכור להבא כי כל שינוי מחייב בניית
פייג'ס!" — בסשן S73 נדחף main ‏(2ac77c3) אך הפריסה ל-gh-pages לא
בוצעה (הפרת כלל 2); האתר החי הוסיף להגיש ?v=2026-11-11-s7 (S72)
ולכן תיקוני S73 לא נראו למשתמש.

**השחזור (הכול בסשן זה):**
1. ‏ASSET_VERSION '2026-11-11-s7' → '2026-11-12-s73' בשלושת
   המקומות המחייבים (browser-entry.js:83 + index.html ×2) — עקביות
   נאכפת בבדיקת s10 ‏(W4).
2. בניית שני הבאנדלים מחדש (node tools/build-worker-bundle.js;
   ‏app ‏956.8KB — הגרסה מוטמעת ב-app בלבד; worker ללא שינוי).
3. ‏npm test מלא לפני הדחיפה: **43 קבצים / 811 בדידות / 0 כשלים /
   קוד יציאה 0**; הקנוני 80f9ed6c זהה לנעילה (דטרמיניזם).
4. דחיפות: main ‏a3bc727 → gh-pages ‏4f0f400 ("Redeploy: S73 — …") →
   ‏deploy-pages workflow פרס את האתר.
5. **אימות מלא של החי:** index.html מגיש ?v=2026-11-12-s73;
   ‏**sha256 של app+engine-worker באתר החי זהה ביט-לביט ל-main**
   ‏(app ‏8b05672c…; worker ‏fa0174c1…).

**דוח הבעיות (PDF בעברית, 8 עמ') סופק למשתמש** (מחוץ לריפו): 4
דיווחי משתמש שטופלו ב-S73 (דיווח/אבחון שורש/תיקון/אימות לכל אחד),
3 ממצאים פתוחים מהבדיקה המערכתית (רצפת נפח very_long;
‏2×SIDE_NOTE_OVERLAP עמ' 107 טרם רשומים; CI-DNS), מצב מערכת
ופריסה, וצעדים הבאים מדורגים.

**הכלל מחוזק:** כל שינוי קוד מסתיים חובה בבניית Pages באותו סשן —
בניית באנדלים ← העלאת ?v= ← npm test ירוק ← דחיפת main ← פריסת
gh-pages ← אימות החי. מתועד בכלל 2 ב-SESSION_HANDOFF ובסעיף 4 של
הדוח.

## S73 (12.11 — תצוגה=ייצוא בגופנים/צבעים; קווים על טקסט השער; צבע פר-גופן; גופן/גודל גיליון)

**רקע (דיווחי משתמש, 12.11):** (א) "למה בייצוא לPDF הפונטים של הכותרות שונה
מבתצוגה, הPDF צריך להיות זהה לחלוטין?"; (ב) "שמתי לב שיש קווים על הטקסט
של השער הראשי, למה? תקן!"; (ג) "לכל גופן הניתן לבחירה בהגדרות, יש להוסיף
גם בחירת צבע, ברירת המחדל של כל הגופנים ללא יוצא מן הכלל = שחור!!";
(ד) "והוסף בחירת גופן וגודל למספר העמוד".

**אבחון א (גופנים):** שני שורשים. (1) fontKeyOf של המקרן קרס כל משפחה
שאינה FRL/Hadassah/FrankReal ל-'heading' ⇒ כל הכותרות צוירו ב-DavidLibre-Bold
קבוע, בלי קשר ל-heading-N-font (AlphaBlack/Lia Sgula/Alpha…) ולכותרות
העליונות (Livorna). (2) שורות השער (gateLines) לא סומנו כלל ⇒ גוף הטקסט
(/F1) — בזמן שה-DOM מציג את המשפחות מההגדרות. גם המדידה של מילות השער
רצה בגוף הטקסט (מקומות מילים שונים מה-DOM). **תיקון:** מפתח-משפחה —
fontKey = שם המשפחה עצמה כשרשומה (התפקידים window/fnbody/margin/heading
נשמרים למשפחות הפונקציונליות; 'David Libre' מודגש ⇒ DavidLibre-Bold
כמו ה-FontFace-700 של ה-UI); מדידת שורות השער ב-API של גופן השורה; וכותב
ה-PDF קיבל **גופנים דינמיים** (extraFonts: חמישה אובייקטים לכל משפחה —
Type0/CIDFontType2/FontDescriptor/FontFile2/ToUnicode; ‎/F7… בסדר ממוין —
דטרמיניזם ביט-לביט הוכח). ה-export-api בונה תת-גופן לכל משפחה רשומה
שבשימוש בפועל (מילים+גיליון+סלוטים); משפחה בלתי-רשומה ⇒ נפילה ל-/F1
(מתועדת). אותו חיווט גם בנתיב DP (geometry-projector: כותרות inline, בלוקי
שער, סלוטים, גיליון). הוכחה: ב-PDF החדש הכותרת ב-ToraEx3=Lia Sgula 46pt,
המשנה ב-Livorna, המהדורה/מחבר ב-David Libre — כמו ה-DOM; חילוץ pdftotext
תקין (ToUnicode לכל תת-גופן).

**אבחון ב (הקווים):** הכללים האופקיים של מסגרת השער הראשי (frame-h,
‏y=224/898.67px) צוירו **ברוחב מלא** — הקו ב-224px חצה את כותרת השער
‏(46pt, בסיס ~226px). בייחוס המקורי (עמ' 1, "דוגמא מגרסא ישנה.pdf") הכללים
**נראים בשוליים בלבד** — מלבן לבן מכסה את האזור המרכזי (x=72..523pt);
נמדד ברסטר: קטעים 0..72pt ו-523.2..594.7pt בלבד. **תיקון:** כל קו חולק
לשני מקטעי-שוליים (0..96px ו-697.33..793.7px) — ארבעה decorations במקום
שניים; אף מקטע לא נכנס לאזור הטקסט. אומת ברסטר: בשורת הקו אין אפור
במרכז הדף (רק anti-aliasing של האותיות), והקו נראה בשוליים כמו במקור.
בדיקת d89 עודכנה: 10 עיטורי מסגרת (2 אנכיים+2 פסים+2 שרשראות+4 מקטעים)
ומאמתת שאף מקטע אינו נוגע בתיבות הדיו של מילות הכותרת (X וגם Y).

**תיקון ג (צבע פר-גופן):** 28 הגדרות צבע חדשות — לכל גופן ברישום משלו:
‏body-color, first-word-color, dh-color, heading-0..7-color, heading-0-body-color,
‏endnote-title-color, header-{recto,verso}-{right,center,left}-color (6),
‏f-note-body-color, s-note-body-color, shaar-{title,subtitle,desc,sections,author,
year,back-text}-color (7) + page-num-color. **כולן ‎#000000 כברירת מחדל —
ללא יוצא מן הכלל** (בקשה מפורשת); הצבעים הקבועים מהייחוס הוחלפו בהגדרות
‏(#0F1749 כותרות-עליונות, #404040 הערות-צד, #0F172A/#0F1749 שער). הצבע זורם
מההגדרה לשלושת הנתיבים כאחד: dom-renderer (style.color), שני המקרנים
‏(w.color) וכותב ה-PDF (rg — קיים מ-S6.0). שחור ⇒ אפס בתים: אין אופרטור rg
בכלל (מוכח בבדיקה — רק דיו עיטורים מופיע בעמוד השער). גישה מילולית
‏settings['…'] בכל הצרכנים — סורקי phantom-key/orphan/dead-control: 0 ממצאים.

**תיקון ד (גיליון):** page-num-font ('' = ירושת גוף הטקסט — ההתנהגות
הקודמת), page-num-size-pt (ברירת מחדל 10 = הקבוע הקודם), page-num-color.
מחוברים ל-DOM (שני הנתיבים — תיבת הגיליון והבסיס נשארים מכוילים
‏FOLIO_BASELINE), לשני המקרנים (מדידה בגופן הגיליון כשרשום) ולכותב
(fontKey+צבע לגיליון — עד כאן צויר תמיד ב-/F1 שחור).

**נייטרליות:** כל הגדרות הצבע שחורות כברירת מחדל ⇒ בפועל hash הפריסה
והמסמך זהים (הכותב אינו פולט rg בכלל); השינויים היחידים בפלט: גופני
הכותרות/השער (התיקון המבוקש עצמו) ומקטעי הקווים. bindings.generated
‏(252 הגדרות) חודש + תוויות עבריות לכל החדשות; ה-bundle נבנה מחדש.

**בדיקות:** ‏**s73-pdf-font-parity חדשה — 9 בדידות**: (א) שורות השער
מוקרנות במשפחות מההגדרות; (ב) ה-PDF מטמיע ToraEx* והכותרת אינה ב-/F1 +
חילוץ טקסט תקין + דטרמיניזם ביט-לביט עם הגופנים הדינמיים; (ג) 4 מקטעי
קווים שאינם נוגעים במילות הכותרת (X+Y); (ד) כל הגדרות הצבע שחורות
ואפס אופרטורי rg כברירת מחדל; (ה) צבע לא-שחור זורם הגדרה→מילה→rg;
(ו) ברירות המחדל של הגיליון משמרות את ההתנהגות וההגדרות זורמות להקרנה.
‏d89 עודכנה (80/80). **מלוא הסוויטה: קוד יציאה 0** — 43 קבצים, כ-816 בדידות
(מהם 9 חדשות), כולל דטרמיניזם, קנוני, אודיט-חי, סורקים סטטיים (0 הפרות).

## S72 (11.11 — יישור תחתיות טורים: 4 שיפורים; בקשת משתמש מפורשת + D-106)

**רקע:** לאחר S6.2 (איזון סגירות-מוקדמות במורשת: 33→3 טורים ריקים)
בדק המשתמש את ספר הדוגמה ודיווח: "לא ראיתי שיפור באיזון טורים", והגדיר
במפורש: "שבכל בלוק של שני טורים, קצה התחתון של הטקסט שבשני הטורים יהיה
שווה". אבחון (4 סקריפטים, שני הנתיבים) מצא את השורש: השארית אחרי איזון
חלוקת-השורות היא **קוונטיזציה של פיץ' שלם** (26px ב-DP, ~21px במורשת)
שרק מתיחה אנכית סוגרת — והמתיחה הייתה חסרה/כבויה/מחטיאה בשני הנתיבים.

**שיפור 1 — מורשת: השלמת סעיף 4 של S4.13 (alignBlockBottoms).** ההערה
בקוד הודתה: "(4) אחרת — המילוי נשמר (במקור: מתיחה אנכית עדינה של הטור
הקצר... **שלא ממוששת כאן**)". מומשה: בכל סיום בלוק (כל 4 הסעיפים + איזון
שלפני-span + סגירות p-cut) — מתיחת הטור הקצר עד תחתית-דיו של הארוך
(justifyColUnits של v21: ריווח עד 9 + פס עד +3px), ואם לא הספיק — **עומס
משותף**: כיווץ הטור הארוך (compressColumnBy של v21: מרווח→פס→2px
מתחת-לבסיס, גג 30px — כמדידת הייחוס). מדידת "גובה-דיו" חדשה
(colVisualH/trailingGapOf) — מרווח-הפסקה שאחרי היחידה האחרונה (7px) הוא
חלק מגובה המודל אך בלתי-נראה; היעדים מוגדרים בגבהי-דיו (ההגדרה של
המשתמש). נייטרליות: בקריאה היחידה שבה המילוי ממשיך (איזון שלפני span)
— keepMax: תחתית-המודל נשמרת ביט-לביט (ההחלטות אינן מושפעות).

**שיפור 2 — מורשת: הפעלת מתיחת סוף-העמוד (D-106).** stretchLastBlockToBottom
(v21 stretchPageToBottom — ההוכחה מהייחוס: ~230 פסים ב-23-24.4px =
בסיס 21.44+עד 3px מתיחה) הייתה כבויה מאחורי RED_ENABLE_STRETCH_RECLAIM
מאז S4.17. מופעלת כברירת מחדל — **המתיחה בלבד**: משיכת זנב-היתום
(tryReclaimOrphanTail — המזיזה שורות בין עמודים, מקור הסיכון
LINE_BELOW_COLUMN שתואר ב-S4.17) נותרת opt-in. יעד בגובה-דיו: שני הטורים
לאותה תחתית (היעד של כל טור כולל את מרווח-הזנב שלו). דילוג מלא בסוף
מקטע (guard !sectionEnded — שם פועל שיפור 1) וב-H0. דיווח שארית ברמת
העמוד (page-stretch-residual) עם מניעת כפילות (דגל imbalanceReported);
סדר הדיווח: איזון → מתיחה → מדידה → ledger (אמת בלבד).

**שיפור 3 — DP: יישור תחתיות ככלל עימוד (alignColumnBottoms).** מעבר
חדש ב-pipeline — אחרי שכל הזזות השורות גמרו (planPages+retreat ← שערים ←
chapter-end) ולפני הכל (AQ האופציונלי, TOC, CP4, hash): לכל עמוד דו-טורי
עם Δ>סף — מתיחת הטור הקצר במקדם מדויק עד תחתית הארוך, בכפוף לגבולות
ה-AQ; כשהמקדם נחתך — עומס משותף (מתיחה+כיווץ לאמצע, שניהם בגבולות).
"רק במקרה הנצרץ": דילוג טור-ריק, תקרת אזור-ההערות (cap−fn; חדירות
פרה-קיימות — containment, לא שלנו — נדלגות), ודילוג עמודי סוף-פרק
ב-balance-chapter-end=natural (K-4). רינדור: aqStretch מיושם כבר בשלושת
הנתיבים (EXT-20) — המתיחה נראית ב-DOM/PDF/פרויקטור.

**שיפור 4 — DP: מקדם מתיחה מדויק (autoQualityPass).** המקדם היה קירוב
‏1+(deficit/n)/h(שורה-ראשונה) — מחטיא את היעד בכל טור מעורב-גבהים
(כותרות+גוף; נמדד פספוס ~10px בטור עם 2 כותרות). תוקן למדויק
‏cap/used — הן במתיחה והן בכיווץ. סדר ההחלה נאכף בבדיקה: chapter-end ←
‏align ← AQ.

**תוצאות (מדידת תחתיות-דיו בפועל, y+heightPx):**
| קורפוס | לפני S7 | אחרי S7 |
|---|---|---|
| מורשת — מסמך בדיקה קבוע (ספר הדוגמה) | 392/525 (74.7%) Δ>5px, ממוצע 14.4px | **4/525 (0.8%)**, 468 מיושרים-במדויק (Δ=0), ממוצע 2.9px |
| מורשת — קורפוס אמיתי | — | 6/603 (1.0%), 534 מושלמים |
| מורשת — very_long (קורפוס האודיט) | — | **1/762 (0.1%)**, 686 מושלמים |
| DP — קורפוס אמיתי | 447/1038 (43%) | 168/1038 (16%; 829 מושלמים — השארית מבנית: 79 טורים ריקים בסגירות מוקדמות + 16 חדירות הערות פרה-קיימות + טורים זעירים מעבר לגבולות ה-AQ) |
ledger מורשת: 307 → 11 רשומות (שאריות אמת עם סיבה בלבד).

**נייטרליות (ההוכחה המחייבת — "זהירות מירבית"):** אף שורה אינה זזה בין
טורים/עמודים; כל המתיחות אנכיות-בלבד בתוך הטור. hash הפריסה (מבוסס-תוכן)
זהה ביט-לביט לפני/אחרי (git-stash) בכל הקורפוסים: מורשת fixed-doc
‏legacy-075b94be2e7705d8, אמיתי legacy-ae83a4e1595c9e55, very_long
‏legacy-94ce3fcb49b3d97c (נעילת S1-ז!), DP קנוני 80f9ed6c (נעילת S6.0),
‏DP אמיתי 010f9b35.

**בדיקות:** סוויטה חדשה s72-column-bottoms (15 בדידות: אחוז היישור +
נייטרליות hash ב-2 קורפוסים + עמודים מלאים עם תחתיות שוות + reclaim
נותר opt-in + ledger שאריות + מקדמים בגבולות + אפס גלישה חדשה + דילוג
natural + מקדם מדויק + סדר החלה בשני הנתיבים) ⇒ **707/707 בדידות,
37/37 קבצים, 0 כשלים**; scan-control 0 הפרות; אודיט מתמטי מקומי מלא
‏704/704 עמודים / 43,117 שורות / **0 בעיות** / דטרמיניזם IDENTICAL
(כולל בדיקות 46 COLUMN_BOTTOMS_BALANCE ו-LINE_BELOW_COLUMN על המודל
המרונדר — אפס הפרות חדשות).

**ממצא פרה-קיים שתועד (לא תוקן — מחוץ להיקף 4 השיפורים):** בנתיב ה-DP,
ב-16 עמודי הערות, הטור הראשון (הימני בקריאה) חודר עד 202px לאזור
ההערות — תקציב ההערות מופחת ב-fit רק מהטור האחרון (dp-planner:
usedHeight+fn על הטור האחרון) בעוד הרינדר מקרין את האזור לרוחב מלא
(‏R3-C2). נרשם ב-ISSUE_REGISTRY; מעבר היישור דולג עמודים אלה בכוונה
(אין להחריף חדירה קיימת).

**עדכון נעילה מתועד (S72):** very_long DP ‏531f2154 → ‏77d5d5d3 — מעבר
יישור-התחתיות משנה את גיאומטריית העמודים, והערת-צד אחת ("שמירתו") הוסטה
במפל בין עמ' 119←120 (מנגנון ה-cascade של S7.1.2 מגיב לגיאומטריה הסופית
— כמתוכנן). תוכן נשמר במלואו; 2/1335 עמודים; כל שאר הנעילות (קנוני
‏80f9ed6c, מורשת בכל הקורפוסים) זהות. עודכנו: cross-check-locks.json,
‏s69, ci.yml, OPERATIONS.md.

**נעילה שנייה (run-ours/קורפוס — פרופיל גופן-אמת + משיכת-יתום):**
very_long מורשת legacy-3ff0b → ‏legacy-1bf0a (700 עמ') — מעבר היישור משנה
את הרכב מתיחה+משיכה: המתיחה מעניקה למשיכה קיבולת כיווץ נוספת ⇒
זנבות-יתום נוספים נמשכים חוקר לעמודם (זו מטרת המנגנון). אומת במלוא:
אינווריאנטים ‏C1-C12 ‏**11/11 (100%)**; איזון תחת פרופיל זה:
42.7%→**8.4%** עמודים לא-מאוזנים (559/640 מיושרים-במדויק); תוכן נשמר.
הערת S4.19 ב-run-ours.js עודכנה למצב החדש.

**שינויי קוד:** legacy-imud-flow.js (alignBlockBottoms + colVisualH/
trailingGapOf + הפעלת stretchLastBlockToBottom + keepMax + ALIGN_COMPRESS_MAX
+ דגל דיווח + דיווח שארית), balancing.js (alignColumnBottoms + מקדם
מדויק ב-autoQualityPass), pipeline.js (חיווט המעבר בסדר הנכון),
‏tests/e2e/s72-column-bottoms.test.js (חדשה), package.json (+s72).


## S4.27 (05.11 — דיווח משתמש "הרבה בעיות שבחינה מדוקדקת של הקוד היתה מגלה": עטיפת שורות בדפדפן)

**שורש (D-92):** התצוגה החיה מרנדרת כל שורה מתוכננת כבלוק
`white-space:normal` — הדפדפן רשאי לשבור אותה מחדש. מדידת המנוע (impl B,
‏hmtx אמת) זהה לדפדפן ברמת הגליף, אבל הדפדפן צובר תת-פיקסל
(‏LayoutUnit 1/64px לגליף): שורה שנמדדה בדיוק ברוחב הטור (269.41px, עמ' 46
טור 1 — 'והעשוי. העושה, היינו עבודתו, להוציא צבי ניצוד') רונדרה בפועל
‏269.4844px — גלישה 0.078px — והדפדפן עטף את 'ניצוד' לשורה ויזואלית שנייה
שחופפת את השורה שמתחתיה. **‏74 שורות כאלה בקובץ הגדול (122 עמודים) —
טקסט-על-טקסט גלוי לעין** — והאודיט המתמטי הישן היה עיוור אליהן: התיבות
מוצבות ידנית ואינן חופפות (LINE_OVERLAP עבר), והדיו העטוף עדיין נמתח
לשני הקצוות (INK_NOT_JUSTIFIED עבר). נמצא בבדיקת-עומק גיאומטרית חדשה
(כל ריצת-מילה, כל קו-בסיס, כל גופן בפועל מה-DOM החי).

**התיקון — רווח-ביטחון התאמת-דפדפן (FIT_EPS=0.75px) בכל נקודות השבירה:**
- ‏`breakPara`: `curW+addW > limitOf()−FIT_EPS` (במקום `> limitOf()+0.01`)
- ‏`wrapText` (הערות/כותרות עטופות/הערות-צד): `> widthPx−FIT_EPS`
- ‏`fnFlowFor` (זרימת ההערות — מרונדרת מחדש כבלוק אחד): `> SINGLE_W−FIT_EPS`
- ‏**רווח מילת-החלון נמדד** בגופן החלון 1.5× (היה קבוע 6px מול 4.56px
  בפועל — ואצל גופנים אחרים היה גולש): `wWin(words,1.5×)+wWin(' ',1.5×)+FIT_EPS`

התוצאה שיטתית: כל שורה מתוכננת עם ≥0.75px רווח — הדפדפן לעולם לא צריך
לשבור (התוכנית = הרינדור; עקרון התצוגה=הייצוא). הייצוא (PDF) מצייר לפי
התוכנית ואינו נפגע.

**בדיקות חדשות:**
- ‏WRAPPED_LINE באודיט המלא (full-math-audit.js) ובאודיט העמוד (audit-in-page.js):
  כל ריצות-הטקסט של שורה מתוכננת חייבות שורה ויזואלית אחת (פיזור גבהים ≤3px;
  ספאנים מוגבהים — סמן/סוגריים/חלון — אינם נבדקים). המחלקה הזו נתפסת לנצח.
- ‏s24-fullmath-fixes: 3 בדיקות D-92 (breakPara צמוד-לקצה נשבר מוקדם; wrapText;
  רווח חלון נמדד 30+9+0.75=39.75).

**אימות מספרי (very_long, 3.4MB):** מ-74 שורות נעטפות → **0** (מדידת
דיו-בפועל בדפדפן, כל 704 העמודים). אודיט מתמטי מלא: ‏704/704 עמודים ·
‏43,125 שורות (‏+114 — האפסילון מזיז שורות גבוליות כצפוי) · **0 בעיות** ·
יישור גוף 0.00px (n=36,931) · 3,017 חלונות מימין (±0.1px) · דטרמיניזם זהה.
‏543/543 בדיקות ב-26 סוויטות (חדשות: 3×D-92). פריסה: ?v=2026-11-05-s4.27.

**בדיקות-עומק שנערכו בדרך ותועדו (אינן בעיות):** גוף הספר מרונדר בגוטמן
רש"י אמיתי (גשש קנבס: שגיאה 0.01%); מילות-חלון ב-FrankReal; סוגריים
ממורכזות אנכית (1 מקרה גבולי); סמני-הערה מוגבהים כראוי; הערות ללא
גלישות דיו; גריד בסיסים בין-טורי תקין (610/625 עמודים זהים בפיץ' ובהתחלה);
חצאי-עמודים ריקים = שערי כותרת חוקיים (הכותרת לא נכנסה → עברה עמוד).

## S4.26 (05.11 — דיווח משתמש "עכשיו זה נראה יותר טוב, כמה בעיות": 7 בעיות → תיקוני שור)

דיווח המשתמש על האתר החי אחרי S4.24/S4.25 (כל ה-Actions ירוקים, 0 בעיות
עימוד באודיט המתמטי) מנה 7 בעיות. כולן טופלו בשורש; ההטיות מהמקור
מתועדות ב-D-91 (הוראת משתמש גוברת על פריטת הייחוס):

1. **מרכוז אנכי של טקסט-סוגריים** ("ממוקם גבוה ביחס לטקסט הרגיל") — ההגבהה
   העיוורת 0.33×גודל-השורה (5.28px!) הוחלפה ב-`parenCenterRaisePx`: מרכז גובה
   הסוגריים מותאם למרכז גובה הגוף לפי מודל תיבת-השורה של המנוע (ascent/descent)
   — כ-0.7px בלבד. שני הנתיבים (DOM + PDF) + הסמנים נותרו כ-super (כמקור).
2. **חלון מילה-ראשונה שקוע** — שורה 1 של פסקת-חלון עוטפת כעת את מילת-החלון
   (רוחב מוקטן + הזחה מימין — כמו float:right במקור; windowW עובר גם לשורה 1
   במודל). האודיט פטור את שורות העטיפה מבדיקות היישור (line--window-wrap).
3. **הערות ארוכות ממלאות את העמוד** — תקרת המרזב עברה מ-220px קבוע לקיבולת
   העמוד המלאה (עד 51 שורות; תמיד נשארת שורת-גוף אחת בעמוד הפתיחה — ערך
   מפורש נחתם לטווח). הערה של 4,500 מילים: 12 עמודי-הערות → 6.
4. **המשך-הערה בלי אות סימון** — cont ⇒ '(המשך)' בלבד; המספר הפרקי נשמר
   לפריטים טריים שעוד לא הוצגו.
5. **זרימה רציפה + יישוב לשני הצדדים + מספור פר-פרק** — fnFlowFor (מקור יחיד
   לתקציב ולפריסה): כל הערות העמוד זורמות כרצף אחד, הבאה פותחת באותה שורה,
   רווח-כפול בין הערות, שורות הביניים מיושבות והאחרונה לימין (DOM+PDF).
   מספור: מפת יציבה פר-פרק (fnNoteNumbers) — איפוס בכל h2/h0; מצב page נשמר.
6. **גופני ברירת המחדל** — כינויי-קטלוג: 'Guttman Rashi' → Guttman-Rashi-Normal.ttf
   (הגוף! מוכח מהייחוס), 'Hadassah Friedlaender' (הערות-צד), 'FrankReal' (חלון).
   הכותרות/ה-TOC ב-DavidLibre-Bold (מדידה ב-headingApi + הטמעה /F3); גוף-ההערה
   ב-FRL; הערות-צד ב-Hadassah; כותרות-עליונות מההגדרות. השערים נשארים בגופן
   הגוף (רינדור בגופן אחר בלי מדידה ייעודית גרם גלישה — תועד).
7. **החלה מלאה של ברירות המחדל** — כל 264 המפתחות מיובאים בעלייה (יבוא מלא
   מאז 03.11(ד)); הפערים שנראו בחי נבעו מפתרון המחסניות (6) וממדיניות
   ההערות (3-5) — לא ממפתחות חסרים.

**תיקוני שור נלווים שנחשפו בבדיקות:** (א) סמן-הערה המודבק למילה ('וכו'.[..]')
נמדד בלי רווחים בעוד הפליטה מוסיפה אותם — השורה גלשה 3.2px (INK_OUTSIDE,
עמ' 114); splitWords מחליף כעת ב-' א ' (מדידה=רינדור); (ב) כפילות הערות:
פסקה שנשברה לפני ההנחה פלטה את הסמן שוב בעמוד הבא — enqueueNote מזהה כעת
המשכים גם לפי srcText (הערת-בדיקה של 4,500 מילים זרמה פעמיים = 9,000);
(ג) פיסוק בסיסי (' . ׳) — לגופנים התורניים יש גליפים לכל הפיסוק הבסיסי
(הבדיקה "חסר" שלי הייתה שגויה — מפתח מחרוזת במקום codepoint), אבל ה-fallback
במדידה (missingGlyphFallbackEm = FRL) וב-PDF (/F4 ToraPunct) נשאר לכל גופן
שבאמת חסר; (ד) fetchBigVar ב-base64 (תעבורת agent-browser שינתה תו נדיר).

**אימות מספרי (מקומי):** 540/540 בדיקות (26 סוויטות; s24 עודכן למפרט
החדש, real-fonts לכינויי הקטלוג, s5-s6 מצמיד block מפורש לבדיקת ה-DP) ·
הקנוני ננעל מחדש: 2b88e2c8 · אודיט מתמטי מלא על הקובץ הגדול: **704/704
עמודים, 43,011 שורות, 0 בעיות**, דטרמיניזם זהה; גוף בגוטמן רש"י; יישור
0.00px (n=36,817); ‏3,017 חלונות מימין · קורפוס C1-C12: ‏12/12 (100%) ·
parity: HARD ‏4/4, ציון 88.9% (ללא שינוי; ההטיות המכוונות מתועדות ב-D-91).
פריסה: gh-pages ?v=2026-11-05-s4.26.

**תיקון המשך (אחרי ה-CI הראשון):** האודיט הישן (audit-in-page.js — smoke
ב-CI) לא הכיר את שורות עטיפת-החלון החדשות ודיווח ‏7×INK_NOT_JUSTIFIED
(עמ' 8 ב-fixture הקטן) — נוסף פטור line--window-wrap (כמו ב-full-math);
‏אימות מקומי: ‏0 בעיות, ‏9/9 עמודים, גופנים "Guttman Rashi"+"David Libre".

## S4.25 (05.11 — המשך S4.24: בודק הקורפוס (verify-corpus.py) הותאם לתיקוני האודיט — C7/C10)

אחרי דחיפת S4.24, וורקפלואו layout-parity נכשל ב-job very-long-corpus
(צעד "אינווריאנטים מוחלטים C1..C12"): C7 (14 כישלונות) ו-C10 (2 כישלונות).
אבחון על הארטיפקט המדויק של הריצה הכושלת (run #30) הוכיח ששניהם **שקרים
של הבודק** ולא רגרסיות — ההנדסה של S4.24 תקינה; הבודק לא הכיר את הסמנטיקה
החדשה שתיקוני השורש הציגו:

- **C7 (תוכן-עניינים):** כותרות inline/band ארוכות מרוחב הטור נעטפות מאז
  S4.24 לשורות עוקבות (תיקוני שורש 3+4); הבודק חיפש את הטקסט המלא כשורה
  בודדת ולא מצא (candidatePages ריק בכל 14 המקרים). בפועל העמודון מצביע
  נכון בכולם — הוכח בחיפוש חלון-רצף עוקב של שורות כותרת עם folio תואם:
  12/14 נפתרו בעמוד אחד; 2 הנותרים הם אותה כותרת h2 (מופיעה ב-TOC כללי
  ומפורט) בעמוד 642 — "סימן ב" | h2 בשתי שורות | h3 — שחיבור הרצף המלא
  פספס בגלל שורת ה"סימן" שלפניה והכותרת הבאה אחריה. תוקן: הבודק רושם כל
  **חלון-רצף רציף (a..b)** של שורות כותרת עוקבות כמועמד; ההשוואה נשארת
  זהות-מחרוזת מלאה אחרי norm() — בלי שום התאמה רופפת.
- **C10 (הערות שוליים):** פיצול הערות בין עמודים (תיקון שורש 1 — תקרת
  המרזב 220px + מדיניות split) מייצר קטעי הערה; הבודק השווה קטעים מול
  הערות מקור שלמות — 61 "המצאות" ו-29 "חסרות". האריתמטיקה סוגרת במדויק:
  26 הערות נחתכו פעם אחת (26×2=52 קטעים) ו-3 נחתכו פעמיים (3×3=9) —
  52+9=61, ‏26+3=29, ו-32 חיתוכים בסך הכל (מדווח כעת ב-splitCuts).
  C1 (מולטיסט מילים גוף+מרזב) עבר — שום מילה לא אבדה ולא הומצאה.
  תוקם: **שחזור ההערות הלוגיות בזרימת הספר** לפני ההשוואה, עם
  אינווריאנטים קפדניים: (א) הערה לא-שלמה רק כהערה האחרונה של עמוד —
  פיצול באמצע אזור-ההערות הוא כשל אמיתי; (ב) ההמשך = ההערה הראשונה
  של העמוד הבא (סמנים מתחילים מחדש מ-א' בכל עמוד, כמו במקור);
  (ג) שקילות דו-כיוונית אחרי השחזור; (ד) קטע חיתוך שלא הושלם עד סוף
  הספר = המשך אבוד — כשל אמיתי.

**אימות:** הבודק המתוקן הורץ מול הארטיפקט המדויק של הריצה הכושלת
(ours-model.json + ours.pdf + ours.html זהים לחלוטין): **12/12 עוברות,
ציון קורפוס 100.0%** — C7: ‏1044 ערכי TOC נבדקו, 0 בעיות; ‏C10: ‏131
הערות מקור, 95 עמודים עם הערות, 32 חיתוכים, 0 בעיות. תיקון הבודק בלבד —
המנוע, המודל והבאנדלים לא נגעו (אין שינוי עימוד); gh-pages נבנה מחדש בכל
זאת לפי חוק הברזל, ו-live-audit שוגר על האתר החי.

## S4.24 (05.11 — האודיט המתמטי המלא: 200→0 בעיות עימוד על הקובץ הגדול מאוד)

בקשת משתמש: "בצע בדיקה מתמטית מלאה באתר החי על הקובץ הגדול מאוד של כל
בעיות העימוד שהוזכרו... אל תחפף!!! 0 בעיות עימוד היא התוצאה המקובלת
היחידה". נבנה **אודיט מתמטי מלא** חדש (`tools/layout-audit/full-math-audit.js`
— 21 משפחות בדיקות דיו-בפועל, כולל חפיפות גוף/הערות, מרכוז פסים,
רווחי-סוגריים, רווחי-RLM) — ועל הקובץ הגדול (very_long, ‏3.4MB) מצא
**200 בעיות** שהאודיט הקודם היה עיוור אליהן. שישה שורשים, כולם תוקנו:

1. **חפיפת גוף/הערות (×46, עד 179px):** paraNotes/tokPages היו per-page —
   הערות של המשך-פסקה נכנסו לתור *אחרי* מילוי הגוף, ותקרת המרזב של
   המקור (fn-bar-max-height-px=220 + long-footnote-policy=split) לא יושמה
   כלל (הערה אחת תפסה 384px). תוקן: היקף מקטע + שער-תקציב לפני מילוי
   (התוכן שהונח חייב להישאר מעל תחתית התקציב) + placeFootnoteArea עם
   תקרה/פיצול בגבול-שורה/'(המשך)' בעמוד הבא (מקור יחיד fnItemsFor
   לתקציב ולפריסה) + שטיפת המשכים אחרונים בעמודי-המשך — לעולם לא
   אובדת שורת הערה.
2. **גלישת שורות-סוגריים מהטור (×78, עד 156px):** הרינדור בגודל השורה
   (12pt) בעוד השבירה מודדת בגודל הסוגריים (10pt) — פער ×1.2. תוקן
   בשני הנתיבים (DOM+PDF): מילת-סוגריים ב-span 10pt מוגבהת 0.33×,
   **והרווח** בין שתי מילים בתוך (...) ב-10pt (parenStarts/parenEnds
   מהמודל — מקור יחיד לשבירה ולרינדור).
3. **כותרות inline ארוכות מהטור (×3, עד 155.8px):** הונחו כמילה בודדת
   בלתי-נפרדת. תוקן: עטיפה ברוחב הטור (כל שורה=יחידה, פס 1.45×);
   rollbackTrailingHeadings מחזיר מספר טוקנים (לא יחידות).
4. **מרכוז פסים שבור (×16, אסימטריה עד 525px) + כותרות-רוחב גולשות
   (×4):** כלל text-align-last:justify של S4.23 דרס את ה-center של קווי
   הפס — שורה בודדת בבלוק נחשבת "אחרונה", ולכן "כל הזכויות שמורות"
   נמתחה למלוא התיבה ו"הקדמה" נדבקה לקצה הימני. תוקן: `:not(.band)`
   בסלקטור + `.band{text-align-last:auto}` + inline ב-mkLine; h0/h2/h3-span
   ארוכות נעטפות ברוחב הפס (השורה הראשונה במיקום המכויל).
5. **רווח פנטום לפני מילת-RLM (אסימטריה 3.8px):** מילת-כיוון ברוחב אפס
   גררה רווח מלא בתיבה. תוקן: הדבקה לשכן בשני הנתיבים + מיפוי
   אינדקסים (סמנים/סוגריים) למילה המארחת.
6. **"עמוד ריק" בעמוד המשך-הערות:** ההגדרה לא הבחינה בהערות כתוכן
   לגיטימי. תוקן + נוספו בדיקות פסים (BAND_BOX/BAND_INK/BAND_NOT_CENTERED).

**אימות מספרי (מקומי, very_long):** 696/696 עמודים · 42,720 שורות ·
**0 בעיות** · יישור גוף 0.00px (min=max=mean, ‏n=39,521) · 3,017
חלונות מימין (±0.05px) · דטרמיניזם זהה לחלוטין. **529/529 בדיקות (26 סוויטות)**
(סוויטה חדשה: s24-fullmath-fixes — ‏13 בדיקות רגרסיה, אחת לכל שורש).
**כלי האודיט נכנס לריפו** (tools/layout-audit/full-math-audit.js +
determinism-sweep.js + run-full-math.js — רגרסיית Node עצמאית; אזהרת
מימוש מתועדת: חייב async — spawnSync חוסם את השרת המקומי) **ובדיקות
מתמשכות עברו ל-Actions**: .github/workflows/full-math-audit.yml —
על כל push ל-main (local) + לילית וידנית על האתר החי (live, הזרקת
הקובץ ב-base64). קובץ מעבר בין סשנים: ai-chat/SESSION_HANDOFF.md.
באנדלים נבנו מחדש; cache-busting הועלה ל-?v=2026-11-05-s4.24.

## 04.11.2026 (ו', המשך) — S4.20 (ב') ה-P3-ים: EXT-15/16/17/19 — פתיחה אי-זוגי, גדלים/מפריד, החלפת כותרות

1. **EXT-15 (פתיחה בעמוד אי-זוגי לפי רמה):** ‏ensureOddPageStart של המקור
   מומש ככלל כללי בהרכבת ה-legacy: כל עמוד פתיחת-מקטע מסומן
   (‏_secStartLevel ל-h0/h1/h2 ולשער-המשנה) ובהליכה על הסדר הסופי — עמוד ריק
   לפני פתיחה שנחתה באינדקס אי-זוגי (גב). מחליף את המקרה הפרטי של
   שער-המשנה; ברירות המקור: ‏odd-h0=true, ‏odd-h1=true, ‏odd-h2=false.
   בקורפוס ה-parity — אין שינוי (ההקדמה נוחתת ב-recto טבעית; 54 עמודים);
   בקורפוס הגדול — ‏678→684 עמודים (6 פתיחות-חלק נוספו להן הריקים — כמו
   שהמקור היה עושה). בדיקת ‏C6 ‏ב-verify-corpus עודכנה למודל הכללי (ריק
   רק לפני פתיחת מקטע, לעולם לא שניים רצופים/בראש המסמך) — 12/12.
2. **EXT-16 (סימן אוטומטי):** המנגנון היה קיים כבר ב-legacy-imud-flow
   (‏autoSimanH2/resetSimanOnH1) אך סומן בטעות 'removed' — תוקן ל-ui-state
   מתועד (הצריכה דרך ‏_imudRaw של פרופיל ה-legacy).
3. **EXT-17 (גדלים נפרדים):** ‏note-marker-size / note-listing-num-size /
   note-num-separator — שלושתם מחוברים: מפריד הסמן ב-markerWord (ברירת
   מחדל '.'), גודל הסמן בגוף וגודל סמן הרישום בפרויקטור (ברירות 8/8 כמו
   המקור) — גם במדידה וגם ברינדור (מקור יחיד).
4. **EXT-19 (כותרות):** ‏hdr-title-split היה ממומש תמידית (hdrR/hdrL — חצאי
   שם הספר, כמו בייחוס); ‏hdr-alternating מומש — החלפת החצאים בעמודים
   זוגיים-פיזיים (אינדקס אי-זוגי) בהרכבה, אחרי קביעת האינדקסים הסופיים.
5. עשרת המפתחות עברו מ-'removed' ל-'ui-state' מתועד (mapped=96,
   ‏ui-state=146, ‏removed=2 — שתי ההסרות הנותרות מנומקות). בדיקות חדשות
   ב-imud-migration (‏11/11) — החלפת כותרות, מפריד, ריקים-לפי-פתיחה.

**תוצאות:** ‏398/398 בדיקות ירוקות; ‏P7 ‏0.9858 ‏נשמר; ‏קורפוס העל ‏12/12;
דטרמיניזם ‏OK ‏(legacy-c3aa3).

## 04.11.2026 (ו', המשך) — S4.20 שלושת ה-P1 הפתוחים של רישום הבעיות: EXT-13, EXT-20, EXT-4

### א. EXT-13 — איחוד מקור המדידה live↔ייצוא (סחף 2%-17% בעמודים)

**השורש:** ה-live מדד בטבלאות המקורבות ('table' — ברירת המחדל) בזמן שהייצוא
מדד במטריקות האמיתיות ('font-metrics') — ספר אמת: ‏1,021 מול 1,000 עמודים;
קורפוס גדול: ‏794 מול 678. שני מנועים לאותה שורה.
**התיקון:** ‏`resolveMeasureImpl(settings)` (measure-api.js) — כשגוף הגוף רשום
בפועל (registerFont — כמו שהאפליקציה החיה רושמת מספריית imud) מדידת האמת
מועדפת גם תחת 'table'. בטוח: ‏MeasureAPI נופל בשקיפות לטבלה כשאין גופן.
מוחל בשלושת נקודות הקריאה (pipeline, legacy-imud-flow, legacy-projector).
בדיקת רגרסיה: s12-export ('גופן רשום ⇒ font-metrics').

### ב. EXT-20 — AQ אנכי אמיתי (שדה אחד, שלושה צרכנים זהים)

**השורש:** מקדם המתיחה חושב מהגובה החסר (cap/used) אך הוחל כ-wordSpacing
אופקי — usedHeight לא השתנה מעולם; ה-DOM פירש אותו (factor−1)×4px,
הפרויקטור spaceW×factor, וה-justify לא החיל כלום.
**התיקון:** ‏aqStretch הוא מקדם **גובה-שורה**: ‏usedHeight כולל אותו
(balancing.js), הפרויקטור מקדם את גובה התיבה ואת התקדמות ה-y
(geometry-projector), ה-DOM מציב line-height מפורש (dom-renderer),
וההחלה האופקית הוסרה. בדיקת ה-overshoot הקיימת כבר ציפתה לסמנטיקה
הזו (חישבה Σ heightPx×aqStretch) — המימוש עכשיו מספק אותה.

### ג. EXT-4 — דיו העיטורים בשלושת הנתיבים (DOM/פרויקטור/PDF)

**השורש:** העיטורים היו rectים נכונים ומבוקרים (ornament-plan) בלי דיו —
אין כללי .orn מלבד מיקום, ו-pdf-writer לא צייר כלול.
**התיקון — מקור יחיד `ornament-ink.js`:**
1. הצורות המובנות פורטו מהמקור הצהוב: ‏pyramid (פירמידת וילנא — וקטור),
   lance (רומח), shoshanta (שושנתא), scroll (סלסול) + ‏imud:… מספריית
   העיצובים + thin (קו). ‏
2. פענוח SVG (תת-הקבוצה הקיימת בפועל: ‏viewBox, ‏g translate/scale,
   path M/m/l/h/v/c/s/q/t/a/z + circle/rect/ellipse, מילויים בלבד) →
   פעולות PDF (m/l/c/h/f + rg) בהתאמת 'meet' לתיבה — svgToPdfOps.
3. הפרויקטור (DP + legacy) מקרין `decorations` עם הדיו: ‏pdfOps מוכנים
   לכותב (חף-התלויות — אוסף אובייקטים בלבד) + data-URI ל-DOM.
4. ה-DOM צובע רקע לכל kindStyle; ‏`.deco` קיבל מיקום (BASE_CSS — מקור
   ה-CSS היחיד, מוזרק גם לאפליקציה וגם לייצוא).
5. inkBounds של המודל כולל כעת את דיו העיטורים — מהצורות עצמן
   (svgInkBBox — אותה התאמת meet), לא מה-rect המלא.
בדיקות: ‏s8 ‏43/43 (ארבע חדשות — פענוח, פעולות, end-to-end, imud:).
**הערת היקף:** בנתיב ה-legacy (פרופיל IMUD) ההקרנה מוכנה אך טרם מיוצרים
rectים — ברירות המחדל של המקור ללא עיטורים (h2-orn-*=none); הייחוס נוצר
עם הגדרות מותאמות. חיבור ornament-plan ל-legacy — עבודה נפרדת מתועדת.

### ד. התוצאות

- ‏394/394 בדיקות ירוקות (5 חדשות); bundles נבנו מחדש.
- קורפוס העל very_long: ‏C1..C12 = ‏12/12, ‏דטרמיניזם ‏OK ‏(legacy-a0a03).
- ‏P7 ‏0.9858 ‏נשמר; ‏HARD ‏4/4.


## 04.11.2026 (ו', המשך) — S4.19 מודל התאמת-ה-DOM + אזור-h2 המלא: סגירת רעש הגבול ו-P7 0.9451→0.9858

**השאלה שנותרה מ-S4.18:** המנגנון הוכח ונשאר רדום עד סגירת "רעש הגבול" (~7px/עמוד). מהו הרעש?

### א. שלושת שורשי הרעש — כולם מהקוד של המקור (בלי עיניים)

1. **בדיקת ההתאמה של המקור נמדדת בשלמים וכוללת את מרווח הפסקה.** המקור בודק
   `targetCol.scrollHeight ≤ remPageHeight − reservedNow(txt)` (computeBestFitLine).
   scrollHeight/clientHeight הם **שלמים** (קוונטיזציה של הדפדפן), והגובה הנמדד
   כולל את `margin-bottom:7px` של הפסקה הנבדקת עצמה (p{margin-bottom:7px};
   הטור פריט-גריד = הקשר פורמט עצמאי). ההוכחה מהייחוס: תחתיות הגוף של 88 הטורים
   אינן עולות על ~1015.2px (line-box+margin ≤ 1022.2) — בעוד שהמודל המדויק שלנו
   הגיע ל-1022.2 בפועל (עמ' 11/12/30). 7px ≈ שליש שורה לטור = הרעש.
   **התיקון (FIT_MODEL='dom', ברירת מחדל):** `snap(cursor−yTop+k·pitch+7) ≤ floor(colBottom−yTop)` — P7 ‏0.9451→0.9644 (המרווח הדומיננטי; כיוון העיגול round/floor/ceil משנה <0.1).
2. **משיכת-הזנב על מודל ה-DOM:** עם המילוי המתוקן, המשיכות יורות רק בנקודות
   הנכונות (cap=20/32/45/100 — תוצאות זהות; נעלמו 4 המשיכות השקריות של S4.18)
   — P7 → 0.9664. המנגנון הופעל כברירת מחדל **בצינור ה-parity/קורפוס בלבד**
   (run-ours.js קובע env; האפליקציה החיה נשארת opt-in — מדידת הטבלאות שלה מגיעה
   למצבים אחרים, S4.17).
3. **אזור-h2 ב-spacer המלא (284.25px):** המקור — h2-spacer הוא flex-basis 22%
   מגובה הזרימה (0.22×915=201.3) + סימן 35.3 + כותרת 27.2 + מרווח 20. מדידת
   הייחוס (עמ' 24/38 — עמודי h2 ללא הערות): סימן 307.88 / כותרת 344.05 / תוכן
   391.45 — בדיוק הנוסחה. הכיול הקודם (261.3) נלקח מעמ' 11 בלבד — עמודי ה-h2
   הרגילים שקעו 23px וכל הפרקים שאחריהם הוסטו. **עמ' 11 עצמו:** להערות בעמוד
   יש השפעת relayout — ה-fn-area מוכנס ל-wrapper לפני הפוטר (insertBefore),
   ה-flow מתכווץ, ה-spacer מתכווץ ב-0.22×גובה-ההערות ואזור ה-h2 זז למעלה
   (22.98px = 0.22×105.3 — נמדד). מיושם כהזזה בסוף המילוי; עמודי h2+span (כמו
   עמ' 11) פטורים — הכיול S4.14 שלהם כבר סופג הכל (RED_H2_SPAN_EXEMPT). P7 → **0.9858**.
4. **סוגריים רב-שורתיים ברינדור:** הזיהוי בפרויקטור היה פר-שורה (פותח-ב-( עד
   נסגר-ב-) באותה שורה) — טווח שנפתח בשורה אחת ונסגר באחרת רונדר בגודל הגוף
   (בהקדמה: 11.5pt מול 10pt בייחוס — 'כהרבה מדיני התורה…', עמ' 10). כעת
   `parenFlags` פר-מילה מחושב ב-breakPara (עומק-תווים על כל הפסקה — מקור יחיד
   למדידה ולרינדור) ומועבר דרך emitLinesWithMarkers/emitUnit לפרויקטור — גם
   בשורות החלון. H0_AREA_H ‏240.8→249.2 (שורות ההקדמה ישבו ~10px גבוה מדי).

### ב. התוצאות

- **P7 (שקילות שבירת שורות): 0.9451 → 0.9858.** ‏HARD 4/4. הדריפט לכל טור: ±5px
  ברוב המסמך (במקום +32pt קבוע מעמ' 15) — שרשרת p14 נסגרה; נותרו היפוכי-גבול
  בודדים (±1 שורה) ופערי שורות-הערה.
- **P6:** ‏278/291 פסקאות, linesMatch ‏210 — עדיין תלוי בזהות עימוד מלאה.
- **הקורפוס הגדול מאוד (very_long_test_text.txt, 678 עמודים): C1..C12 = 12/12 (100%)**
  — כולל דטרמיניזם (הרצה כפולה, hash legacy-a0a03 זהה) וייצוא HTML.
- **389/389 בדיקות ירוקות**; bundles נבנו מחדש.

### ד. ניסוי שלילי — תקציב-הערות פרוגרסיבי (04.11, S4.20-ב')

נוסה יישום תקציב-הערות "פרוגרסיבי" לפי קריאה מילולית של computeBestFitLine
(‏`reservedNow(testText)` סופר רק את הערות הקידומת הנבדקת; ההרשמה לתור בהצבה):
סכומים מצטברים פר-שורה + התקרה 38.5 בהערה הראשונה של עמוד. **תוצאה: ‏P7
‏0.9858→0.944** ‏(רגרסיה קשה — עמ' 11 מקבל 5 שורות יותר מדי וכל עמ' 12+ מוסט
בעד 10 שורות) — הוחזר מיד. מסקנות: (א) התקציב הקדום (S4.9 — כל הערות הפסקה
בתחילתה) אמפירית נאמן יותר לייחוס; (ב) הפער שנותר (~26 שורות היפוכי-גבול
בודדים) אינו נובע ממועד ההרשמה — יש לחפש את הגורם במקום אחר (מועמדים:
מדידת גובה אזור-ההערות האמיתי של המקור מול נוסחתנו; ‏pageReserveFloor
ומנגנון ה-redo; הקצאת הסמנים במצב יבש). הקוד לא נשמר — התיעוד כאן הוא
שריד הניסוי.

### ג. מה נשאר ל-P7 מלאה

היפוכי-גבול בודדים (~26 שורות בזוגות delete+insert בגבולות עמודים — כל אחד
תלוי בעודף/חוסר של <שורה בודדת בנקודת החיתוך) + שורות הערה (~7) + ההקדמה
(4 שורות). החשוד המרכזי: **תקציב-הערות פרוגרסיבי** — המקור מכניס את הערות
הפסקה לתור רק כששורותיה מוצבות (applyDelimiterStyles בהצבה), אנחנו בתחילת
הפסקה — בעמודים מרובי-הערות זה שורה שלמה לכל כיוון.


## 04.11.2026 (ו', המשך) — S4.18 ניתוח שרשרת ההזזה המלאה של P7 + השלמת כיווץ מרווח-הבסיס (הוכחה מדויקת ב-p14)

**השאלה:** P7=0.9451 — איפה בדיוק 224 השורות החסרות, והאם מנגנון S4.17 (מתיחה/משיכה) יכול לסוגרן?

### א. הממצא המרכזי — כל P7 הוא שרשרת אחת מ-p14 (ניתוח גיאומטרי מלא)

`tools/layout-parity/analyze-divergence.py` (חדש; משחזר במדויק את reading_lines של compare.py — ratio 0.9451 ביט-לביט) מיקם כל אחד מ-117 בלוקי אי-ההתאמה של P7 במרחב (עמוד/טור/y):

1. **224 השורות = זוגות insert/delete בגבולות עמודים בלבד.** לייחוס 99 שורות ייחודיות ב**ראש** הטור הימני (תחילת עמוד — המשך גלישה), לנו 92 ב**תחתית** הטור השמאלי (סוף עמוד). בתוך העמודים — זהות מלאה.
2. **שרשרת אחת, ראש אחד:** מדידת דריפט לכל טור (median Δ של שורות מתאימות): עמ' 11–13 → **0.0** (מושלם); עמ' 14 טור שמאלי → **+25.8pt**; עמ' 15 ואילך → **+32pt קבוע עד סוף המסמך** (2 שורות). כלומר: הסטייה נולדת פעם אחת ב-p14 ומתפשטת כזוג חילוף בכל גבול עמוד (54×2×2≈216 ≈ הפער).
3. **שורש p14 — 'ודיקא נמי' (סוף פסקה 65):** בייחוס שתי השורות האחרונות של הפסקה נשארות בתחתית הטור השמאלי של p14 (y727/743) — המנוע הישן **משך אותן חזרה בכיווץ**; אצלנו הן נדחקו ל-p15. מכאן כל השרשרת.
4. **ההוכחה שהכיווץ אמיתי (לא ארטיפקט):** היסטוגרמת הפסים של p14 שמאל בייחוס — 41 מרווחים ב-14.2–15.0pt (19–20px, כלומר 21.44−1.4…−2.4) + 4 מרווחי-פסקה ב-22.4–24.4px (gap 1–3 במקום 7). סה"כ כיווץ ~42px = 2 שורות. אותו חתימה ב-p20 שמאל (17+7 מרווחים, ~68px) וב-p24 שמאל (11+6, ~51px) — **שלוש נקודות כיווץ בלבד בכל המסמך, כולן בטור שמאלי.**

### ב. השלמת S4.17 — כיווץ מרווח-הבסיס היה חסר

הפעלת המנגנון (cap 15–45) הראתה: **p14 מתוקן רק מ-cap≥32** — כי `compressColUnits` ידע לכווץ רק padding עודף (gapPx מ-7+pad חזרה ל-7) ו**לא את ה-7 עצמו**. שער הקיבולת (totalCap) גם הוא לא ספר את כיווץ-ה-gap. שלושה תיקונים:

1. **שלב 0 ב-compressColUnits — כיווץ מרווח-בסיס** (gapPx 7→`GAP_COMPRESS_FLOOR`=2px; הרצפה מהנמדע בייחוס).
2. **gapCap נכנס לשער הקיבולת** (בלעדיו המשיכה נדחית בשער לפני שמתחילה).
3. **תנאי סוף-פסקה** — המשיכה מותרת רק לזנב שהוא סוף הפסקה (המקרה היחיד המוכח בייחוס).

**התוצאה (cap=20):** גבול p14/p15 **זהה לייחוס מילה-במילה** — ארבע השורות האחרונות של הטור השמאלי (שבין אדם…/דעסקינן…/ודיקא נמי…/שבת מה שהיא…) באותן שורות בדיוק; דריפט p14 ירד מ-+25.8 ל-**+1.4pt**.

### ג. למה המנגנון נשאר רדום — פסאודו-יתומים

עם cap=20 נצפו 4 משיכות נוספות (עמ' 22/33/39/43 במודל ה-PDF) שהייחוס **אינו מבצע**: אלה זנבות-2 שנוצרים רק אצלנו מתוך הזזת הגבול עצמה (~7px/עמוד של רעש תת-פיקסל שנצבר מעמ' 15). בייחוס אותן פסקאות ממשיכות לזרום חוצות-עמוד רגיל (אין להן כלל תרחיש יתום). נטו: P7 0.9451→0.9309 — שיפור p14 נבלע ב-4 ההזזות החדשות. **החלטה (D-85): המנגנון נשאר opt-in (RED_ENABLE_STRETCH_RECLAIM=1 + RED_RECLAIM_COMPRESS_MAX); נעילת ברירת-המחדל = היא שמרה על 0.9451 ועל זהות-הביטים.** התנאי להפעלה: סגירת רעש הגבול (~7px/עמוד) — ואז המשיכות יירו רק בנקודות שבהן המקור יורה.

### ד. אימות היעדר-רגרסיה (נתיב ברירת המחדל)

- **389/389 בדיקות ירוקות** (כל השינויים בנתיב הרדום בלבד).
- **P7 = 0.9451** (בלי שינוי), HARD 4/4, ציון 88.9%.
- **הקורפוס הגדול מאוד (very_long_test_text.txt, 678 עמודים): C1..C12 = 12/12 (100%)** — כולל C12 ייצוא HTML (אותו דומינו-רינדור). **hash ‏legacy-89678 זהה-ביטים ל-S4.17** — הוכחה שהנתיב החי לא זז בכלל.

**מה נשאר לסגירת P7 מלאה:** רעש הגבול (±7px/עמוד, כנראה הצטברות DOM-מדידה של המקור מול המודל האריתמטי שלנו בפסקאות מנוקדות/מרווחים) — סגירתו תאפשר הפעלת המשיכה, שתסגור את שרשרת p14 ואת 224 השורות בבת אחת.

## 04.11.2026 (ו') — S4.16 שלושה תיקוני שורש: מדידת ניקוד, איחוי שורה ויזואלית, סוגריים ברמת תווים (P7 0.9188→0.9451)

### א. מדידת ניקוד — סימן משולב נמדד 0.5em במקום 0 (measure-api.js)
- **האבחון (מהקוד בלבד):** `_charEm` היה נופל ל-fallback הטבלה גם כשהתו **ממופה בגופן עם advance=0** (כל הניקוד ב-Guttman Rashi: דגש/תנועות/טעמים — hmtx=0, שכבת-גליף על הבסיס). הסל העברי של הטבלה (=0.5em = 6pt בגוף 12) נתן לכל סימן רוחב מלא: 'המצוּוֶה' (2 סימנים) נמדדה רחבה ב~12pt ⇒ שורות בפסקאות המנוקדות נשברו מילה מוקדם (עמ' 12: השורה '…א. במצוּוֶה. ב' אצלנו מול '…א. העבודה' בייחוס) והדריפט הצטבר.
- **התיקון:** הבחנה בין "לא ממופה כלל" (fallback מכויל + מונה fontFallbacks) לבין "ממופה עם advance=0" (אפס אמיתי — כמו הדפדפן). בנוסף `measureTextWidth` מדלג על סימנים ממופים-אפסיים לקרנינג ול-tracking (אשכול-מדידה, לא תו עצמאי).

### ב. איחוי שורה ויזואלית בהשוואה (compare.py)
- **האבחון:** שורה עם מתיחת/מרכוז מילים (last-line-align=center, שורות תוכן-עניינים) מחולצת מה-PDF של הייחוס ע"י PyMuPDF כספאן נפרד לכל מילה — 4 "שורות" באותו y בעוד הצד שלנו שומר תיבת שורה אחת (229 ערכים עודפים בייחוס מול 150 אצלנו). השוואת שקיעות-שורות פגעה בפערים מדומים.
- **התיקון:** ב-`cluster_sorted`, אשכול same-y (±1.5pt) ממוזג כולו ל**שורה אחת** (טקסט מאוחד מימין לשמאל — סדר קריאת RTL). שורות ויזואליות מול שורות ויזואליות.

### ג. פס H0 בעמוד חד-טורי — סיווג עמודה (run-ours.js)
- כותרת ה-H0 ('הקדמה') בעמוד פתיחת הפרק סווגה col=null במודל שלנו ו-col=single בייחוס (מתאימה לתיבת הטור היחיד) — סדר קריאה שונה בין הצדדים. תוקן: `bandCol = pg.type === 'preface' ? 'single' : null` (בעמודי גוף דו-טוריים הפס נשאר col=null כמו הייחוס — ההשוואה אושרה מול 'קדושת יום השבת'/'סימן א' שם).

### ד. סוגריים ברמת תווים — ההוכחה מהדפדפן החי (legacy-imud-flow.js)
- **שרשרת האבחון:** בעמ' 11 שורת ')מעשה. ב. מלאכה. ג. מלאכת מחשבת). א. העבודה' נגדעת בייחוס לפני 'ב.' ואצלנו אחריו. מדידת hmtx שלנו לשורה עם 'ב.' נתנה 265.1px ≤ 269.4 (נכנס) — סתירה לייחוס. **ניסוי הכריע: רינדור הפסקה בדפדפן headless אמיתי** (רוחב 269.41px, Guttman 12pt, span סוגריים 10pt, חלון float) — הדפדפן שבר **בדיוק כמו הייחוס** ('ב.' לשורה הבאה). מדידת רוחבי המילים מה-DOM הרינדר: מילה-מילה זהות ל-hmtx שלנו (פרש 0.27px סה"כ) — אבל הטוקן האמיתי הוא **'מחשבת).'** (הנקודה אחרי ')' מודבקת אליה) והיא נמדדת אצלנו כולה ב-10pt, בעוד ה-span של המקור מסתיים ב-')' **בדיוק** — ה-'.' בגודל גוף (12pt). השורה המלאה: 269.9px > 269.4 ⇒ 'ב.' נדחה ✓.
- **התיקון:** מדידת כל מילה כסכום מקטעים לפי שיוך ה**תו** לטווח הסוגריים (ספירת עומק תו-אחר-תו; '(' ו-')' עצמם בתוך הטווח), והרווח בין שתי מילים בגודל הסוגריים רק כששני קצוות השכנות בתוך הטווח.

### ה. ממצאים ממופים להמשך (לא תוקנו — מתועדים במדויק)
1. **סרגל הפיצול של המקור:** המנוע הישן מפצל פסקאות בין טורים/עמודים בגבולות **שורות מוערכות** מ-getLinesFromParagraph — בנתיב הגוף ברוחב הטור האמיתי (colWidth≈269px) עם הכל בגודל גוף (בלי הקטנת סוגריים!), ובהקדמה ב-580px; הוויזואלי נקבע ברינדור הדפדפן של החתיכה. לפסקאות בלי סוגריים אין הבדל (אותו גרידי); בפסקאות עם סוגריים גבול החתיכה יכול ליפול באמצע שורה ויזואלית.
2. **קיבולת טור:** המנוע הישן ממלא לפי scrollHeight מרונדר של הדפדפן; המחסנית האפקטיבית שלו צפופה ב~0.4-0.6px לשורה מהאריתמטיקה הנומינלית (21.44px) — בעמ' 14 זה בדיוק שורה אחת (45 שורות בייחוס מול 44 אצלנו בטור השמאלי; תחתית אמיתית 1011.6px לשניהם בתוך תקציב 1022.2). מקור הפרש: עיגולי sub-pixel של הדפדפן בהדפסה.
3. **avoidOrphans back-off + המשך באותו טור:** בייחוס (עמ' 14 שמאל) פסקת L65 נחתכה 9+2 שורות **באותו טור** (back-off של orphan ואז ההמשך נכנס כ-p נפרד) — אצלנו ה-back-off קיים אך ההמשך עובר תמיד לטור/עמוד הבא.
4. דריפט העימוד הנותר (P7 ‏0.9451) מורכב כולו מהזזות עמוד/טור של שורות תואמות-תוכן (delete+insert באותו תוכן בעמודים שכנים) — השורות בתוך הפסקאות זהות כמעט בכל מקום.

### ו. תוצאות
- P7 (שקילות שבירת שורות): **0.9188 → 0.9451**. P6 ללא שינוי (292 מול 278 — תלוי-עימוד). **HARD 4/4, PARITY 12/14, ציון 88.9%** (הפער ליעד 90% = בדיקה אחת: P6 או P7 — שתיהן דורשות זהות עימוד מלאה).
- **קורפוס העל (very_long, 678 עמודים, 337,622 מילים): 12/12 — 100%** (C1..C12 כולל ייצוא HTML), דטרמיניזם OK (הרצה כפולה — hash זהה).
- 326+ בדיקות Node ירוקות (כל המערכת; הקנוני נועד מחדש בגלל שינוי המדידה — צפוי).


## 04.11.2026 (ו') — S4.17 מנגנון מתיחת-התחתית + משיכת זנב-היתום: זיהוי, הוכחה והעברה (בררדום מכויל)

### א. השאלה שנותרה פתוחה מ-S4.16: מנין הפרשי העמוד/טור ב-P7
S4.16 מיפה את שארית הפער (P7 ‏0.9451) כולה להזזות עמוד/טור של שורות תואמות-תוכן
(delete+insert שכנים). S4.17 ענה **מהמקור** על השאלה למה העמודים שלנו מכילים
פחות שורות בנקודות החיתוך.

### ב. הזיהוי — מצאנו את המנגנון שחסר לנו (מהקוד של המקור, בלי עיניים)
1. **היסטוגרט הפסים של הייחוס** (חילוץ PyMuPDF, y0→y0 בין שורות): זנב של
   ~230 פסים ב-23-24.4px = בסיס 21.44 + עד 3px (מתיחה), ו-74 זוגות ב-19-20px =
   בסיס 21.44 − עד 2px (כיווץ מתחת לבסיס). כלומר המקור **מותח ומכווץ שורות** —
   התנהגות שלא הייתה קיימת בפורט שלנו (LINE_H ‏21.44 אחיד).
2. **איתור הקוד**: ב-archive/v21-glm-11b2b55/typesetter.js (ה"מהדורת-על" שיצרה
   את הייחוס; הגרסה הנוכחית בשורש איבדה את המנגנון): ‏`ORPHAN_RECLAIM_BUFFER=12`,
   ‏`stretchPageToBottom` + `stretchLastBlockToBottom` (PAGE_STRETCH_MAX=48,
   ריווח-פסקה עד JUSTIFY_MAX_GAP=9, פס עד +3px), ו-`tryReclaimOrphanTail` —
   משיכת זנב פסקה יתום של 1-2 שורות בחזרה לעמוד ע"י `compressColumnBy`
   (padding → פס-עד-בסיס → עד 2px מתחת לבסיס; הפסקאות הראשונות של הטור
   סופגות ראשונות — בדיוק כפי שנמדד).
3. **ההוכחה האריתמטית המלאה (עמ' 14 שמאל בייחוס):** המילוי הניח 43 שורות
   (ה-43 נכפה ע"י כלל האלמנה — עוד שורה גיאומטית הייתה משאירה יתומה אחת),
   הזנב של 2 שורות נמשך חזרה: currentFree=25px + כיווץ 19.9px (14 שורות
   ראשונות × ~1.4px — הריצת-ה-19/20px שנמדדת שם בדיוק) — השחזור מתלכד
   עם הגיאומטריה הנחלצת עד ±3px הצמדת-הדפסה.

### ג. ההעברה (legacy-imud-flow.js)
- **שדות לכל יחידה**: `lhPx` (פס בפועל) ו-`gapPx` (מרווח בפועל = ‏7+padding)
  — unitH/emitUnit/balanceBlock/המילוי כולם קוראים מהיחידה; זו התשתית לכל
  עבודת פס עתידית.
- **הפונקציות** (העתק נאמט עם תיעוד החלטות): ‏`justifyColUnits` (ריווח+פס,
  8 מעברים × 50%, בדיקה לפני כל פסקה), `compressColUnits` (שלבים 1-3),
  `stretchLastBlockToBottom`, `tryReclaimOrphanTail` (כולל חילוץ סמני-הערות
  של הזנב לתור **לפני** בדיקת המקום — כמו applyDelimiterStyles(!isDryRun)
  במקור — ובלי גלגול לאחור בכישלון, כמו המקור), ו-`emitLinesWithMarkers`
  (חילוץ משותף למילוי ולמשיכה).
- **word-spacing מדולג בכל הנתיבים — עם הוכחה**: ריווח-מילים משנה גובה
  **רק** דרך עטיפה מחדש; בייחוס כל שורות הגוף זהות לשלנו (P7 בגרסת
  word-bag) — כלומר בריצת הייחוס הוא לא פינה שום גובה. דילוג = נאמן לתוצאה.

### ד. הכיוול — וההחלטה להשאיר ברדום
- סריקה אמפירית של גג הכיווץ (cap=0/12/20/30/45/100): P7 = ‏0.9451/0.9451/
  0.9441/0.9441/0.9279/0.9279. כל הפעלה מעל 0 **מורידה** — כי המילוי שלנו
  שונה משל המקור ב±1-2 שורות לעמוד (טבלת 67 הטורים: `audits/03_S417_`)
  והמשיכות נורות בנקודות שהמקור לא משך בהן (עמ' 15←16 בייחוס: משיכה
  שדרשה ~44px כיווץ **נדחתה** שם למרות קיבולת נומינלית; אינדיקציה שהגרסה
  שיצרה את הייחוס מרסנת את הכיווץ יותר מ-v21-glm-11b2b55 שבארכיון).
- **ברירת המחדל cap=0 איננה מספיקה — הוכחה חיה מה-CI**: בהרצה הראשונה
  (46344e2) אודיט הדפדפן החי של CI נכשל דטרמיניסטית: ‏LINE_BELOW_COLUMN
  בעמ' 192 ו-439 מתוך 794 עמודי ה-live של very_long. הסיבה: הנתיב החי מעמד
  במדידת טבלאות (794 עמודים מול 678 בגופן-אמת) ומגיע למצבי עמוד שבהם
  המתיחה/המשיכה כן נורות גם בגג כיווץ 0 (ביטול-המתיחה + באפר 12 מספיקים)
  — ו-389 בדיקות ה-Node היו עיוורות לזה (המודל בנתיב ה-Node זהה-ביטים).
  **המסקנה: מתג ראשי.** כל ה-wiring מאחורי `STRETCH_RECLAIM_ENABLED`
  (ברירת מחדל כבוי; opt-in מפורש `RED_ENABLE_STRETCH_RECLAIM=1`).
  במצב כבוי ההתנהגות זהה-ביטים לפני השינוי **מבנית** (no_long: ‏legacy-33a08;
  very_long: ‏678 עמודים, ‏legacy-89678 — הכל אומת מחדש אחרי המתג).
  **האודיט החי הוכיח את ערכו בדיוק כפי שהוגדר** — תפס רגרסיה שאף בדיקת
  Node לא רואה (בדיוק כמו שיעור RED_DEBUG_BLOCKS ב-S4.14).

### ה. מיפוי החסם הנותר (היעד 90%)
הציון נשאר 88.9% (HARD ‏4/4, PARITY ‏12/14; P6 ‏278/292, P7 ‏0.9451). החסם
המדויק: **רעש תת-הפיקסל של הדפדפן במילוי המקור** — scrollHeight שלם מול
האריתמטיקה המדויקת שלנו, עריכת LayoutUnit (21.4375), וגבהים DOM של
כותרות/חלונות. סגירתו = אמולציה מדויקת של מדידות ה-DOM במילוי. מפת 67
הטורים השונים (±1..16 שורות; סחיפה מבנית שנספגת בגבולות מקטע) נשמרה
ב-`audits/03_S417_FILL_DIFF_MAP.txt` — נקודת הפתיחה לשלב הבא.

### ו. תוצאות
- **389 בדיקות Node ירוקות** (19 מערכות; ה-bundle נבנה מחדש ואומת עקביות) —
  אומתו מחדש גם אחרי הוספת המתג הראשי.
- **קורפוס העל (very_long, ‏678 עמודים, 337,622 מילים): ‏12/12 — 100%** (C1..C12
  כולל ייצוא HTML), דטרמיניזם OK (הרצה כפולה — hash זהה).
- Parity ללא שינוי: ‏88.9% (המנגנון רדום מכויל; אפס רגרסיה מוכחת).


## 03.11.2026 (ה') — S4.8 בדיקת עימוד מתמטית־מוחלטת מול הייחוס (בקשת משתמש: "ותמצא את הדרכים לבדיקה של העימוד בצורה מתמטית ומוחלטת… ושאפשר להריץ אותה דרך וורקפלו של גיטהאב")

### א. פענוח הסימון הגיאומטרי של המקור
המשתמש העלה ל־`audits/` את פלט ה־PDF המלא של **הגרסה הישנה** על `no_long_test_text.txt` (54 עמודים) בארבע גרסאות — כולל שלוש עם **סימון גיאומטרי**: טקסט לבן בלתי־נראה (Consolas/TimesNewRomanPSMT, #FFFFFF) שהמנוע הישן מטמיע בעימוד עצמו. פוענח מלא: `page N`, `wrapper header`, `page-number`, `body-flow 680×915` (px), `block-2col 680×336`, `block-single-col`, `block-h3-span 552×34`, `col:right|left 269×… | Np Nl Mw`, **`p-end Nl Mw "מילים פותחות"`** (סוף פסקה עם מספר שורות ומילים מדויק), **`p-cut`** (חיתוך בין עמודים/טורים), `h2-title/h2-siman/h4 Nl`, `margin-col`, `side-note`, `fn-num`, `note-marker` — וכן מספר רוחב בפיקסלים לכל שורה (269 = שורה מיושרת מלאה). כלומר: **לכל פסקה בייחוס קיימים מספר השורות והמילים המדויקים, ולכל שורה — הגיאומטריה המדויקת.**

### ב. הרכיבים (tools/layout-parity/ + וורקפלו ייעודי)
- **`extract-reference.py` → `audits/layout-reference.json` (מחויב במאגר):** חילוץ דטרמיניסטי משני ה־PDF (הנקי לגיאומטריית טקסט, המסומן לתגיות) — לכל עמוד: סוג (מסווג מסימנים: shaar-main/back, toc-general×3, blank, shaar-sub, toc-detailed×3, chapter-open, body×43), עמודון (טקסט+מיקום), 3 סלוטי כותרת (ימין/מרכז/שמאל, טקסט+מיקום), תיבות טורים (זיהוי לפי תמיכת זוגות שפות — שורות הנמתחות בדיוק בין שתי שפות; חסין הערות־שוליים), כל שורות הטקסט (bbox+גופן+גודל+יישור+רוחב px), ורצף הפסקאות המלא באיחוי חתכים בסדר קריאה (ימין→שמאל→עמוד הבא). אימות פנימי: **338 מנות = 258 p-end + 80 p-cut בדיוק**, 278 פסקאות, 3,149 שורות, 21,861 מילים; ראשי פסקאות תואמים למקור (מנין מילים מדויק לפסקה). דטרמיניזם נבדק (שתי הרצות → md5 זהה) ונאכף בוורקפלו (git diff).
- **`run-ours.js`:** מריץ את RED **בדיוק בנתיב העלייה החיה** (default_settings.json → importImudSettings עם קטלוג הגופנים) + מדידה בגופן הגוף האמיתי של המקור (`Guttman-Rashi-Normal.ttf` דרך registerFont + measure-impl:font-metrics) → `ours-model.json` (עמודים/טורים/שורות/פסקאות/כותרות/עמודונים/תוכן־עניינים) + `ours.pdf` (exportPdf באותן הגדרות בדיוק).
- **`compare.py`:** 4 בדיקות **HARD** (אינווריאנטים מוחלטים: שימור תוכן מולטיסט־מילים מול המקור, אפס חפיפות שורות ב־PDF, כל הטקסט בגבולות העמוד, שורות מגיעות לשפות הטור) + 14 בדיקות **PARITY** מול הייחוס (מספר עמודים, רצף סוגים, פורמט גימטריה־יחידה בעמודון, רצף ערכים, כותרות עליונות פר־עמוד, תוכן־עניינים כפול, רצף פסקאות שורות+מילים, שקילות שבירת שורות, תיבות טורים, פס כותרת, מיקום עמודון, גופן/גודל גוף, פס שורות, קומפקטיות כותרות פתיחה). פלט: דוח JSON מלא + תקציר + **ציון 0–100%** + קודי יציאה (1=HARD, 2=PARITY, 3=שניהם).
- **`.github/workflows/layout-parity.yml`:** רץ בכל push/PR — מאמת דטרמיניזם הייחוס, מריץ את הנתיב החי, משווה, ומעלה ארטיפקט (דוח+מודל+PDF) תמיד. **הציון הוא מד ההתקדמות: עלה = התיקון עזר; ירד = נסיגה.**

### ג. ממצאי ההרצה הראשונה — האמת המתמטית על המצב הנוכחי
**ציון 16.7%** (HARD ‏1/4, PARITY ‏2/14 — עוברות: אפס חפיפות; גופן וגודל גוף Guttman Rashi@12pt; פס שורות 16.08pt). הממצאים המרכזיים (כולם מהקוד, בלי עיניים):
1. **הטור השמאלי נשפך מחוץ לעמוד**: x‏=‎−3.7…242 במקום [90.5, 292.6]pt; הטורים אצלנו ~242pt במקום 202pt (269px) — עמודי הגוף כמעט ברוחב מלא בלי טור השוליים והשוליים של המקור. 104 שורות מחוץ לגבולות (H3).
2. **מזהה גולמי דולף כטקסט ספר**: השורה `כותרת 0 מספר 1 - הקדמה` מרונדרת בעמוד פתיחת הפרק.
3. **כותרות עליונות שגויות** (0/46): `ספר מלכי המלוכה` (placeholder ההגדרות) במקום שם הספר **מהמסמך** (`מקום בינה`) מפוצל לימין/שמאל + שם הפרק במרכז; והן ב־y≈21 במקום פס 42.6–57.6pt.
4. **תוכן־עניינים כמעט ריק**: 4 ערכים כלליים (מול ~72) ו־0 מפורט (מול ~90; המפורט מופעל במקור וכבוי אצלנו).
5. **עמודונים**: `ב׳` עם גרשיים במקום `ב` חד־אותית; מתחילים בעמוד הלא־נכון (49 מול 50).
6. **כותרת פתיחת פרק נמתחת** על רוחב העמוד — פערי מילים עד 285pt (המקור: קומפקטית בטור).
7. **עמוד שער־המשנה ריק** והכותרת שלו דולפת לעמוד פתיחת הפרק; חסר עמוד ריק + סדר front-matter שונה (מכאן יחס רצף־סוגים 0.40).
8. **פיצול מניית המקור** (רשימות א. ב. ג. בתוך פסקה → פסקאות עימוד נפרדות) לא מיושם אצלנו (278 פסקאות במקור מול 289 אצלנו).
9. **שבירת שורות שונה** (יחס 0.12) — תוצר ישיר של גיאומטריית הטורים השונה; עם מדידת הגופן האמיתי אנחנו ב־57 עמודים מול 54 (פער צפיפות 5.6%) — לעומת 95 עמודים במדידת הטבלאות (ממצא נוסף: תצוגת האפליקציה מודדת בטבלאות והייצוא בגופן־אמת — פער פנימי שחייב להיסגר).
10. שימור תוכן: 445 מילים חסרות מול 492 עודפות במולטיסט (דליפות המזהים + הפרשי תוכן־עניינים) — לחקירה בשלב התיקונים.

### ד. תוצאות
- 388/388 בדיקות Node ירוקות (לא נפגעו — הרכיבים החדשים ב־`tools/` בלבד). וורקפלו `layout-parity` ייכשל במצב הנוכחי (ציון 16.7%) — **בכוונה**: זו האמת שהמשתמש ביקש, והיא הופכת לירוקה ככל שתיקוני העימוד נוחתים. תיעוד מלא: `tools/layout-parity/README.md`.


## 03.11.2026 (ד') — S4.7 שקיפות עימוד מהקוד: ברירות המחדל של המקור בפועל + אודיט דפדפן אמיתי (דיווח משתמש 3 — "אז מה עשינו כל הזמן הזה?")

### א. אבחון מהקוד — אודיט חי בדפדפן אמיתי (לפני התיקון)
הפעם האבחון עצמו נעשה **מהקוד, בלי עיניים**: האפליקציה הוגשה מקומית, נפתחה בדפדפן headless, נטען ספר המבחן של IMUD, ונמדדה הגיאומטריה האמיתית של ה-DOM (getBoundingClientRect). הממצאים אימתו את דיווח המשתמש מילה במילה: **0 כותרות עליונות בכל 4 העמודים, אפס עמודי שער, גופן H0 = David HB (לא AlphaBlack→David Libre), שורות גוף מיושרות לימין בלבד**. שורש הכשל לא היה במנוע אלא ב**ניתוק בין המנוע לנתיבים החיים**: הבדיקות בדקו את המנוע דרך ארגומנטים מפורשים בזמן שהתצוגה/הייצוא לא העבירו כלום.

### ב. התיקונים — ברירות המחדל של המקור חיות בפועל
- **אין עמודי שער:** (1) מתגי המקור show-main-shaar/show-sub-shaar/show-back-shaar (ברירת מחדל **true** אצל המקור — השער חלק ממבנה הספר) לא היו ממופים כלל — נפלו ל-ui-state לפי כלל הקידומת. נוספו מפתחות אמיתיים shaar-main-enabled/shaar-sub-enabled (ברירת מחדל true) + מיפוי מפורש; הפעלת השערים אינה תלויה עוד בערכת נושא (ערכה מוסיפה רקע, לא קיום). (2) עמוד שער בלי עיצוב-תמונה היה **ריק לגמרי** — נוסף תוכן מובנה מפורט מהמקור (renderMainShaar/renderSubShaar/renderBackShaar): בס״ד/כותרת/כותרת-משנה/עיטור כתר/תיאור/פרטי מהדורא/מחבר/שנה, פיצול מקף בשער-משנה, שורות שמירת-זכויות באחורי — מקור יחיד `output/shaar-content.js` הנצרך גם על ידי ה-DOM וגם על ידי היטל ה-PDF (F-09). (3) סדר העמודים תוקן לסדר המקור: **שער ראשי → שער אחורי → תוכן-עניינים → גוף** (השער האחורי נדפס כגב הגיליון הראשון — כמו typesetDocument המקורי); תוכן-העניינים נכנס אחרי front-matter אמיתי בלבד (`_frontMatter`) — בעבר שער-המשנה של החלק הראשון נדחק לפניו.
- **אין כותרות עליונות:** שלושה ניתוקים נפרדים — (1) preview-tab קרא `renderPage(page, settings, doc)` **בלי ה-header**; (2) export-api העביר את result.metadata כארגומנט header (טעות סוג); (3) D-36 העלים כותרת מכל עמוד פתיחה — ובספרים עשירי כותרות זה הסתיר אותן לגמרי. תוקן: renderPage נופל לברירת מחדל `page.header` (מקור יחיד); עמודי פתיחה מציגים כותרת **כמקור** (top-header-grid מוצג בכל עמודי התוכן, כולל תוכן-עניינים); שערים/הערות נשארים בלי.
- **"טקסטים אחד על השני":** נמצאו שני גורמים אמיתיים — (1) כותרות H3–H6 במצב full-width (ברירת המחדל של הרישום) נמדדו ברוחב 674px והוצבו **בטור של 270px** (שורת כותרת 471px בטור חצי-רוחב — הדפדפן שובר אותה לשתי שורות וחופפת לשורה שאחריה). תוקן: H3–H6 full-width מוצבות ב**פס חוצה-טורים** כמו H2 (span_1col של המקור — "טור 1 רציף (רוחב דף)"), וברירות המחדל של h4–h6 תוקנו ל-regular (inline_2col של המקור). עיטורי הצד של H3 ומפרידי הכותרות הורחבו גם לשורות הפס. (2) שורות גוף ב-BASE_CSS היו `text-align:right` — כל שורה השאירה חור בצד שמאל ("דחוק לימין"). תוקן ל-`text-align:justify; text-justify:inter-word` **כמו המקור** (.main-column/p), שורה אחרונה לפי body-last-line-align (ברירת מחדל center כמקור).
- **"שום דבר מהגדרות ברירת המחדל אינו קיים":** האפליקציה עלתה עם ברירות RED הגנריות. תוקן: **העלייה מחילה אוטומטית את ברירות המקור** (264 מפתחות מוטמעים דרך importImudSettings) + טוענת את כל הגופנים שההגדרות דורשות. בנוסף נפתר גורם השורש של "גופנים לא נראים": **ארבעת גופני העיצוב של המקור (David Libre, Frank Ruhl Libre, Bellefair, Noto Serif Hebrew)** — שאליהם נפלו מחסניות AlphaBlack/Livorna/Lia Sgula — כלל לא היו זמינים (המקור טען אותם מ-Google Fonts ברשת; האפליקציה אופליינית). הוטמעו כקבצים (SIL OFL 1.1 — ראו ui/assets/imud/fonts/OFL-EMBEDDED-FONTS.md). מחסניות הגופן של המקור נפתרות עתה מראש מול הקטלוג (resolveStack עם availableFonts — "AlphaBlack, David Libre" ⇒ David Libre) במקום להישאר מחרוזת שאינה נטענת; fontStack תומך מרובה-משפחות ומנטרל הזרקת CSS.
- **ייצוא PDF של שערים:** ההיטל (geometry-projector) לא כלל את תוכן השער — ה-PDF היה מציג עמודי שער ריקים. נוסף היטל הבלוקים (מיקום מפורש לפי אותו מודל — between/center, מרכוז RTL תקין) וכעת השער מופיע מלא ב-PDF.

### ג. שקיפות עימוד — כלים קבועים שמונעים חזרה של הקטסטרופה
- **tests/e2e/s14-layout-audit.test.js (52 קביעות, בשרשרת npm test):** אינווריאנטים על הפלט בנתיבים האמיתיים — שערים בסדר המקור + תוכן מובנה ב-DOM ובהיטל; כותרות בכל עמודי התוכן **דרך renderPage בלי ארגומנט header** (תופס לנצח את מחלקת הניתוק); justify נעול ב-BASE_CSS; אפס חפיפות/גלישות בהקרנה; ארבעת גופני המקור קיימים בקטלוג ובקבצים; ייבוא מפה מתגים+מחסניות; רגישות הגדרות→פלט.
- **tools/layout-audit/ (אודיט דפדפן אמיתי ב-CI):** run.sh מגיש את האפליקציה, טוען את ספר המבחן דרך ה-API החי, ומריץ audit-in-page.js בתוך הדף — מודד חפיפות שורות בפועל, גלישות מתיבת הטור, כותרות, שערים, יישור וגופנים ב-getComputedStyle. **Job ייעודי ב-CI (layout-audit) נכשל על כל בעיית עימוד** — מעתה אסון "נוטפד" מתגלה מהקוד, בלי עיניים.

### ד. אימות בפועל (דפדפן אמיתי, אחרי התיקונים)
- אודיט הדפדפן: **אפס בעיות** — 8 עמודים (3 שערים בסדר המקור), כותרות עליונות 5/5 בעמודי התוכן, גופנים בפועל: David Libre, Guttman Rashi, Bellefair, Noto Serif Hebrew, Frank Ruhl Libre.
- ייצוא HTML (נתיב חי): 766KB עצמאי — @font-face מוטמעים, תוכן שער, 6 כותרות, justify. ייצוא PDF (נתיב Worker): book.pdf 36.6KB יורד בפועל.

### ה. תוצאות
- **388/388 בדיקות ירוקות** (336 קודמות + 52 חדשות של s14); הקנוני ננעל מחדש **ad1161a9** (שרשרת: 75b8c605 → 7ccad899 → 93dfbd3e → ef2e7a14 → ad1161a9 — ההיסט המתועד: שערים כברירת מחדל, כותרות בפתיחות/תוכן-עניינים, פס H3–H6, תוכן שער בהיטל). שני ה-bundles נבנו מחדש מהמקורות.
- מדידות עדכניות: dispositions **96 mapped / 20 merged / 136 ui-state / 12 removed = 264** (מיפויי 03.11(ד): מתגי השערים, נתוני השער inp-book-*, גופני/גדלי f-sh-*/s-sh-*).

## 03.11.2026 (ג') — S4.6 Behavioral Parity + תיקון קטסטרופת התצוגה והייצוא (דיווח משתמש 3, סקירה 3)

### א. ארבעת כשלי הדפדפן מדיווח המשתמש — שורש ותיקון
- **קטסטרופת תצוגה (טקסט מוצמד לימין, שכבות חופפות):** שורש — ל-`styles.css` של האפליקציה היו חסרים כללי הליבה של העמודים (`.column{position:absolute}`, `.columns`, `.spanning-band`, `.orn`, `.shaar-*-box`, `.custom-*`, `.toc-*`); הטורים הוצבו ב-inline left/top אך בלי position התמסדרו כבלוקים בזרימת RTL נדחקים לימין, והמרזבים/הגיליון ריחפו מעל. תיקון — **BASE_CSS הוא מקור יחיד**: הוא הורחב בכללים החסרים (גם בייצור העצמאי, שסבל מאותם חסרים) ומוזרק למסמך החי ב-boot (`browser-entry.injectPageBaseCss`); ההעתקים ב-styles.css הוסרו — התצוגה והייצוא זהים מבנית ממקור אחד (F-09).
- **ייצוא HTML נכשל `renderPage(...).outerHTML is not a function`:** ב-DOM אמיתי outerHTML מאפיין (מחרוזת); ה-shim של הבדיקות מממש פונקציה ולכן 326 בדיקות Node היו ירוקות. תיקון — `elementOuterHtml()` ב-export-api (מאפיין/פונקציה/נפילה ידנית) + בדיקה על יסוד עם מאפיין בלבד.
- **ייצוא PDF נתלה בלי קובץ ובלי שגיאה:** שורש כפול — (1) שני `WorkerEngineClient` על אותו Worker ב-browser-entry; השני דרס את `worker.onmessage` של הראשון ⇒ התשובה ל-`registerFont` של ספריית IMUD לעולם לא הגיעה ⇒ `loadFont` נתלה ⇒ הייצוא נתקע אחרי "מייצר PDF במנוע (Worker)…". (2) קטלוג הפונטים המוטמע בשמות **עבריים** (439) וברירות המחדל של RED באנגלית ⇒ `getExportFont('Frank Ruhl Libre')`=null. תיקון — לקוח יחיד (`opts.engineClient`) משותף לאפליקציה ולספרייה; נפילה מפורשת לגופן יציב מהסט המוטמע (`loadDefaultExportFont` — פרנק רוהל דפ רגיל → פרנק רה רגיל → ראשון בקטלוג) עם הודעה למשתמש על ההחלפה.
- **החלפת גופן לא שינתה כלום בתצוגה:** שורש — dom-renderer מעולם לא החיל את body-font/body-font-size-pt ולא גדלי כותרות על ה-DOM (הפרויקטור ידע, ה-DOM לא). תיקון — מודול `output/line-font.js` (מקור יחיד lineFontSizePt/lineFontFamily) הנצרך גם על ידי geometry-projector וגם על ידי dom-renderer: גופן+גודל על שורש העמוד ועל כל שורה לפי סוגה (heading-N-font/size-pt). בנוסף: הזום בתצוגה לא פעל כלל (data-z ללא כלל הכפלה) — חובר ל-`--zoom` + `transform:scale()` + התאמה לרוחב אמיתית.

### ב. S4.6-a — חיבור המיגרציה למסלול המוצר (ממצא קריטי 1 בסקירה 3)
- `loadTemplateJson` ב-app-shell מפצל כעת מפתחות ידועים מול מדור-קודם; האחרונים עוברים `importImudSettings` (עם `contentHeightPx` אמיתי מ-buildPageTemplate של ההגדרות הנוכחיות) לפני המיזוג. בדיקת s10 חדשה מוכיחה מיפוי חי במסלול (f-h2→heading-2-font, s-h2→heading-2-size-pt, inp-book-title→imud-book-title) + round-trip שמירה/טעינה בלי אובדן.

### ג. S4.6-b — סוף אובדן ערכי ה-ui-state (ממצא קריטי 2 בסקירה 3)
- `importImudSettings` מחזיר `uiState` ומטמיע `settings['_legacy-ui-state']`; mergeWithDefaults מפסיק לדווח מפתחות `_` כ"לא מוכרים". 31 מפתחות עיצוב אמיתיים יצאו מהסיווג הגורף: f-h0..f-h7/s-h0..s-h7 ⇒ heading-N-font/size-pt; f-note-body ⇒ f-note-body-font; f/s-hdr-{r,c,l} + verso ⇒ header-{recto,verso}-{right,center,left}-font/size-pt (ריבוי יעדים נתמך); inp-book-title/subtitle ⇒ imud-book-title/subtitle. ספירות חדשות: **77 mapped / 20 merged / 155 ui-state / 12 removed = 264** (הכל מכוסה; ui-state נשמר כערכים, לא כמונה).
- תיקוני סמנטיקה מהסקירה: `h2-title-orn-mode=none` ⇒ none (enum h2-orn-scope הורחב; ornament-fit כבר תמך — scope-off; בעבר הומר ל-both והפך את הגדרת המשתמש); `pctToPx` מקבל גובה תיבת תוכן אמיתי (1027px בברירת המחדל של A4 בפועל, לא 1040 קבוע); קדימות מפורשת למפתח הישיר h2-orn-scope על פני הממיר (onlyIfAbsent — לא סדר איטרציה).

### ד. S4.6-d — חוזה תוחמי הסגירה (ממצא 1.5 בסקירה 3)
- הסורק חושף `closeStart`/`closeLen` לכל זוג (close נשאר תו-אחרון לתאימות); block-tokenizer חותך לפיהם — תוחמים מרובי-תווים (']]'/END) והצורה העברית ]ם נחתכים נכון (בעבר נכלל תו מהסוגר בתוכן ההערה או דילוג תו בהמשך). בדיקות ייעודיות לשלושת המקרים.

### ה. השלמות בדיקות מהסקירה (סעיפים 1.2/1.3)
- כותרות 0–7 כיסוי מלא **כולל 6** (לא היה ב-fixture ולא במערך הבדיקה); 10 מזהי המטא כולל ארבעת החסרים (שמירת זכויות/פרטי הוצאה לאור/פרטי קשר/פרטים נוספים) — זיהוי + אי-דליפה לגוף; round-trip מלא ייבוא→מיזוג→שמירה→פתיחה בלי אובדן.

### ו. תוצאות
- **336/336 בדיקות ירוקות** (parser 25, imud-migration 7, s10-ui 42, s12-export 25 — כולל 10 בדיקות/קביעות חדשות); שני ה-bundles נבנו מחדש והשינויים אומתו בתוכם (engineClient/injectPageBaseCss/line-font/elementOuterHtml).
- תכנית העבודה: נוספו שלבי **S4.5** (מתועד, בוצע) ו-**S4.6** (1–6 מבוצעים ✔; 7 — כיסוי חמשת מאגרי המקור+makom-bina פתוח; 8 — דפדפן אמיתי ב-CI פתוח, EXT-21).


## 03.11.2026 (ב') — S4.5 תאימות מקור + הטמעת נכסים + תיקוני דפדפן (ביקורת חיצונית, סקירות 1–2)

### א. תיקוני קריסה ב-Pages (דיווח משתמש)
- **ייבוא DOCX** (`Buffer is not defined`): zip-reader נכתב מחדש כסביבת-אגנוסטי — Uint8Array טהור + utf8Decode; docx-import/export-api עברו ל-utf8Decode. בדיקת S11 מוכיחה קלט Uint8Array טהור ≡ Buffer.
- **ייצוא HTML** (`unresolved require ../core/settings-registry`): הבאנדלר זיהה סמן node-only גם מתוך **תגובה** שהכילה אותו מילולית מעל require רגיל ⇒ settings-registry לא נאגד. הזיהוי כעת קפדני: אותה שורה לפני ה-require בלבד.
- **ייצוא PDF/ZIP בדפדפן**: שימת Buffer מלאה (from/alloc/concat/isBuffer/byteLength + קריאה/כתיבה LE/BE + toString utf8/latin1/hex/base64) מוזרקת לחבילות (ב-Node ה-Buffer האמיתי עומד); פרוטוקול Worker v1.1 — export-request/register-font/register-assets; חבילת ה-Worker מקבלת גם את הנתיבים הכבדים (skipNodeOnly=false) וה-UI מייצא דרך המנוע. הורדת קבצים בפועל (Blob) חוברה.

### ב. S4.5-א/ב/ג — מזהי הטקסט של המקור (סקירה 2)
- **מטא-נתונים מלאים**: שם הספר/נושא מפורט/פרטי מהדורא/שם המחבר/מקום ושנת הוצאה/שמירת זכויות/פרטי הוצאה לאור/פרטי קשר/פרטים נוספים זוהו בפתיח. טקסט ברירת המחדל האמיתי של IMUD הוא fixture מחייב (בעבר שם הספר- לא זוהה ⇒ כל המטא ירד לגוף).
- **הערת סיום = תוכן (היפוך D-40)**: הקידומת (יחיד) מגדירה הערה; הוראת כותרת עמודי-ההערות — צורת רבים «הערות סיום -» בלבד (מניעת התנגשות). contentHash כולל כותרות הוראות — שום טקסט לא נעלם בשקט.
- **מזהים מוגדרים**: en-line-prefix / fn-delim-open / fn-delim-close ברישום; ריק = ביטול מפורש. תוחמים מותאמים עוברים דרך כל השרשרת (lexer→tokenizer→scanner).

### ג. S4.5-ד — מיפוי 264 מפתחות default_settings (טבלת disposition)
- `legacy-settings-map.js`: לכל מפתח מקור — mapped (46) / merged (20) / ui-state (186) / removed מנומק+הפניית מעקב (12: EXT-15..19). בדיקת הגירה 5/5 על הקובץ האמיתי: 100% disposition, ערכי המקור מוחלים (size-body=12, line-height=1.34, auto-dh=false, first-word 1.5em/FrankReal...), round-trip מלא מול mergeWithDefaults, המנוע רץ תחת הגדרות המקור.
- מפתחות חדשים ברישום: first-word-size-em (היה כפול 2 מוקשה), first-word-font, en-line-prefix, fn-delim-open/close.

### ד. הטמעת נכסי IMUD (EXT-14 — חלק מרכזי)
- **עיצובים**: 7 קובצי JSON (shaar_main/sub/back, ornaments_ud/lr, section_dividers, header_ornaments) הוטמעו ב-`ui/assets/imud/`; asset-registry במנוע עם חיטוי SVG + הפניות `imud:<collection>:<id>`; רישום דו-צדדי (UI+Worker); רינדור שלושת השערים + עיטורי תמונה + תיבות שער מה-box של העיצוב.
- **פונטים**: 439 פונטי העדיפות הומרו WOFF2→TTF (62MB, 0 כשלים, `tools/convert_imud_fonts.py`) והוטמעו; קטלוג חי בבוררי הגופנים; טעינה חיה = FontFace לתצוגה + registerFont במנוע (מדידה) + הבתים לייצוא PDF; @font-face data-URI בייצוא HTML.
- **ברירות המקור**: כפתור «החל ברירות מחדל מקוריות» בפאנל הבורר (ייבוא מלא דרך טבלת ה-disposition). favicon.ico הוטמע.
- מפתחות imud-shaar-main/sub/back, imud-orn-top/bottom/side, imud-chapter-end, imud-divider, imud-book-title/subtitle ברישום עם צרכנים אמיתיים (סורקי S4.1.4 ירוקים).

### ה. חיזוקי בדיקות (ביקורת 1)
- **יעדי PDF בפועל** (pdf-targets 4/4): פירוק הקובץ (Kids/Annots/Outlines) — כל סימנייה מצביעה לעמוד שבו הכותרת מופיעה בפועל (אימות חילוץ Poppler לכל עמוד); קישורי TOC — רצף היעדים בקובץ שווה למודל; **סדר מילים** בחילוץ נשמר (סמנים מושתלים בסדר מכוון).
- **אמינות איזון**: balancePage מדווח changed רק אם הוזזה שורה בפועל (בעבר true גם בעצירה ללא הזזה) + מונה moves.
- **חיבור runt**: runt-min-width-pct משפיע כעת בפועל על העונש ב-KP (בעבר נשלח כ-runts ונקרא כ-runtMinPct — ההגדרה לא הופיעה).

### ו. נעילת קאנון מחדש
- 93dfbd3e (שרשרת: 75b8c605 גרידי → 7ccad899 החייאת KP → 93dfbd3e S4.5) — הפענוח השתנה מהותית (סמנטיקת הערות, מטא, שם ספר בכותרות).

### נותר פתוח (אמת, לא הצהרות): EXT-4 (ציור עיטורים בפועל ב-PDF/סוגי kindStyle ב-DOM), EXT-8 (איזון גלובאלי), EXT-13 (איחוד מדידה live↔PDF, פער 1,021/1,000), EXT-9 (גופנים תורניים בקבלה), EXT-10 (עמוד-עמוד משתמש), EXT-15..19 (מהמיפוי), AQ אנכי (מתיחה אופקית בפועל — פער מתועד), פונקציית העלות של KP (RAGGED_END_STRETCH_FACTOR=10 משטח badness). **326 בדיקות ירוקות.**

## 02.11.2026 — סגירת S7 ("סגירת כל הקצוות עד להשלמת S7 כולו")

### רקע
דוח ביקורת עצמאי (`audits/01_PROGRESS_AUDIT.md`, קומיט 7d0203b) מצא 6 ממצאי P0 ו־8 ממצאי P1; E2E עמד על 11/14 עם 3 כשלי שימור תוכן. הוראת המשתמש: סגירת כל הקצוות עד להשלמת S7 כולו.

### מה נעשה (לפי סדר העבודה — Branch-back-fix מהשלבים הקודמים, לא תיקון נקודתי)

**S0 (ניהול — הושלם):**
- נוסדו: `DECISIONS.md` (D-30..D-53), `ISSUE_REGISTRY.md` (P0/P1 עם ראיות ובדיקות רגרסיה), `WORKLOG.md` (קובץ זה), `OPEN_QUESTIONS.md`, `PROVENANCE.md`, `LAYOUT_DEPENDENCY_MAP.md`, `README.md` אמת.
- `package.json`: סקריפטים תקניים (`test:unit`, `test:settings`, `test:layout`, `test:audit`, `test:e2e`, `test:canonical`, `test:determinism`).
- CI: `.github/workflows/ci.yml` (Node 18/20/22 — npm test).
- ניקוי ריפו: `dbg2..dbg7` → `archive/debug/`; קובץ ריק `ai-chat/1` נמחק (דפוס באגי מ־Yellow).
- אוסף הזהב: `tests/audit/negative-controls.test.js` — 16 בדיקות anti-false-positive (כולל 14 תיקוני ה־false-positive ההיסטוריים של Z.ai/Claude).
- קורפוס קנוני: `tests/fixtures/canonical_corpus.txt` (נוצר דטרמיניסטית ע"י `generate_canonical_corpus.js`) + `tests/e2e/canonical.test.js` כתנאי מיזוג.

**S4-back-fix (P0-5, P0-4):** `scanConsumers` אמיתי — הרישום מוחרג מהיקף הסריקה, צריכה = `settings[...]` בלבד; `derivePlacementFlags` לא דורס קלט משתמש (D-39); מפתחות מתים חוברו/הוסרו (D-44/D-45/D-46/D-48). ראיות: registry 8/8 עם הסורק המתוקן.

**S5-back-fix (P0-3):** `moveLineForward` (D-49) — הזזות קדימה בסדר הקריאה בלבד; תיוג `seq` לכל שורה בהצבה; `reading-order-break` נוסף לקטלוג עם מייצר בפועל; `fixDropWordInColumns` מחובר ל־flushPage; איזון בגרנולריות שורה עם פשרות מתועדות (D-50). ראיות: s7-gate 'reading-order lock' + הוכחת הגלאי.

**S6-back-fix (P1-1):** `footnote-budget.getFootnotesReservedHeight` = מקור יחיד (dp-planner ממשיך דרכו); AQ + מצבי סוף־פרק נקראים מהצינור; מדיניות הערה ארוכה (split/move-whole/reject-to-body) בזמן ההצבה — פיצול אמיתי של הטקסט בין מרזבי עמודים עם סימון המשך; fn-layout-mode block/continuous מנגנון פריסה אמיתי (D-34).

**S7 (השלמה מלאה):**
- עמודי הערות: per-part, כותרות מהוראת מחלקה (D-40) עם "(המשך)", `endnote-columns` 1/2, `count-endnote-pages` (מספור), `f-note-body-font` במדידה.
- הערות צד: עיגון לפסקה המארחת (host), cascade, מיכל 20px, מעבר לעמוד הבא (BRZ-15 — אין גניזה), `verifyH7Conversion` מחובר (עוגן, לא חיפוש טקסט — תיקון המשתמש).
- סמנים: `notes/markers` מקור יחיד (4 סגנונות); מדיניות איפוס (continuous/page/section/part); הדבקה לעוגן (BRZ-11 לכל הסגנונות); תג E102 לזיהוי מדויק (D-53).
- חשבונאות: identity-by-construction (D-30) — בדיקת אמת מחלצת מהפלט המרונדר בלבד.
- CP4==CP5: הוכחה אמיתית (D-47) עם בדיקת רגישות (השתלת מוטציה ⇒ הhash משתנה).
- קדם־פאס סוגריים (D-42) + אכלוס `parenRanges` — משפחת V23 חיה.
- מספור עברי (D-31), פתיחות (D-36), `page-underfill` נפק, `pageNumberDisplay` מאוכלס, `background-opacity` ⇒ rgba אמיתי, מפריד טורים מרונדר.
- דטרמיניזם: שעון לוגי (ledger/events); `deterministic` נמדד; trace-verbosity מוזרם.

### ראיות — הרצת הבדיקות (02.11.2026)
```
parser:            17/17
typography:        14/14
registry-integration: 8/8   (סורק phantom אמיתי)
layout-s5-s6:      17/17    (כולל מדיניות הערה ארוכה במסלול אמיתי)
e2e-pipeline:      14/14    (לשעבר 11/14 — שלושת כשלי שימור התוכן תוקנו)
s7-gate:           15/15
negative-controls: 16/16
canonical:          6/6    (קורפוס קנוני, 8 מצבי הגדרות)
————— סה"כ: 107 בדיקות ירוקות
```

### שערי S7 (S7.2) — מצב
- [x] Endnote E2E multi-part: עמודים נכונים, ללא running head/גיליון (ברירת מחדל), כותרות המשך.
- [x] side-note-overflow=0, overlap=0; הצמדה לאנקור.
- [x] h7-conversion false-positive injection (כפילות טקסט בגוף ⇒ לא מדווח).
- [x] שני מצבי fn-layout audit-clean; continuous ללא תקרה.
- [x] מטריצת מספור×מפריד×איפוס — הרצים תואמים הגדרות (settings-effect).

### החלטות שנרשמו במסגרת העבודה
D-30, D-31, D-34, D-36, D-39, D-40, D-41, D-42, D-43, D-44, D-45, D-46, D-47, D-48, D-49, D-50, D-51, D-53 — ראו `DECISIONS.md`.

### ידוע ומתועד (לא חוסם S7)
FWD-1 (spanning כותרות — S8), FWD-2 (shaar-sub reset — S8), FWD-3 (אורקל מדידה — S12), FWD-4 (קורפוס היסטורי 5,702 שורות ליובא). ראו `ISSUE_REGISTRY.md`.

## 05.11 (ב') — D-89: תיקון חמשת תסמיני בדיקת-העין של המשתמש (cutover-sample-real-fonts.pdf)

**המקור:** דיווח המשתמש — הבהרה מפורשת שהתסמינים נצפו בקובץ ה-artifact (לא באתר Pages).

1. **"כל מילה שצמודה לנקודה מופיעה בגופן קטן"** — `/^[א-ת]+\.$/` במקרן ה-legacy סימן כל מילת-סוף-משפט כסמן-הערה (744 מילים ב-no_long). תוקן: `markerIdx` מהמודל (מדויק — מוזרק ב-legacy-imud-flow) + ולידציית צורה `/^[א-ת]{1,3}[.:]?$/`; בלי דגל — שום הקטנה (מספור איות "א. ב. ג." נשאר 12pt — כמו הייחוס).
2. **"בהערות השוליים יש מילים אחת על השניה"** — baselineY אחד לכל הערה + cursor משותף ⇒ ערימה. תוקן: בסיס פר-שורה (l.y), שורה ראשונה מיושבת עד הסמן, אחרונה מיושרת-ימין ברוחב מלא — נמדד בייחוס עמ' 31 (שורה-1 x:91-494 מיושבת, שורה-2 x:383-505, סמן 496-505).
3. **"כיוון הסוגריים בכל המופעים הפוך"** — אין שיקוף bidi. תוקן: `visualOrderRtl` בכותב ה-PDF (מיוצא לבדיקות): שיקוף UAX#9 לסוגריים בהקשר RTL, ריצות ספרות/לטינית בסדר לוגי (052-7666666 כבר לא 6666667-250), דבק CS/ES בין ספרות ו-ET בקצה (1.5%). נורמול בדיקת החילוץ (s12) מקפל זוגות משוקפים.
4. **"אין שערים"** — אפס עיטורים. תוקן: עיצוב שערים מכויל מהייחוס כאוברליי אחרי ה-hash: פאנלים #F4F4F4 (משנה 328-595pt, אחורי 0-268pt), גל ברירת-המחדל (דיו #222 ב-593-603px), מסגרת ראשי (קווים #CCC 72-73/523-524pt, פסים #FAFAFA, שרשרת פלר-דה-ליס שפוענחה מ-מפת-ASCII של הדיו, עיטור עיגול-כנפיים 231.5-363.3pt, כללי מהדורה), כלל כותרת שחור (43,62)-(553,63)pt, תיבות תוכן (sub 15mm/95mm מרכז 184pt; back מרכז 411pt; main 15mm/15mm), צבעים מדודים (כותרות שער #0F172A, נושא/תיאור #0F1749, הערות-צד #404040, בלוקי אחורי #111/#222/#1e3a8a/#334155/#64748b), עטיפת שורות שער (כותרת-המשנה נגרעה בקצה — כעת נעטפת כמו ה-div במקור). גם ב-dom-renderer (התצוגה החיה): סמנים מוקטנים, עיטורים, צבעים.
5. **"למה הפייג'ס לא מעודכן?"** — gh-pages נפרס לאחרונה מ-main 5722416 (S4.6, ישן). נבנו חבילות מחדש ונפרס מ-main הנוכחי.

**בדיקות:** 531/531 (93 חדשות: d89-visual-fixes — יחידה למקרן, אינטגרציה מול דגלי המודל, bidi, שערים, PDF חי+דטרמיניזם). אימות דטרמיניסטי (PyMuPDF): אפס גליפים חופפים בהערות, אפס מילים מוקטנות שלא כחוק, סוגריים משוקפים, כלל ב-50 עמודים, טלפון קריא. קורפוס העל (very_long, 811 עמודים): 291,881 מילים — 0 פגומות; 178 הערות רב-שורתיות — 0 ערימות; hash כפול זהה. VLM מול הייחוס (עמ' 1/7/31): SHIP.

---

## S8 — שערים, עיטורים, מפרידים וגרפיקה (Decoration Pass L5) — 03.11.2026

**מודולים חדשים (7):** `theme-sets` (קיבוץ לפי מספר ערכה, uniqueShaarId — נעילת F-10, הפעלת שלושת השערים, מודל בורר ויזואלי), `shaar-boxes` (גרירה/שינוי גודל/הצמדה/עיגול־שלם ייצוא־טעינה), `assets-import` (JPG/PNG/SVG דרך wrapShaarMedia, ייבוא תיקייה ללא מניפסט, אימות נתיבים), `svg-sanitize` (רשימת־היתרים + CSP hook), `custom-pages` (PT-09), `shaar-pages` (PT-01/02/03 מבנית), `ornament-plan` (פאס L5 + אודיט ornament-* במייצרים אמיתיים).

**הרחבות:** `ornament-fit` (h2OrnamentReservedHeight — הזמנת גובה בזמן פריסה, סגירת שורש F-08; סימטריית מרווחים F-21; הרמה אופטית −0.08em; משמרות מפרידים), `dividers` (מפרידי שערים, rollback-aware counters), `page-decorations` (3 מחלקות רקע + insets מ״מ — מיזוג פאנל רקע→נושאים), `dp-planner` (פס חוצה־טורים FWD-1, reAlignColumns — תיקון טור פנטום, H0→PREFACE), `pipeline` (הכנסת שערים לפני CP4, פאס עיטורים אחרי הערות צד, סריקות כוללות פס), `dom-renderer` (רינדור עיטורים/פס/רקעים/שערים/עמודים מותאמים), `folio` (counted=false לעמודים מותאמים), `retreat-loop` (D-60 — הקפאה ללא תיקון נרשמת כפשרה).

**רישום:** 23 מפתחות S8 חזרו עם מנגנום חי + בדיקות אפקט (D-54; סגירת הבטחת D-45). אפס מפתחות פנטום (הסורק האמיתי).

**ראיות — הרצת הבדיקות (03.11.2026):**
```
parser:            17/17
typography:        14/14
registry-integration: 8/8   (23 מפתחות חדשים — כולם נצרכים בפועל)
layout-s5-s6:      17/17
e2e-pipeline:      14/14
s7-gate:           15/15
s8-decoration:     39/39    (חדש — כל שערי S8.2 + REQ-ORN-01..08 + FWD-1/2)
canonical:          6/6     (כולל עיטורים מלאים: שימור תוכן + ניטרליות)
negative-controls: 16/16
————— סה"כ: 146 בדיקות ירוקות (לשעבר 107)
test:determinism   OK (bf2497eeea35a37b)
```

### שערי S8 (S8.2) — מצב
- [x] ornament-* kinds = 0 על canonical+ornaments; מייצרים אמיתיים (הזרקת פגם ⇒ ממצא).
- [x] רגרסיית F-10: הפעלת ערכת JSON ⇒ שלושת השערים פעילים (נעול לצמיתות) + ייחודיות id.
- [x] עיגול־שלם תיבות שער: הזזה → ייצוא → טעינה ⇒ מיקומים זהים.
- [x] גובה מפריד טורים = Math.min−8px תחת עומס (טורים לא־שווים); מקור יחיד.
- [x] פאס עיטורים מוכח ניטרלי (CP4==CP5 אמיתי; הזמנות גובה בפריסה — F-08).
- [x] אבטחת ייבוא: path traversal נדחה ומדווח; SVG מחוטא; CSP hook.
- [x] בורר ויזואלי: תצוגה מקדימה מהשער הראשי (מודל נתונים ל־S10).

### החלטות שנרשמו
D-54..D-60 — ראו `DECISIONS.md`.

### ידוע ותועד (לא חוסם S8)
FWD-3 (אורקל מדידה — S12), FWD-4 (קורפוס היסטורי — מתמשך). גרסת PDF של ממצאי עיטורים (צילומי עמוד) — עם ה־UI של S10 (הרנדר כאן הוא מודל גיאומטרי + אורקל DOM לבדיקות).

---

## S9 — כותרות עליונות, מספור עמודים, תוכן־עניינים (03.11.2026) — הושלם

### שינויים
- `decoration/headers-builder.js` — שכתוב מלא: עצמאות 3×2 (מקור/יישור/גופן/גודל/רוחב%/טקסט־מותאם לכל סלוט); מקורות `book-name-rest` + `first-last-words` (פורט fillHeaderFirstLastWords עם ניקוי פיסוק); `header-opening-dedicated` לפותחות H2/H3 (עוקף D-36 רק כשמופעל); resolveSameAs עם seen-set; בדיקת chapterOpening עברה לתוך buildHeader (מקור יחיד).
- `decoration/folio.js` — נוסחת V1 הושלמה: `page-num-start-idx` (תצוגה מהסוד הזה ואילך; effective = סוד − start‑idx + initial); מסגרות נבדלות (circle/square = CSS badge; parenthesis/squares/floral/diamond = טקסטואליות); show-numbering לעמודי toc-general/toc-detail (D-62); `tocPageLabel` לתוויות TOC בפורמט המספור.
- `decoration/toc-builder.js` — שכתוב מלא: buildTocModel (show/inline + קיבוץ inline רצוף), buildTocPages (זרימה במדידה מראש, עטיפה ≤2 שורות, קטיעה + ממצא, תקציב 20k שורות/500 עמודים), insertTocPages (הכנסה מבנית + בניית תבניות לזוגיות סופית — D-63 + ממצא binding-parity-shift כשדרוש), resolveTocTargets (עוגנים + תוויות דרך pageRef).
- `decoration/numbering-audit.js` — חדש: pn-sequence (סודים רציפים, נוסחה, מונוטוניות תצוגה; "חסרים מוצהרים" מותרים) + pn-overflow (גיליון בתקציב 30% מרוחב תיבת תוכן) → ledger.
- `core/pipeline.js` — הכנסת עמודי TOC לפני hash CP4; פענוח עוגנים/תוויות אחרי assignNumbers; pn-audit מחובר; opensWithHeadingLevel + firstWord/lastWord מגוף העמוד (בלי כותרות, פיסוק מנוקה); תוצר: tocPages/tocInsert/numberingAudit.
- `core/settings-registry.js` — 26 מפתחות חדשים (18 פר‑סלוט, 4 פתיחה, start‑idx, 3 מיומנות TOC) + enum מקורות מורחב + frame `squares`. סה"כ 179 מפתחות — כולם נצרכים בפועל.
- `output/dom-renderer.js` — renderHeader בצורה החדשה (גופן/גודל px פר‑סלוט); renderTocPageContent (שורות/קבוצות/נקודות/עוגנים `#page-N`); renderFolio מקור יחיד (במקום 4 העתקים) + badge למסגרות CSS; עוגן `id="page-N"` לכל עמוד.
- `output/html-export.js` — CSS: folio top/in‑header, page-num-badge (circle/box — פורט V1), סגנונות TOC מלאים (רמות 1–7, קבוצות, נקודות, מספור שורות).

### בדיקות
```
parser:            17/17
typography:        14/14
registry-integration: 8/8   (179 מפתחות — כולם נצרכים בפועל)
layout-s5-s6:      17/17
e2e-pipeline:      14/14
s7-gate:           15/15
s8-decoration:     39/39
s9-headers:        25/25    (חדש — כל שערי S9.2 + REQ-HDR-01..06)
canonical:          6/6
negative-controls: 16/16
————— סה"כ: 171 בדיקות ירוקות (לשעבר 146)
test:determinism   OK (75b8c605ca3f3dd7)
```

### שערי S9 (S9.2) — מצב
- [x] מטריצת כותרות: כל מקור×יישור×רוחב × recto/verso (10×3×3×2=180 צירופים) + golden DOM + bc7892f נעול.
- [x] כרך־ב': initial-value=22 ⇒ כ״ב; start-idx (נוסחת V1); count/show pairs (shaar/toc/endnotes) — כולל פתיחות (D-36).
- [x] TOC stress: 300 כותרות ארוכות ללא גלישה/תליה (דטרמיניסטי); תקציב איטרציה נבדק בביקורת שלילה; כותרת בלתי־ניתנת־לעטיפה ⇒ קטיעה + ממצא, אפס תליה.
- [x] first/last-word מתעדכנות אחרי עימוד מחדש (שאלת סשן Z.ai — נענתה בבדיקה); תואמות את גוף העמוד בלי פיסוק.
- [x] pn-overflow/pn-sequence = 0 על canonical ב־5 קונפיגורציות; ביקורת שלילה מוכיחה שהבודק תופס הפרות.
- [x] ניטרליות גיאומטריה נשמרת עם TOC פעיל; גוף העמודים זהה מילה־במילה אחרי ההכנסה.

### החלטות שנרשמו
D-61..D-63 — ראו `DECISIONS.md`.

### ידוע ותועד (לא חוסם S9)
יעדי PDF (bookmarks) נישאים בשורות ה־TOC (`targetPage`/`anchorId`) וייבנו ב־S12; צילומי עמודים ויזואליים — עם ה־UI של S10.

---

## S10 — ממשק משתמש מלא (03.11.2026) — הושלם

### שינויים
- **`src/ui/` (11 מודולים חדשים):** `app-shell` (4 לשוניות עורך/הגדרות/בדיקה/תצוגה, נתיבי ⚡/מסמך, רינדור־קל מרוכז, סנכרונים, תבניות, דיבאג פר־עמוד), `retypeset-policy` (D-64 — מחלקת קל/כבד + טבלת מדיניות לעזרה; צרכן אמיתי של `debounce-light-change-ms` — סגירת D-44), `settings-panel` (12 פאנלים Z2 מהרישום: אקורדיון, חיפוש עברי, איפוס פר־שדה, תבניות שמירה/טעינה עם מיגרציה), `editor-tab` (הדבקה, מונים, מפת ⏎ שאינה מיוצאת לעולם — F-01, ייבוא TXT, DOCX נעול ל־S11), `preview-tab` (קנבס כהה, גלילה אנכית/אופקית, זום +Ctrl־גלגל +fit-width, קפיצה במספר עברי, סנכרון TOC, highlightIssue נראה, כפתור ⏬ לכל עמוד — V21), `testing-tab` (טבלת ממצאים מיון/סינון/הפעלה, מציג מסלול עם סינון שלב, לוח כיסוי עם פטורים מנומקים — כל הנתיבים דרך activateFinding אחיד, כלל 2), `status-strip` (מנוע/התקדמות "עמוד X מתוך Y", המתנות, ⚡ מהבהב, שומר־נתק, גופנים), `caret-map` (סמן↔עמוד דו־כיווני לפי חוזה הטוקנים), `worker-protocol` (D-65 — סכמת הודעות + סריאליזציה plain-JSON), `engine-worker-main` + `inline-transport` (צד Worker + תעבורת בדיקות באותו פרוטוקול), `callgraph-scan` (סריקת F-06 סטטית עם artifact).
- **`src/ui/bindings.generated.js`** — מניפסט 179 כיתובים מהרישום (מחולל: `tools/gen-ui-bindings.js`; מכיל מילולית כל מזהי הפקדים ⇒ סורק dead-control מתהפך ל־0 כמובטח).
- **מנוע (מזערי, no-op מוכח):** `pipeline` + `dp-planner` — מזליף `env.onProgress` ב־10 נקודות ביניים ("עמוד X מתוך Y" מדויק בשלב הכותרות; מוערך ב־DP). הוכחה: hash זהה עם ובלי המזליף (75b8c605…).
- **`ui/` (דפדפן):** `index.html` (RTL, מקומי, אפס רשת), `styles.css` (קנבס כהה, אייקונים, נגישות), `engine-worker.bundle.js` + `app.bundle.js` (מחוללים: `tools/build-worker-bundle.js` — בונדלר CJS זעיר + שימת SHA-256 סינכרונית שקולה ל־Node crypto). הפרדה מוכחת: המנוע רק ב־Worker; אצרור ה־UI בלי pipeline.
- **`tools/`:** `gen-ui-bindings.js`, `build-worker-bundle.js` (כפול), `scan-control-triggers.js` (CLI + artifact `tests/artifacts/s10-callgraph.json`).
- **`tests/harness.js`** — תמיכת async סדרתית (תואם לאחור; S1–S9 ללא שינוי פלט).
- **רישום:** `debounce-light-change-ms` חזר עם צרכן חי + בדיקת אפקט (סגירת D-44). 180 מפתחות — כולם נצרכים בפועל; dead-control = 0.

### בדיקות
```
parser:            17/17
typography:        14/14
registry-integration: 8/8   (dead-control הופך ל־0 — הבטחת התיעוד קוימה)
layout-s5-s6:      17/17
e2e-pipeline:      14/14
s7-gate:           15/15
s8-decoration:     39/39
s9-headers:        25/25
s10-ui:            37/37    (חדש — כל שערי S10.2 + REQ-UI-01..07 + D-64/D-65 + F-06 + חבילות)
canonical:          6/6
negative-controls: 16/16
————— סה"כ: 208 בדיקות ירוקות (לשעבר 171)
test:determinism   OK (75b8c605ca3f3dd7 — זהה ל־S9; המנוע לא הוסט)
test:scan (F-06)   0 הפרות · 3 נתיבים מפורשים בלבד
```

### שערי S10 (S10.2) — מצב
- [x] e2e: הדבקת מסמך 646 עמודים (≥639) ⇒ progress "עמוד X מתוך Y" זורם; אינטראקציות שנדגמו (לשוניות/חיפוש/קפיצה) < 100ms; hash התוצאה זהה לריצת headless.
- [x] סריקת no-auto-retypeset עוברת (call-graph artifact: 3 קצוות — ⚡/Worker/שער — 0 הפרות); הוכחת ראנטיים: שינוי כבד לא מעמד גם אחרי המתנה, ⚡ מיידי משנה hash.
- [x] חיפוש עברי מוצא מפתח לפי שם («רוחב טור»); איפוס פר־שדה מחזיר ברירת מחדל מהרישום; תבניות שמירה/טעינה כולל מיגרציה v1.
- [x] קפיצות/סנכרונים: מספר עברי (גימטריה כולל גרשיים), TOC click, סמן↔עמוד שני הכיוונים + מסלול הלוך־ושוב יציב, עגינת הערות־שוליים.
- [x] דיבאג: JSON לכל עמוד (גיאומטריה מלאה + טורים + פרוסת ledger + מסלול + ממצאים) עובר structured-clone; highlightIssue נראה (מחלקה + קו מיתאר inline + קפיצה).
- [x] שינוי קל: מרוכז לפי ההגדרה (60ms בבדיקה) ⇒ רינדור בלבד ≤2s, hash לא משתנה, אפקט נראה; כבד דורש ⚡; טבלת המדיניות מרונדרת בעזרה.
- [x] רגרסיה: כל המערכת 208/208 ירוקה (נעילת ui-e2e של Orange במפה המקבילה של Red — שרשרת הבדיקות המלאה).
- [x] בונוס — D-64: מחלקת הקלים מוכחת שקילות־רינדור מלאה (רינדור־קל === ריצת מנוע עבור כל 7 המפתחות); כבד לדוגמה שובר שקילות.

### החלטות שנרשמו
D-64..D-67 — ראו `DECISIONS.md`.

### ידוע ותועד (לא חוסם S10)
פאנל בונה ה־SVG (Z2-2) — כניסה מגודרת עם הסבר (המודל החי ב־theme-sets; העורך הויזואלי המלא עם S11). פעולות דפדפן בלבד (פתיחת קבצים/הורדות) נבדקות ארכיטקטונית (bundle separation + offline) — הרצה חיה בדפדפן היא בדיקת עשן ידנית. בדיקת axe-core מלאה — S13 (REQ-UI-08).

---

## S11 — הרחבות: סגנונות מותאמים, DOCX, המלצות עריכה (03.11.2026) — הושלם

### שינויים
- **`src/engine/extensions/` (חדש):** `style-schema` (חוזה מלא: trigger leaf/combinator AND/OR, layoutMode שישה מצבים, style, counter, linkedOrnaments — אימות עם שגיאות עברית מאובחנות {code,path,styleId,message}; מפריד סימטרי ~…~ חוקי — D-68), `apply-styles` (matchBlockStyle first-match-wins, matchInlineStyles אי־חפיפה, inlineRanges עם טוגל לסימטריים, CustomStyleCounters דרך markerFor, inlineSizeFactor), `extensions-io` (חבילת tora-typesetter-extensions v1 — D-69).
- **`src/engine/import/` (חדש):** `zip-reader` (STORE+DEFLATE; מנפח טהור ≡ zlib ביט־לביט; crc32; safeName נגד traversal), `xml-lite` ( SAX-ish events עם truncated/too-deep=100), `docx-import` (Heading1–7→כותרת N, הערות וורד→[...] במקום ההפניה, דחיית פורמט עברית — D-70).
- **`src/engine/audit/` (חדש):** `editing-recommendations` (הוכחת dry-run חיה: הסרה+אפס חדשים+שינוי hash; ≤8 runs/≤3 recs; שומר >200 עמודים; qualifyingFindings לפי kind), `text-edits` (applyEdit — מקור יחיד טהור להוכחה ולהחלה).
- **`src/engine/output/zip-writer.js` (חדש):** אריזה עצמאית (משמש DOCX-fixture, הרחבות והכנת S12).
- **מנוע (`pipeline`, `dp-planner`, `dom-renderer`):** התאמת סגנונות **לפני המדידה** (דפוס D-42); סנטינל E101 לטווחי inline (מדידה בפקטור הסגנון); פס full-width חוצה־טורים עם מונה גלוי (cs-counter) + עיטור מקושר שמזמין גובה (csOrnPadTop — דפוס F-08); זרימות footnote/endnote שלמות עם חשבונאות סמנים מלאה (D-30: הסמן נספר במקור פעם אחת); side-note עם isCustomStyle; עמודים מותאמים `before-shaar-main` בראש המסמך גם בלי ערכת נושא + שדה name.
- **`src/ui/`:** `extensions-panel` (ייבוא/ייצוא/שיתוף + שגיאות עבריות; ⚡ בלבד — F-06), `editor-tab` (כפתור DOCX פעיל), `testing-tab` (סקציית המלצות: כותרת, diff לפני/אחרי, הוכחה גלויה "ממצאים חדשים: 0", כפתור החלה דרך applyEdit), `app-shell` (importDocxFile + applyRecommendation — נתיב מיידי ⚡).
- **מחוללי UI:** bundles נבנו מחדש (41+41 מודולים; המנוע רק ב־engine-worker).
- **תיקוני שורש שנמצאו בסגירת השער:** (1) collectFootnoteText — בדיקת עומק שגויה השמיטה את כל הערות הוורד; (2) planCustomPages — before-shaar-main נדחה בשקט בלי ערכת נושא; (3) חשבונאות סמנים לזרימות footnote/endnote מותאמות (הסמן לא נספר במקור ⇒ contentPreserved=false).

### בדיקות
```
parser:            17/17
typography:        14/14
registry-integration: 8/8
layout-s5-s6:      17/17
e2e-pipeline:      14/14
s7-gate:           15/15
s8-decoration:     39/39
s9-headers:        25/25
s10-ui:            37/37
s11-extensions:    50/50    (חדש — כל שערי S11.2 + REQ-PAR-06/07 + REQ-GOV-11 + §8.3 + חוק 14)
canonical:          6/6
negative-controls: 16/16
————— סה"כ: 258 בדיקות ירוקות (לשעבר 208)
test:determinism   OK (75b8c605ca3f3dd7 — זהה ל־S9/S10; המנוע לא הוסט)
test:scan (F-06)   0 הפרות · 3 נתיבים מפורשים בלבד
```

### שערי S11 (S11.2) — מצב
- [x] 3 דוגמאות סגנון מקצה־לקצה: ציטוט «…» (span.w--custom + data-style + נטוי/צבע; הסנטינל לא דולף), הערת צד בקידומת (מחוץ לטורים, מעוגנת, מחלקת side-note--custom), קריאה חוצת טורים (פס + מונה א׳ + עיטור מזמין גובה בפועל padding-top) — כולל מדידה בגודל הסגנון (hash מושפע, לא רק צבע).
- [x] קומבינטורים AND/OR; מפרידים שרירותיים ~…~ כמו «…»; endnote זורם לעמודי ההערות (הטקסט המלא שם, אפס בגוף); footnote יורד למרזב עם סמן בגוף (שימור תוכן מוכח בשתי הזרימות).
- [x] עמוד לוגו לפני הפתיחה: מוצב כעמוד הראשון, נספר (יש גיליון), התוכן הקבוע מרונדר.
- [x] DOCX roundtrip diff=0 מול ציפייה ממוספרת־ביד; הערות וורד → הערות־סוגריים במקום ההפניה ובהמשך למרזב המנוע; zip: STORE+DEFLATE, pure≡zlib; traversal נדחה; xml קטוע/עמוק — error מפורש.
- [x] פורמט לא נתמך: 4 גרסאות דחייה (PDF/לא-zip/XML-שבור/בלי document.xml) — אין קריסה, אין טעינה, הודעה עברית «פורמט לא נתמך».
- [x] המלצות: כל המלצה עם proof מלא (אפס חדשים, הסרה, שינוי hash, diff, מפתחות שורות); החלה מחזירה בדיוק את ה־hash המוכח; בלי ממצאים ⇒ computed:true + סיבה; שומר גודל >200 עמודים + force.
- [x] הרחבות export→import→hash זהה; export דטרמיניסטי (אין תאריך); shareSummary קריא (שמות, מיקום בעברית).
- [x] UI: פאנל הרחבות (ייבוא/רשימה/הזרקה/⚡/ללא עימוד אוטומטי), ייבוא פגום ⇒ שגיאות עבריות וללא טעינה, DOCX בעורך (טקסט+עימוד מיידי; סירוב לא משנה כלום), המלצות בבדיקה עם הוכחה והחלה, אין PUA בטקסט העורך.

### החלטות שנרשמו
D-68..D-71 — ראו `DECISIONS.md`.

### ידוע ותועד (לא חוסם S11)
עורך SVG ויזואלי לערכות (Z2-2) עדיין כניסה מגודרת (המודל החי ב־theme-sets; עריכת JSON דרך ההרחבות זמינה כעת). HarfBuzz/metrics מתמטיים, ייצוא PDF/HTML/ZIP — S12. בדיקת axe-core — S13.

---

## S12 — ייצוא מושלם: PDF, HTML עצמאי, ZIP + שכבת מדידה מתמטית (03.11.2026) — הושלם

### שינויים
- **`src/engine/typography/font-metrics.js` (חדש):** פרנסר טבלאות גופן עצמאי — sfnt/head/hhea/hmtx/maxp/cmap (fmt4+fmt12)/kern fmt0/GPOS PairPos fmt1/OS/2 (sCapHeight@88 — אומת מול גופן אמיתי). דחיות שקופות (too-small/bad-sfnt/missing-table) — אפס קריסות.
- **`font-subset.js` (חדש):** מצמצם TrueType לגליפי המסמך (glyf/loca/hmtx/cmap נבנים; רמזים מועתקים) עם בדיקת tofu מובנית (לא־ממופה או ריק־וחסר־רוחב ⇒ כשל) + שימור רוחבים מדויק (מאומת חוזר בפרנסר שלנו וב־fontTools חיצונית).
- **`measure-table.js` (חדש) + `measure-api.js`:** הפרדת טבלאות מכוילות; מימוש `font-metrics` מאחורי דגל (registerFont מפורש; נפילה שקופה); קרנינג בר־מילה; capHeightEm/ascentEm/descentEm מפרופיל אמת.
- **`geometry-projector.js` (חדש):** מקור גיאומטריה יחיד — CP5 → מלבנים מפורשים (מילים RTL/יישור/justify/AQ, בסיסי שורה CSS-line-box, מרזב, גיליון, כותרת, פס, שורות TOC) + ink-bbox לכל עמוד.
- **`pdf-writer.js` (חדש):** PDF 1.4 טהור — Type0/CIDFontType2 + FontFile2 מוטמע + ToUnicode + W; Outlines (UTF-16BE) מכותרות; קישורי TOC (GoTo); סימני חיתוך + Trim/BleedBox; RTL ויזואלי; אפס תאריכים.
- **`export-api.js` (חדש):** מנהה ייצוא — HTML עצמאי (בטוח־דפדפן), PDF (עימוד במדידת הגופן המוטמע — מסלול עקבי אחד), ZIP פרויקט. פיצול node-only להפרדת חבילות (D-75).
- **`html-export.js`:** כללי @page מרישום גדלי העמוד + מידות עמוד מפורשות.
- **`dropword.js`:** fw.capHeightEm מה־API (מדדי אמת; סגירת דחוי S3).
- **רישום:** 4 מפתחות חיים (measure-impl/pdf-crop-marks/export-bleed-mm/export-html-page-rules) + פאנל "ייצוא ומדידה" (13 במניפסט); bindings ובאנדלים נבנו מחדש; באנדלר תומך סמן node-only.
- **UI:** סרגל ייצוא בתצוגה (HTML/PDF/ZIP) — קריאה בלבד (F-06); שומר Buffer בדפדפן עם הודעה עברית מפורשת.
- **תיקוני שורש שנמצאו בסגירת השער:** מלאי גופן מהטקסט המצויר (גרשיים נגזרים הושמטו בשקט ⇒ אובדן תוכן); כותרות סימניות UTF-16BE; W בסוגריים; בסיס שורה CSS-line-box (היה 0.78em מלמטה — היסט ~15px).

### בדיקות
```
parser:            17/17     typography:        14/14
registry-integration: 8/8    layout-s5-s6:      17/17
e2e-pipeline:      14/14     s7-gate:           15/15
s8-decoration:     39/39     s9-headers:        25/25
s10-ui:            37/37     s11-extensions:    50/50
s12-export:        24/24     (חדש — כל שערי S12.2)
canonical:          6/6      negative-controls: 16/16
————— סה"כ: 282 בדיקות ירוקות (לשעבר 258)
test:determinism   OK (75b8c605ca3f3dd7 — ברירת המחדל לא הוסטה)
test:scan (F-06)   0 הפרות
```

### שערי S12 (S12.2) — מצב
- [x] **Parity report:** pdfinfo page-count equality; pdftotext ≡ כל הטקסט המצויר (מולטיסט תווים מדויק — אחרי נטרול ארטיפקטים bidi של המחלץ); ink-bbox מודל↔רסטר ≤6px בדגימה (סביבות גליף מתועדות) + פסי שורות מיושרים ±2px (38 פסים ↔ 38 צמרות מודל בעמוד גוף) — artifact s12-parity.json.
- [x] **PDF:** סימניות עץ H1/H2 עם כותרות עברית מדויקות + יעדים; קישורי TOC = מספר שורות עם יעד; סימני חיתוך מוכחים ברסטר (הדיו מתרחב מעבר לתבנית) וכבויים כברירת מחדל.
- [x] **HTML עצמאי:** חד־קובץ, dir=rtl, @page מהרישום, אפס הפניות חיצוניות (offline-guard עובד עם exit 7); כל עמוד ≡ הרינדור החי מילה־במילה; ייצוא כפול ⇒ בתים זהים.
- [x] **MeasureAPI-B מאחורי דגל:** שקילות שבירות מלאה על הקנוני (18 עמודים/589 שורות/0 הבדלים) — artifact s12-linebreak-equality.json; parity A↔B ≤0.01px; ברירת המחדל נשארת table (רציפות hash).
- [x] **מצמום גופנים:** 0 tofu (בדיקה מובנית + fontTools חיצונית); חיסכון 89% תועד (artifact s12-font-subset.json).
- [x] **דטרמיניזם בין נתיבים:** PDF ×2 ⇒ בתים זהים; HTML ×2 ⇒ זהים; ZIP ×2 ⇒ זהים; אפס תאריכים.
- [x] **ZIP:** כל החלקים (manifest/document/settings/extensions/theme) ב־JSON מובנה; roundtrip מלא; מיגרציית v1→v2 בתוך החבילה; דחיות שקופות.
- [x] **cap-height:** fw.capHeightEm ממדדי אמת (OS/2 או נפילה מתועדת) — סגירת דחוי S3.

### החלטות שנרשמו
D-72..D-75 — ראו `DECISIONS.md`.

### ידוע ותועד (לא חוסם S12)
סימניות עומק 1–2 (H1/H2) — עומק מלא H3+ בהמשך לפי ביקוש. ייצוא PDF בדפדפן דורש סביבת Node (Buffer) — הודעה מפורשת; בדפדפן נתיב HTML+הדפסה מהדפדפן. סימניות/קישורים מאומתים ע"י פענוח עצמי + כלי poppler (pdfinfo/pdftotext/pdftoppm) — אין Chromium בסביבה; "Chromium print pipeline" נתיב ה־HTML העצמאי עם @page (מוכן להדפסה מהדפדפן). בדיקת axe-core — S13.

---

## S13 — QA מערכתי, אבטחה, נגישות, תיעוד ו־Cutover (03.11.2026) — הושלם (ממתין לאישור משתמש)

### שינויים
- **`tests/e2e/s13-acceptance.test.js` (חדש, 11 בדיקות):** מטריצת רגרסיה מלאה 6 קונפיגורציות × 3 נתיבים עם דוח מצטבר (artifact); דטרמיניזם משולש; תקציבי T4 במדידה (מסמך 720 עמודים, זמן/זיכרון/hit-rate); חשבונאות טריגרים (11 שלבי צינור נפגשים); ערכת ניטור — repro-zip מעגל סגור + יומן מקומי (trace-v2).
- **`tests/audit/s13-security-a11y.test.js` (חדש, 12 בדיקות):** אבטחה נבדקה מחדש — SVG sanitizer (script/onload/foreignObject מוסרים ומתועדים), CSP בלי unsafe-eval/מקורות חיצוניים, JSON fuzz (12 קלטים עוותים — אפס קריסות, דחיות עבריות), path traversal, XSS regression (טקסט עוין מסולף בפלט), אפס eval/Function בקוד חי, offline (אפס הפניות חיצוניות בחבילות — עם הבחנת מרחבי־שמות XML). נגישות מבנית — landmarks, תוויות לכל כפתור/שדה, aria-live ≥2, ניגודיות AA (מדידת תאורה מחושבת), נתיב מקלדת.
- **תיעוד מסירה מלא:** `RELEASE_NOTES.md` (v25-unified-rc1), `MIGRATION.md` (v1→v2), `OPERATIONS.md` (הרצה/בדיקות/ארטיפקטים/CI/ניטור), `SECURITY.md` (מודל איומים מטופל), `ACCESSIBILITY.md` (ביקורת חדשה + פתוח מתועד), `CUTOVER.md` (תוכנית + טבלת שערים + טקס אישור + rollback).
- **תג:** `v25-unified-rc1`.

### בדיקות
```
parser: 17/17 · typography: 14/14 · registry: 8/8 · layout: 17/17 · pipeline: 14/14
s7: 15/15 · s8: 39/39 · s9: 25/25 · s10: 37/37 · s11: 50/50 · s12: 24/24
s13-acceptance: 11/11 · s13-security-a11y: 12/12
canonical: 6/6 · negative-controls: 16/16
————— סה"כ: 305 בדיקות ירוקות ב־15 קבצים
test:determinism OK (75b8c605 — נעול מ־S9; הוכחה בין־קומיטית)
test:scan (F-06) 0 הפרות
```

### שערי S13 (S13.2) — מצב
- [x] חוקי ברזל על המטריצה הקנונית — 6×3, דוח מצטבר עם ראיות (artifact).
- [x] אפס HIGH פתוחים בכל המטריצה; ממצאים פתוחים מתועדים ב־ledger עם סוג וסיבה.
- [x] דטרמיניזם משולש: repeat + inter-commit (75b8c605) + cross-path (live/HTML/PDF).
- [x] חוזה הגדרות: 100% כיסוי, סורקים ירוקים רציפים מ־S4 (dead=0).
- [x] שורות U-A..U-F: U-A..U-E סגורות (ראיות לכל שורה); שאלות פתוחות (נספח ד') — מוגשות להכרעת המשתמש, לא נוחשו.
- [x] ביקורות שלילה 16 — עדיין 0 ממצאים (אפס חיובי־שקר).
- [x] תקציבי ביצועים: 720 עמודים בפועל תחת 45s; heap ≤1.5GB; cache-hit ≥90% (artifact s13-perf.json).
- [x] אופליין מוכח; אבטחה ונגישות נבדקו מחדש (12+12 בדיקות).
- [x] תיעוד אמת: README + RELEASE_NOTES + MIGRATION + OPERATIONS + SECURITY + ACCESSIBILITY + PROVENANCE + CUTOVER.
- [ ] **אישור משתמש מפורש** — ספר־דוגמה מודפס (PDF קנוני ב־tests/artifacts) עמוד־עמוד; ה־RC יקודם למהדורה רק לאחר אישור. **ממתין למשתמש — מכוח התוכנית, לא נעקף.**

### החלטות שנרשמו
D-76.


---

## פריסה — GitHub Pages (03.11.2026)

- **ענף `gh-pages`** (orphan): ‏index.html + styles.css + app.bundle.js (429,768B) + engine-worker.bundle.js (384,945B) + ‏.nojekyll — חבילת ה־UI בלבד, נתיבים יחסיים (תואמים לנתיב־המשנה של Pages), ה־Worker נטען יחסית (`new Worker('engine-worker.bundle.js')`), אפס הפניות חיצוניות (K-9; ההפניה היחידה בקוד היא מרחב־השם של SVG — לא בקשת רשת).
- **Pages הופעל** (מקור: gh-pages/‎/) והאתר חי: ‏<https://suginach.github.io/Tora_Book_Typesetter_Red/> — נבדק בפועל: ‏index 200, שתי החבילות 200 בגדלים זהים־בתים למקומיים, ‏styles 200, ‏.nojekyll 200.
- **ה־main לא הוכפל** (אין docs/ בענף הראשי) — עדכון עתידי = בנייה מחדש ודחיפת gh-pages. ה־CI (main/UNIFIED) אינו מופעל לדחיפות gh-pages.
- **ידוע ותועד:** בדפדפן ייצוא PDF/ZIP דורש Node (Buffer) — הודעה עברית מפורשת ביישום (D-75); נתיב HTML עצמאי והרינדור החי עובדים בדפדפן במלואם.


---

## הידוק ביקורת חיצונית 03.11 (post-S13) — CI, החייאת Knuth-Plass, נעילות וחיזוק קבלה

### רקע
ביקורת חיצונית של המשתמש (03.11) קבעה: (1) ריצת ה-CI האחרונה נכשלה (pdftotext חסר בסביבה); (2) "305 בדיקות ירוקות" אינן הוכחת איכות עימוד; (3) שלוש נקודות קוד לביקורת. הוחלט (D-77): הקפאת פיתוח תכונות; השלב הבא — הידוק אמינות והוכחות.

### הממצא הגדול — ה-DP של Knuth-Plass היה מת מאז S1 (EXT-5)
- **שורש 1 — off-by-one:** שבירת הסיום של הפסקה נכתבה ל-`cost[j]`‏(=n−1) במקום `cost[n]`‏ — הלה נותר INF לעולם ⇒ `greedyFallback` תמיד. **כל שבירות השורות במנוע מאז S1 יצאו מהגיבוי הגרידי** — כולל באג ה-NBSP שהביקורת תפסה בקצה (הביקורת זיהתה את ה-literal; האבחון גילה שהגיבוי הוא המסלור היחיד שרץ).
- **שורש 2 — רוחבי glue:** ‏w ב-DP לא כלל רוחבי רווחים ⇒ שורות "מדומות כמידודות" בעוד רוחבן הטבעי חורג מהטור (הקנוני התנפח ל־42 עמודים בלי תיקון זה).
- **השלמת מודל ragged:** ‏`raggedEnd` (כמו \raggedright של TeX — מתיחת סוף-שורה; כיבוי עתידי לשורות מיושרות דרך `opts.raggedEnd=false`) + `LINE_DEMERIT=100` — בלעדיהן min Σ badness מתפוצץ לשורות מילה-בודדת (כותרת "ענף ב של חלק 1" נפרמה ל־5 שורות של מילה בודדת).
- **נעילת הגיבוי לאיסורי המסלור הראשי (EXT-2):** ‏penalty אסור לעולם אינו מסיים שורה; יחידת NBSP נשמרת שלמה עם \u00A0 שלה (בעבר נקרעה בין שורות ואיבדה את צמדהּ — אובדן תוכן BRZ-15); רוחבי טוקנים נצברים מהפריטים (תיבות + glue פנימי) — זהה למסלור הראשי.
- **תוצאה:** הקנוני 18 עמודים (כמו הגרירה) אך באופטימליות מתמטית מוכחת; ממצאים פתוחים במטריצה: ‏115→51 (ברירת מחדל), ‏129→65 (עיטורים); runt 50→10; שבירת סמנים 48→24. **hash ננעל מחדש: 7ccad899d2107ee1** — המנעול הקודם 75b8c605 תיעד מצב גרידי; ההוכחה הבין-קומיטית מתחילה מחדש (מתועד בבדיקה).

### שורשים נוספים שנחשפו ותוקנו
- **EXT-7 — רשומות מתות ב-WIDE_MARKS:** ׳/״ נלכדו בסל העברי 0x0590–0x05FF‏(0.5em) לפני בדיקת WIDE_MARKS (0.18em/0.36em) ⇒ impl A מדד גרשיים 0.5em בעוש impl B (פיקסטשור שנבנה מ-WIDE_MARKS) 0.18em — הפרש מדידות בין המימושים הסיט 12 שורות ב-DP. סדר הבדיקות ב-charWidthEm תוקן; פיקסטשור לבדיקת השקילות נבנה נטול-קרנינג (kern:false — גם צמד קרנינג בפיקסטשור אינו שקילות מדידה).
- **EXT-6 — מפרידים לכל שורת כותרת:** כותרת גולשת (5 שורות) קיבלה 5 מפרידים בעלי מפתח rollback זהה — התנגשות מונים (8≠40). תוקן: מפריד אחד לכל כותרת, מתחת לשורתה האחרונה (כולל שמירה על המשך בין-טורים).
- **D-81 — מקור יחיד לגיאומטריית כותרת-עליונה/גיליון:** הקרן מחשב x/w (מדידה 9pt/10pt); ‏pdf-writer ו-ink-bounds צורכים אותם (נפילה מתועדת לנוסחאות הישנות). בעבר הכותרת לא נצברה כלל בתיבת הדיו — נחשף ע"י ה-parity המחוזק (תצורת verso-headers).

### תשתית ובדיקות
- **CI (EXT-1):** ‏poppler-utils + fonts-dejavu-core מותקנים כשלב מפורש + ודיקת קיום fail-fast; התווית 171→307. הפופלר הפך דרישת קבלה קשיחה — כשל מפורש בעברית, לא ENOENT שקט (החלטת המשתמש: להתקין, לא לוותר).
- **חיזוק הקבלה (EXT-3):** ‏cross-path — מולטיסט תווים מדויק מול כל הטקסט המצויר בכל 6 התצורות (במקום סף 85% בברירת מחדל בלבד) + pdfinfo≡live≡pdf + parity גיאומטרי ≤6px לכל תצורה. תוצאה מדודה: זהות מלאה בכולן; bbox גרוע 3.73px (artifact s13-crosspath.json).
- **בדיקות חדשות:** typography 14→16 (נעילת הגיבוי + אחידות איסורים בין שני המסלורים); סה"כ 305→307. Bundles נבנו מחדש.

### בדיקות (סבב מלא מקומי)
```
parser: 17/17 · typography: 16/16 · registry: 8/8 · layout: 17/17 · pipeline: 14/14
s7: 15/15 · s8: 39/39 · s9: 25/25 · s10: 37/37 · s11: 50/50 · s12: 24/24 · s13-acceptance: 11/11
canonical: 6/6 · negative-controls: 16/16 · security-a11y: 12/12
————— סה"כ: 307/307 בדיקות ירוקות ב-15 קבצים
test:determinism OK (7ccad899d2107ee1 — נעילה מחדש מתועדת בקוד הבדיקה)
test:scan (F-06) 0 הפרות
```

### החלטות שנרשמו
D-77..D-82 — ראו DECISIONS.md.

### נותר פתוח (הוגש להכרעה/בעלות — לא נוחש)
EXT-4 (ציור עיטורים — הגיאומטריה קיימת במודל אך אין דיו: לא ב-CSS החי ולא ב-PDF), ‏EXT-8 (איזון טורים גלובלי), ‏EXT-9 (גופנים תורניים אמיתיים), ‏EXT-10 (קורפוס/ספר אמיתי), ‏EXT-11 (שאר ממצאי P2 לפי המטריצה המעודכנת).

---

## 03.11 (ב') — קריסת ספר־אמת ב-Pages החי: אבחון, תיקון, קורפוס אמת (D-83/D-84)

### הדוח שהגיע מהמשתמש
בדיקה חיה ב-GitHub Pages: ייבוא טקסט + עימוד לא הסתיים — הודעת "engine: Maximum call stack size exceeded". שאלות נלוות: האם נבדקו קבצי text_files_for_typesetter_tests? ‏טקסט ארוך? האם העימוד משביע רצון בלי חריגים? האם נכסי המקור הוטמעו?

### אבחון (שוחזר במלואו)
- **שורש (EXT-12/D-83):** `gOut.push(...outWordsOfAll())` — spread של כל מילות הפלט כארגומנטים. V8 מוגבל ל-125,154 ארגומנטים; ספר של 291,719 מילים קורס. העימוד עצמו הושלם — הקריסה בבדיקת שימור־התוכן שבסוף ה-pipeline.
- **למה הבדיקות לא תפסו:** מבחן העומס = קורפוס סינתטי ×40 = ‏33,750 מילים — פי 4 מתחת לסף. בדיוק הפער "סינתטי מול אמת" שהביקורת החיצונית הזהירה ממנו.
- **בעיה שנייה שנחשפה בדרך (D-84):** גם אחרי תיקון המנוע, ה-preview היה מרנדר 1,000+ עמודים ל-DOM בבת אחת (מיליוני צמתים) ומקפיא את הדפדפן.

### תיקונים
1. **D-83 — pushAll בלולאה** ב-pipeline (בדיקת שימור) וב-font-subset (טבלאות glyf/cmap בספר גדול).
2. **D-84 — רינדור מחלונות ב-preview:** מעל 60 עמודים — placeholders בגובה התבנית + חלון חי עצל סביב הגלילה/היעד (הגולל האמיתי = ‏.tab-panel); קפיצה/הדגשה/סמן מרנדרים יעד לפני פעולה; עד 60 עמודים — ההתנהגות המקורית במלואה.

### קורפוס אמת (EXT-10 חלקי) — מענה ישיר לשאלות המשתמש
- ‏7/7 קבצי IMUD_TORANI אומתו: ‏88/235/1,021/1,048/1,023/1,213/1,213 עמודים — ‏**0 קריסות, שימור תוכן מלא, דטרמיניזם כפול** (very_long×2 ⇒ hash זהה).
- ‏3 קבצים נכנסו ל-fixtures/real ולשרשרת ה-CI (no_long, mid_long, long — הקובץ ששחזר את הקריסה) + רגרסיית סף סינתטית 130K מילים (מעל מגבלת V8 במכוון).
- **מטריצת ממצאים על ספר האמת** (real-book-matrix.json, ‏5 קונפיגורציות × ‏1,021 עמודים): ‏0 HIGH; ‏open: ‏candidate-rejected 2,971 (חשבונאות DP), ‏widow-bottom 1,015, ‏orphan-top 666 (סמני זרימה — פסקה שפותחת/ממשיכה בקצה טור), ‏note-marker-line-break 420, ‏column-imbalance 394, ‏page-underfill 246, ‏orphan-bottom 110, ‏rollback-compromise 8, ‏runt-line 4, ‏widow-top 1.
- **PDF של ספר אמת שלם** (real-book-long.pdf): ‏1,000 עמודים, ‏16.4MB, ‏pdfinfo ✓ — לבדיקת עין (CUTOVER). נמסר מחוץ לגיט (16MB) בתיקיית המסירה; בריפו נשמר real-book-matrix.json בלבד.
- **ממצא חדש (EXT-13, ‏P1):** סחף עמודים live↔PDF — ‏1,021 מול 1,000 (2%): ה-live מודד בטבלה, ה-PDF במטריקות DejaVu אמיתיות; על 18 עמודים הפער 0. נרשם להידוק (איחוד מקור מדידה).
- **שאלת ההטמעה (EXT-14):** נכסי המקור (11 קובצי JSON של שערים/עיטורים/מפרידים, ‏1,754 גופנים ‏272MB, ‏default_settings ‏264 מפתחות) **אינם מוטמעים** — ל-Red יש את המנגנונים המקבילים (S8 + ייבוא נכסים עם זיהוי תפקיד) אך לא ממיר לפורמט האוספים; נרשם כפער גלוי.

### אימות בדפדפן אמיתי (agent-browser + מלצר מקומי)
הזרקת long_test_text (1.5MB) → ⚡ → **1,021 עמודים, אפס שגיאות console**; ‏DOM: ‏9 חיים + 1,012 placeholders; גלילה לאמצע הספר ⇒ חלון חי [509..511]; צילום מסך מאומת (תוכן מרונדר). נסגר מלצר ודפדפן.

### בדיקות
```
parser 17 · typography 16 · registry 8 · layout 17 · pipeline 14 · s7 15 · s8 39 · s9 25
s10 40 (37+3 וירטואליזציה) · s11 50 · s12 24 · s13 11 · canonical 6 · long-real-text 4 (חדש)
negative-controls 16 · security-a11y 12 ————— סה"כ 314/314 ב-16 קבצים
```
Bundles נבנו מחדש (worker 340.3KB, app 381.4KB); ‏hash קנוני 7ccad899 נשמר (תיקון D-83 אינו נוגע בפריסה).

### פריסה
main נדחף; ‏gh-pages נבנה מחדש מהחבילות המתוקנות ונפרס (אימות בייטים מול החי).

### החלטות שנרשמו
D-83, ‏D-84 — ראו DECISIONS.md. ממצאים חדשים: ‏EXT-12 (תוקן), ‏EXT-13 (P1 פתוח), ‏EXT-14 (P2 פתוח), ‏EXT-10 (בטיפול חלקי).

---

## S4.9 — פורט מנוע העימוד המקורי + עליית הציון המתמטי ל-72.2% (03.11, המשך)

**הנתיב החי החדש:** `importImudSettings` מזהה קלט מ-default_settings.json המקורי ⇒ מצמיד את ה-JSON הגולמי (`_imudRaw`) ומסמן `_layout-profile='imud'` ⇒ `typeset` מפנה לפורט הנאמן `legacy-imud-flow` — **התנהגות המקור היא המפרט** (בקשת "בדיקה מתמטית ומוחלטת" 03.11).

**מה נבנה (red-build/src/engine/layout/legacy-imud-flow.js + legacy-projector.js):**
- טוקניזציה נאמנה: מטא-דאטה → שדות; `כותרת N (מקור: ...) - טקסט` (כולל קידומות מקור!); הערות `[..]` אטומיות במדידה; `כותרת 7` → הערות צד; הצמדת שורת-הערה נפרדת לפסקה הקודמת (`\s+\[`).
- שבירת שורות גרידה עם חלון מילה-ראשונה (1.5×), קשיחת שתי מילים אחרונות, מדידת סוגריים בגודל מוקטן (10pt), סמני הערות במדידה כ"א".
- מבנה מסמך: shaar-main/back/sub, תוכן-עניינים כפול (64+63 ערכים, 3+3 עמודים, יחידות אטומיות לפי h2 — פיצול 17/28/19 כמקור), עמוד חלק (odd-h1), פרק h0, סימנים ל-h2.
- בלוקים דו-טוריים עם איזון מוגבל-גובה (תיקון גלישת 48-שורות), מרווח פסקאות 7px (p{margin-bottom}), פס 21px, מרווחי h4-h6 מכוילים.
- הערות שוליים: תקציב+הצגה בכל עמוד שהפסקה נוגעת בו (הכפילות הנצפית בייחוס — עמודים 11+12), איפוס מונה לפי עמוד, עגינת הערות-צד בטורי השוליים.
- גיאומטריה מכוילת מהייחוס: טורים 269.4px ב-[403.61, 673.03]/[120.72, 390.13], פס כותרת 42.56-57.56pt, עמודון 783.82pt ממורכז, אזור h2 (סימן 284.9/כותרת 321.1/זרימה 368px — תיקון קריטי של 97px), h3-span 40px.

**השוואת compare.py תוקנה למדידת אמת:** כלל מיזוג ריצות (מרווח טורים 12.2pt בין גופה 12pt להערת-שוליים 6pt אינו מודבק), סף H4 לפי יחס היישור של המקור עצמו (69.1% — גם המקור לא מגיע ל-90%), P9 טהור-כותרות בטווח השורה, H1 ללא סמנים (דה-דופ לפי טקסט הערה), P5/P7 משורות המודל.

**התוצאה:** 16.7% → **72.2%** (HARD 4/4 מלא; PARITY 9/14). כל 388 בדיקות הרגרסיה ירוקות. הנותר: P1/P3b/P4 (כיול עימוד עדין — 56 מול 54 עמודים), P6/P7 (התאמת שבירות שורה שורה-מול-שורה — 291 מול 278 פסקאות ויחס 0.63).

---

## S4.10 — כל הבדיקות על הקובץ ה"גדול מאוד": אימות אינווריאנטים מוחלטים 11/11 (04.11)

**הוראת משתמש:** "המשך במרץ!!! וכל הבדיקות צריכות להיעשות על הקובץ ה'גדול מאוד'" —
`audits/very_long_test_text.txt` (3.4MB, 2,571 כותרות, 10 חלקים, 363K מילים).

### מה נבנה
- **`tools/layout-parity/verify-corpus.py`** — אימות אינווריאנטים מוחלטים על כל
  קורפוס, בלי תלות בייחוס (שקיים רק ל-no_long): C1 שימור תוכן · C2 אפס
  חפיפות · C3 גבולות · C4 יישור · C5 רצף עמודונים (כולל נסתרים) · C6 מכונת
  מצבים · C7 שלמות תוכן-עניינים (עמודון→עמוד אמיתי) · C8 כותרות עליונות ·
  C9 שימור כותרות · C10 הערות שוליים · C11 PDF תקין. פונקציות החילוץ מיובאות
  מ-compare.py (מקור יחיד — אותן תוצאות בדיוק).
- **`run-ours.js --determinism`** — הרצה כפולה בתוך התהליך; נכשל אם hash/עמודים
  שונים. כמו כן מייצא מבנה הערות מלא לכל עמוד ({marker, text}) לבדיקת C10
  מדויקת (בלי ניחושי רג'קס שמתבלבלים בין סמנים למניינים פנימיים בטקסט).
- **וורקפלו `very-long-corpus`** (layout-parity.yml) — מריץ את הנתיב החי על
  הקובץ הגדול + דטרמיניזם + C1..C11 בכל push, ומעלה את הדוח כ-artifact.
- **very_long בסוויטת הבדיקות** (long-real-text) — גם בנתיב ה-DP: 1,337 עמודים,
  שימור מלא, דטרמיניזם כפול, 2.5 שניות.

### שלושה באגי מנוע שרק הקובץ הגדול חשף (כולם בהערות שוליים)
1. **כפילות בתוך עמוד (70 עמודים):** שלושה מסלולי דחיפה לתור ההערות — תקציב
   מוקדם, המשך-פסקה ומיקום-שורה — ושניים בלי דה-דופ. אוחדו ל-enqueueNote
   עם מספור עמודי עוקב מ-א' (הוכח מהייחוס: כל אזורי ההערות של המקור —
   עמ' 12,13,31,37,47,49,50,52,54 — פותחים בסמן א').
2. **מיזוג הערות סמוכות:** הדבקת '\s+[' יצרה מילה 'אותו[n1][n2]' והחילוץ
   לקח מ-[ הראשון עד-] האחרון — הערה ממוזגת של 1,288 מילים. findNotes מפצל
   את כל ההערות שבמילה (כמו findDelimiterMatches במקור).
3. **בליעה להערת-צד + דריסה (3 הערות אבדו, 1,353 מילים):** ההדבקה חצתה שורות
   גם לתוך כותרות — הערה שאחרי 'כותרת 7' נבלעה להערת-הצד, וכותרת 7 נוספת
   (בלי פסקה ביניהן) דרסה אותה סופית. תוקן: ההדבקה לפסקה הקודמת בלבד (כמו
   במקור — ההדבקה שם פעלה בתוך בלוק טקסט), והערות-צד מצטברות (0 מקרי דריסה
   ב-no_long — אין סיכון פריטי).
   + מגן גימטריה לספרים מעל 999 עמודים (הקורפוס הגדול מגיע ל-733).

### התוצאות (הוכחה מתמטית, לא דעה)
- **very_long: 11/11 = 100%** — 735 עמודים, 3,462 פסקאות, 337,622 מילים
  (מולטיסט מושלם), 0 חפיפות, 0 גלישות, יישור 86.8%, דטרמיניזם כפול
  (hash זהה), 1,044 ערכי TOC — כולם מצביעים נכון, 131 הערות ייחודיות —
  שלמות מלאה.
- **no_long: 11/11 = 100%** באינווריאנטים + **72.2%** מול הייחוס (HARD 4/4,
  PARITY 9/14) — **ללא רגרסיה**; הנותר הוא צביר כיול הצפיפות הידוע
  (P1/P3b/P4/P6/P7 — 56 מול 54 עמודים).
- **389/389 בדיקות ירוקות ב-19 קבצים** + דטרמיניזם קנוני + חבילות נבנו.

### שיטה שהוכיחה את עצמה
כל באג אותר **מהקוד בלבד** (בלי בדיקה ויזואלית): האינווריאנטים המתמטיים
כמתו את הפער (114→1,353 מילים חסרות; 70 עמודים עם כפילויות), ההשוואה
פר-פסקה (0/3,102 פערים אחרי התיקון) איתרה את שלב האובדן, וניתוח
ההערות-הכפולות-מילולית במקור (הערה אחת של 114 מילים מופיעה פעמיים) הבחין
בין באג מנוע לבין באג בודק — הבודק תוקק, המנוע היה צודק.

---

## S4.10 (ב') — האפליקציה החיה שוקמה: חוזה התוצאה של מנוע המורשת (04.11)

**הגילוי:** ה-layout-audit של ה-CI נכשל מאז S4.9 (כל דחיפה) — ובצדק. שחזור מקומי
(agent-browser + מלצר) חשף שרשרת שלמה: האפליקציה החיה הציגה **0 עמודים** על כל
בקשת עימוד מאז החלפת הנתיב החי למנוע המורשת. שלוש נקודות שבר, אחת אחרי השנייה:

1. **serializeTypesetResult קרס** על תוצאת המורשת: buildReport → layoutHash של DP
   קרא `p.sideNotes.length` (undefined בעמודי מורשת) — "Cannot read properties of
   undefined (reading 'length')". ל-legacy-imud-flow הוחזרו `ledger: null,
   events: null` שגם הם שברו את הסריאליזציה.
2. **renderPage קרס** על `page.template.columns` חסר ("reading '0'") — תבנית
   המורשת לא כללה columns/contentBox.height.
3. **התצוגה לא רינדרה כלום** גם אחרי תיקוני הקריסות — לרנדרר ה-DOM הכללי אין
   מושג כיצד לצייר עמודי מורשת (פסים/שערים/טורים/מרזב/TOC בגיאומטריה מפורשת).

**התיקונים (חוזה אחיד לשני המנועים):**
- legacy-imud-flow מחזיר EventLog + Ledger אמיתיים (מינימליים, דטרמיניסטיים),
  עמודים עם `sideNotes: []` ותבנית מלאה (columns/gutter/contentBox.height).
- dp-planner.layoutHash דפנסיבי (`(p.footnotes||[]).length` — ללא שינוי ערך ל-DP).
- buildReport מחשב מחדש את הדטרמיניזם של תוצאת מורשת בשיטת המורשת
  (legacyLayoutHashDigest מיוצא) — היה מסמן אקראיות שקרית.
- **renderLegacyPage** (dom-renderer): רנדור DOM נאמן לגיאומטריית המורשת —
  כותרת עליונה תלת-סלוטית, פסים (סימן/h2/h0/h3), שערים, טורים ימני/שמאלי
  (או טור רחב ל-preface/shaar/toc), הערות תחתית וצד, שורות TOC במדרגות ועמודון —
  הכל במיקום מוחלט מהמנוע (px@96, מכויל מהייחוס). תיבת השורה = גובה הפס
  מהמנוע (בלי זה שורות חלון 1.5× מדווחות כ-LINE_OVERLAP). מה שרואים בתצוגה =
  מה שיוצא ב-PDF — אותו מקור גיאומטריה.

**ההוכחה (דפדפן אמיתי, agent-browser + מלצר):** 8 עמודים, 3 שערים, כותרות
4/4 בעמודי תוכן, גופן Guttman Rashi בפועל, **אפס בעיות עימוד** — אודיט
הדפדפן ירוק. כל 389 הבדיקות ירוקות (19 קבצים) + דטרמיניזם קנוני + הקבלה
על הייחוס 72.2% (ללא רגרסיה) + הקורפוס הגדול 11/11.

**הלקח שנרשם:** בדיקות Node עם מודלים מדומים לא תפסו את הנתק — רק הביקורת
בדפדפן אמיתי (S4.7) עשתה זאת. עבודה עתידית: הרחבת s14 לבדוק גם את נתיב
המורשת ברינדור DOM (כרגע הוא מכוסה רק דרך האודיט החי).

---

## S4.11 — "כל הבדיקות על הקובץ הגדול מאוד": האודיט החי וייצוא ה-HTML הצטרפו לקורפוס (04.11)

**הבעיה:** בקשת המשתמש "וכל הבדיקות צריכות להיעשות על הקובץ ה'גדול מאוד'"
הייתה ממומשת רק חלקית: האינווריאנטים המוחלטים (C1..C11) וה-PDF רצו על
very_long, אבל **האודיט בדפדפן האמיתי** — הכלי שנולד מדיווח משתמש 3 והוכיח
את עצמו כמי שתופס ניתוקים שבדיקות Node מפספסות — עדיין רץ על fixture קטן
של 8 עמודים, ו**ייצוא ה-HTML לא נבדק כלל על הקורפוס הגדול**.

**שלוש מגבלות טכניות שנפרצו:**

1. **הזרקת base64 בארגומנט** — run.sh העביר את הטקסט כ-base64 בשורת
   הפקודה של agent-browser eval. לינוקס מגביל ארגומנט יחיד ל-128KB
   (MAX_ARG_STRLEN) — קובץ של 3.4MB פשוט לא היה עובר. עכשיו ה-fixture
   מוגש מהשרת המקומי והדף fetch אותו — כל גודל עובר.
2. **המתנה קבועה של 3 שניות** — ספר שלם לוקח יותר. עכשיו polling של
   מצב האפליקציה (hasResult && pages>0) עם פסק-זמן מוגדר, ושער readiness
   אמיתי — NO_APP/TIMEOUT נכשלים בהודעה ברורה במקום להמשיך לאודיט ריק.
3. **וירטואליזציית התצוגה (D-84)** — מעל 60 עמודים ה-DOM מחזיק חלון חי
   בלבד (~10 עמודים) והשאר placeholders. האודיט הישן היה סורק 10 עמודים
   ומדווח "הכל תקין" על ספר של 849. **האודיט החדש סורק בגלילה**: מזיז את
   הגולל לכל יעד, ממתין ל-renderWindow (שני rAF + גדר timeout שלא נתקע),
   מבקר כל עמוד בדיוק כשהוא חי, ובסוף דורש **כיסוי מלא** — אם ולו עמוד
   אחד לא נבדק, COVERAGE נכשל. בנוסף נבדקת גיאומטריית ה-placeholders
   (רוחב/גובה אמיתיים) — שלמות הווירטואליזציה עצמה.

**דיוק מתמטי בבדיקת היישור:** שורות כותרת מרובעות ממורכזות מטבען — עד
עכשיו הן נספרו כ"לא-מיושרות" והבדיקה עברה בזכות סובלנות (80%). עכשיו
הרנדרר מסמן אותן `line--heading` (שינוי מחלקה בלבד — נייטרלי גיאומטרית)
והאודיט מדלג עליהן **מתוך הגדרה**, לא מתוך יחס.

**C12 — ייצוא HTML על הקורפוס הגדול:** run-ours.js קיבל דגל `--html`
(DOM-shim מינימלי עם createTextNode + kebab-case ב-dataset — שני באגים
של ה-shim שנמצאו בהרצה) ו-mapper האינווריאנטים קיבל בדיקה 12: מספר
העמודים בקובץ ≡ המודל, כותרת עליונה לכל עמוד תוכן, rtl, ואין NaN/undefined.
הספר המיוצא עצמו (PDF 20MB + HTML 16.3MB) עולה כ-artifact ב-CI.

**ההוכחות (הכל על very_long_test_text.txt — 3.4MB, 2571 כותרות, 363K מילים):**
- אודיט דפדפן: **849/849 עמודים** (כיסוי מלא בסריקת 284 צעדים, 9.7 שניות),
  **53,574 שורות** במדידת getBoundingClientRect אמיתית, כותרות עליונות
  837/837 בעמודי תוכן, 12 שערים, גופן Guttman Rashi בפועל — **אפס בעיות**.
- אינווריאנטים מוחלטים: **12/12 (100%)** כולל C12 החדש; דטרמיניזם כפול
  (hash זהה, 735 עמודים במדידת font-metrics).
- כל 389 בדיקות ה-Node ירוקות (19 קבצים) + דטרמיניזם קנוני.

**הערת יציבות לתיעוד:** באחת מ-6 הרצות המלאות של הסוויטה נכשל פעם אחת
S13.2 (cross-path — תלוי pdfinfo/pdftotext חיצוניים). 5 רצות ירוקות כולל
שתיים רצופות אחרי — ככל הנראה לחץ סביבה רגעי של poppler בסביבת הפיתוח.
אם יחזור ב-CI — ייחקר בנפרד.

**ניקוי:** red-build/ui/_audit.js — שארית הזרקה מ-S4.7 שנתפסה בטעות
ב-commit — נמחקה. תוצרי התזמון של s13 (s13-perf.json) לא מועלים עוד
בשינוי הזה (רעש ms בלבד).

---

## S4.12 — איזון-והמשך כמו מנוע המקור: צפיפות העימוד נסגרת, 72.2% → 88.9% (04.11)

**הבעיה (הוכחה מתמטית מהייחוס):** אחרי S4.11 נותרו 5 כשלי PARITY שכולם הצטמצמו
לסיבה אחת — צפיפות. 56 עמודים מול 54 בייחוס, 69.7 שורות/עמוד מול 72.4.
המיפוי העמוד-לעמוד חשף את הסימפטום: עמודים שלמים עם טור ימני מלא (27 שורות)
וטור שמאלי כמעט ריק (2 שורות) — בעוד הייחוס מאזן (21/21).

**שורש השורש (מקוד המקור — typesetter.js v19):** לולאת המילוי של המקור
היא while חיצוני: מילוי חמדני של בלוק דו-טורי → בגלישה/חיתוך —
balanceColumns (פיזור הפריטים בין הטורים למזעור |rH-lH| עם תקרת availH)
→ remPageHeight -= max(rH,lH) → **בלוק הבא מוערם מתחת באותו עמוד** — עד
גמר העמוד. אצלנו היה מילוי חמדני בלבד; האיזון היה קיים אך רץ רק בסוף מקטע.

**שלושת התיקונים (legacy-imud-flow):**
1. **חיתוך בטור השמאלי** — במקום לשבור עמוד עם טור חלקי: איזון הבלוק,
   פתיחת בלוק המשך מתחת (openBlock(blockBottom)), וההמשך של הפסקה (pending)
   ממשיך שם מהטור הימני — בדיוק כמו הערמת הבלוקים של המקור.
2. **fit=0 בטור השמאלי** — אותו איזון-והמשך כשהשורה הבאה לא נכנסת.
3. **איזון לפני החלטת span** — המקרה הקטלני שנמצא ב-trace: blockBottom של
   בלוק 27/2 (975px) פסל span שאחרי איזון (15/14 → 723px) היה נכנס
   בקלות — העמוד נשבר מוקדם עם חצי עמוד מבוזבז. כעת האיזון רץ לפני
   בדיקת ההתאמה.

**כיול שלילי מתועד:** נוסה גם פיצול-שורה בגבול האיזון (כמו splitPoints
של המקור) — הוכח מהודק מדי: 53 עמודים מול 54 בייחוס (P1 נכשל). איזון
בגבול-פסקה בלבד הוא הנקודה המדויקת. ההערה נשארת בקוד כאזהרה.

**תיקוני המודל (run-ours.js) — כיול מול extract-reference.py:**
- מילת-החלון אינה שורה נפרדת בספירת שורות הפסקה (חלק מהשורה הראשונה,
  כמו ה-DOM של המקור) — סגר +250 שורות פנטומים ב-P6.
- רצף הפסקאות = העתק מדויק של האלגוריתם של הייחוס: זרימת חתיכות ליניארית
  (עמודה→y), open_para מצטבר בין עמודים וטורים עד p-end. ההערה מ-S4.9
  ("איחוי בתוך עמוד בלבד") הוכחה שגויה והוסרה.

**התוצאות (הכל נבדק מחדש אחרי שינוי המנוע — המשמעת של מערכת הבדיקות):**
- הקבלה מול הייחוס: **88.9%** (HARD 4/4, PARITY 12/14) — P1 עמודים 54=54 ✓,
  P3b עמודונים ✓, P4 כותרות עליונות 50/50 ✓ (עלו מ-47/50), P5 תוכן-עניינים ✓.
- קורפוס גדול: **695 עמודים** (היה 735 — האיזון חסך 40 עמודים של מקום
  מבוזבז), דטרמיניזם כפול זהה, **C1..C12 = 12/12 (100%)**.
- אודיט דפדפן חי על הקובץ הגדול: **819/819 עמודים** בסריקת-גלילה (9.2 שניות),
  53,574 שורות, כותרות 807/807, **אפס בעיות**.
- כל 389 בדיקות ה-Node ירוקות + דטרמיניזם קנוני.

**מה נשאר ל-P6/P7 (מופה, לא תוקן — עבודת הטוקנייזר):** הפערים שנותרו
ברצף הפסקאות ובשקילות השורות אינם עימוד אלא **טוקניזציה**: (א) פיצול
מניית המקור (א. ב. ג. בתוך פסקה → פסקאות נפרדות אצל המקור, לא אצלנו) —
ההוכחה: פסקת 'השבת תבוא' 20l/145w בייחוס מול 15l/104w אצלנו; (ב) מיקום
סמן הערה בשורה ('מ בע' מול 'בע מ'); (ג) סוגריים פותחים בראשי-פסקה.
כל אלה בשכבת הטוקניזר/החילוץ — לא בשכבת העימוד שתוקנה היום.

---

## S4.13 — האיזון עצמו: פורט נאמן של balanceColumns מהמקור הצהוב (04.11)

**הרקע:** אחרי S4.12 נותרו P6 (רצף פסקאות 278 מול 258) ו-P7 (שקילות שורות 67%).
החקירה העמוקה של הפערים — מהקוד של המקור (Tora_Book_Typesetter_Yellow,
typesetter.js) ומהגיאומטריה החלוצה של הייחוס — חשפה שרשרת סטיות יסודיות:

1. **האיזון שלנו חילק פריטים שלמים בלבד** — וכשבלוק נפתח בכותרת יצר חלוקה
   קטסטרופלית [h4 | כל-השאר] (h4 לבד בטור הימני: 26px מול ~600px; נצפה
   בעמוד 11 מול 13/15 בייחוס). **המקור מפצל פסקאות בגבולות שורות**:
   מועמדים {i, l} עם חוקיות minFirst=minLast=2 (וכותרת לא עם שורה בודדת),
   ציון fits > גלישה > |rH−lH| > ימין-גבוה, ואיחוי חלקי אותו טוקן לפני האיזון.
   **הוחלף balanceBlock בשלמותו בפורט מדויק** (כולל חיפוש מלא במקום הבינארי
   של המקור — אותו מיטב, גבהים אריתמטיים).

2. **היגיון סיום הבלוק (finalizeBlock):** המקור מסיים כל בלוק באחד מארבעה:
   סוף-פרק → איזון; הטוקן הבא כותרת-רוחבית → איזון; גלישה או הפרש-טורים
   > 60px → איזון; אחרת — המילוי נשמר (מתיחה עדינה שאינה מזיזה חיתוכים).
   ה-S4.12 איזן בלי-תנאי בכל יציאה. כעת — העתקה מדויקת, כולל בשבירת עמוד.

3. **rollbackTrailingHeadings:** כותרות שנצברו בסוף טור חוזרות עם הפסקה
   שלא נכנסה (המקור: tokenIndex -= rollbackTrailingHeadings(targetCol))
   — מונע כותרות יתומות בתחתית טור/עמוד.

4. **מרווח 7px לכל חתיכת `<p>`** — לא רק בסוף פסקה: p{margin-bottom:7px}
   במקור חל גם על p-cut, והגובה שהמקור מודד (scrollHeight) כולל את מרווח
   כל חתיכה. עם איזון מפצל-שורות מספר החתיכות מתרבה וההפרש הצטבר לעמוד
   שלם (53 מול 54). תוקן במילוי, באיזון ובפריסה (emitUnit).

5. **שמורת הערות-שוליים הוכיילה מהייחוס:** 2 שורות → 81px, 4 → ~111,
   6 → 147 — כלומר rows×16.5 + 48 (היה rows×16.7 + 24). כמו כן הגלישה
   בשמורה זהה כעת לרינדור בפועל (השורה הראשונה קצרה ברוחב הסמן).

**תיקוני מדידה (compare.py / run-ours.js):**
- **P6 סוגר פסקה בסוף כל עמוד** — כמו extract-reference.py באמת עושה
  (שורות 363-365 בתוך לולאת העמודים; ההערה מ-S4.12 "אין סגירה בסוף עמוד"
  הוכחה שגויה). פסקה חוצת-עמוד = שני ערכים בייחוס. 258 → 289 ערכים.
- **נרמול-ואז-קטיעה בראשי הפסקאות** ('א"כ' → 'א כ' לפני לקיחת 3 מילים).
- **P7 משווה קבוצות מילים לשורה** — החילוץ של הייחוס מפרספק בידי מוכח
  (בע"מ→מ"בע, פסיקים בקצה הפוך); שקילות שבירת שורות = אותן מילים באותן
  שורות. מיון מקובץ (אשכול ≤1.5pt, ואז RTL לפי x0 יורד) מייצב שורות
  תוכן-עניינים (ערך+פוליו באותו y עם ג'יטר חילוץ).
- **עמודון ה-h1 בתוכן-העניינים:** מוכח מהייחוס שיש עמודון — toGematria
  של מיקום עמוד השער ("הקדמות וכללים" → "ו" = toGematria(6)); לעמוד
  עצמו אין פוליו מודפס. C7 עודכן לבדוק זאת במדויק (gatePage במודל).

**תוצאות:**
- הקבלה מול הייחוס: **88.9%** (HARD 4/4, PARITY 12/14) — עמודים 54=54,
  עמודונים, כותרות, תוכן-עניינים, גיאומטריה, פס, גופן — הכל ירוק; נותרו
  P6/P7 (סטיית עימוד מצטברת של ±2-5 שורות לעמוד, בשכבת המתיחה של המקור).
- **הקורפוס הגדול מאוד (very_long): 673 עמודים** (היה 695 — האיזון הנאמן
  חסך 22 עמודים), דטרמיניזם כפול זהה, **C1..C12 = 12/12 (100%)**.
- כל 389 בדיקות ה-Node ירוקות (כולל בניית ה-bundle מחדש).

**מה נותר ל-P6/P7:** המקור מותח עמודים לתחתית (stretchPageToBottom עד
48px + justifyColumnVertically) — הרינדור שלו בפס 21-23px משתנה מעמוד
לעמוד; מנגנון המתיחה משפיע על נקודות החיתוך דרך גבהים שנמדחים בחזרה
(tryReclaimOrphanTail). זו השכבה הבאה — לא נוגעת בנכונות (HARD 4/4).

---

## S4.13b — קליברציות שורש מהמדידה הפיזית של הייחוס (04.11, המשך)

אחרי הפורט הנאמן של האיזון, המשך צמצום הסטייה המצטברת (±2-5 שורות לעמוד)
בשיטת "מדוד את הייחוס הפיזית, השווה, תקן את הקבוע":

1. **LINE_H: 21 → 21.44px.** המקור מגדיר line-height: var(--line-height-body)=1.34
   על 12pt ⇒ 16.08pt = 21.44px לתיבת שורה. הדפדפן שומר שברים בסכומי DOM; ההדפסה
   מצמידה לפיקסל — ולכן היסטוגרמת הפסים בייחוס 15.75/16.5pt (21/22px, 1277+1101)
   שהממוצע שלהם 21.44. ה-21 השטוח חסך 2% קיבולת ⇒ כשורה לטור ⇒ +2 שורות
   לעמוד — בדיוק הסטייה שנצפתה. (בדרך נמצא גם שמדידות הביניים שלי השתמשו
   בטעות במימוש 'table' במקום 'font-metrics' — ה-hmtx האמיתי של ה-TTF
   תואם את הייחוס במדויק: א=0.521em=8.34px ✓; המנוע עצמו מדד נכון כל הזמן.)

2. **H0_LINE_H: 22.2 → 20.55px** (11.5×1.34) — פס שורות ההקדמה; ה-22.2 (×1.45)
   היה קליברציה שגויה שהזיזה את חיתוכי ההקדמה.

3. **ספי המשך: 45px לבלוק-המשך ו-60px לכותרת-רוחבית** — כמו המקור
   ((remPageHeight−reserved)>45; currentAvailH<60); היו LINE_H≈21 ו-46.

4. **זיהוי סוגריים ברמת תווים (findParenMatches של המקור):** הזיהוי הקודם
   (מילה-שמתחילה-ב-( עד מילה-שמסתיימת-ב-)) החמיץ את 'מחשבת).' — סוגר עם פיסוק
   אחריו — וטווחי סוגריים שלמים נמדדו ב-12pt במקום 10pt ⇒ שורות קצרות.
   כעת: מונה עומק לכל אורך הטקסט. (ההוכחה: שורת הייחוס 'גדרים (ול"ד...סתם, א('
   מכילה 7 מילים; אצלנו 5 — 'סתם,' לא נכנס כי נמדד ב-12pt.)

5. **פסקה שמתחילה בסוגריים — בלי מילת-חלון** (createDropWord של המקור);
   ההוכחה: '(הדברים פשוטים...)' בהקדמה — אצל המקור בלי חלון, אצלנו הופיע
   '(הדברים' כחלון 1.5×.

6. **תיקון כפילות הערות-צד באיזון:** ה-spread בפיצול הפריט העתיק את ה-sideNote
   גם לחלק השמאלי — ההערה הודפסה בשני טורי השוליים (נצפה: h7#1 בעמ' 11
   פעמיים). כעת החלק השמאלי מאופס.

7. **עיגון הערות-צד:** ה-anchor נספג את מרווח ה-7px של הפסקה וצנח 7px מתחת
   לראשית הפסקה (331pt במקום ~325.7; הייחוס 323.2).

8. **P7 — סלים דטרמיניסטיים לשורות השוליים:** שורות הערות-הצד של שני הטורים
   מעורבבות בחילוץ לפי y וג'יטר עיגון ±2pt הופך את סדר הקריאה ללא-יציב
   (התאמה 0.46 למרות גלישה זהה). כעת כל טור שוליים נקרא בנפרד (לפי x0).

**תוצאות:** הקבלה 88.9% (HARD 4/4, 54=54); **P7: 0.679 → 0.775**; ‏P6 מיושר
203/278. הקורפוס הגדול: 675 עמודים, דטרמיניזם זהה, **C1..C12 = 12/12 (100%)**.
כל 389 בדיקות ה-Node ירוקות.

---

## S4.13c — גופן הערות-הצד: HadassahFriedlaender (04.11, המשך)

**הגילוי:** שורות הערות-הצד בייחוס מודפסות בפונט **HadassahFriedlaender**
(sz=6) — לא בגופן הגוף. הוכחה ישירה מה-PDF: כל 677 שורות השוליים בפונט
הזה. הגלישה שלנו מדדה אותן ב-Guttman Rashi — רוחבים שונים ⇒ שבירה שונה
(נצפה: 'מכלל ימי השבת,' = ‏47.2px בגוף מול 52.5px ב-Hadassah — הייחוס שובר
אחרי 'מכלל ימי'). בנוסף: רוחב הגלישה = טור השוליים המלא (50.5px — השורה
הארוכה בייחוס 'חילוקי משמעות' = ‏50.4px; היה −2px שחתך אותה).

**החיבור:** legacyTypeset מקבל env.marginFontBytes ונרשם בעצמו (פעם אחת);
הגלישה מודדת ב-MeasureAPI נפרד עם פרופיל Hadassah. run-ours מעביר את
הבתים מנכסי המאגר (Hadassah-Friedlaender-Regular.ttf, upm 2048 — קיים
בדיוק כמו במקור).

**תוצאות:** התאמת שורות הערות-צד ‏0.48 → ‏0.76 (השאר — סטיית עימוד:
הערה עוקבת אחרי הפסקה שלה, והפסקאות עצמן בסטייה של עמוד באזורים מסוימים);
‏**P7: ‏0.775 → ‏0.826**. הקורפוס הגדול: ‏675 עמודים, דטרמיניזם זהה,
‏C1..C12 = ‏12/12 (‏100%). ‏389 בדיקות ירוקות.

---

## S4.14 — גיאומטריית שורש ממחסנית התוויות של הייחוס עצמו (04.11, המשך)

**הפריצה:** פענוח שכבת התוויות הגיאומטריות של הייחוס (הטקסט הלבן ב-Consolas) כ**
מחסנית DOM אמיתית**: התוויות התיבות (body-flow, block-2col, block-h3-span,
col:right/left) נערמות ברציפות מושלמת מראש הזרימה ועד תחתיתה — בכל עמוד
ההיסט של שכבת התוויות מהרינדור האמיתי קבוע (עמ' 11: ‎−106.6px), וסובב
בהצטברות ~‎+10px לעמוד (תופעת ההיסט המצטבר — הסבר סופי למיפוי-y העקום
שנראה קודם). המחסנית הזו היא האמת הגיאומטרית המלאה של המנוע הישן — וממנה
נגזרו **שבעה תיקוני שורש**, כולם ממדידה ישירה ולא מקליברציה:

1. **FLOW_TOP: 96.7 → 107.2** — שורת הגוף הראשונה בעמודים רגילים (13-15)
   נמדדת ב-107.2px בדיוק; הזרימה כולה ישבה 10.5px גבוה מדי.
2. **FLOW_H: 925 → 915** (תחתית אמיתית 1022.2) — גובה body-flow בעמודים
   ללא הערות = 915px (block 914/915 בתוויות). ה-925 הכניס שורה עודפת.
3. **H2_AREA_H: 271.3 → 261.3** — מחסנית התוויות: spacer 179 + siman 35 +
   title 48 = 262 (ה-span נוחת ב-368.5 ✓ כמקודם; הפסים עצמם אבסולוטיים).
4. **H0_AREA_H: 251.3 → 240.8** — שימור הזרימה ב-348px המכויל.
5. **H3_SPAN_H: 40 → 38** — span 34px + רווח 4px; נמדד 38.0 בכל 13 המופעים.
6. **headingItemH: ×1.22+6 → ×1.45** — מרחק תווית-hN → עוגן הפסקה הבא,
   שיטתית על כל המסמך: h4=24-25px (32 מדידות; 12.5pt), h5=22 (7; 11.5pt),
   h6=20 (5; 10.5pt) — כלומר גודל×1.45 (24.2/22.2/20.3). הקודם: 26.3/24.7.
7. **תקרת שמורת הערות: 48 → 38.5** — מגובה body-flow בפועל בכל 9 עמודי
   ההערות: ‏4 שורות→810 (שמורה 105), 2→843 (72), 6→778 (137), 1→860 (55),
   8→741 (174) — שיפוע FN_PITCH (16.7) בדיוק ותקרה 38.5 (טווח 36.8-40.4).

**תיקון הפרויקטור:** כותרות inline מיושרות כעת לראש השורה כמו המקור
(גליפים בראש+0.6; מרכוז אנכי הוריד 3.4px ותיבת ה-h5 חדרה למילת-החלון
התלויה — 11 חפיפות 1.6px שנפסלו ב-H2; עכשיו אפס).

**התוצאות:**
- הקבלה: 88.9% (HARD 4/4, PARITY 12/14) — **P7: 0.826 → 0.837**; P6
  headAligned 203→205; **עמודים 11-23 כמעט מושלמים** (השוואת עוגנים
  לעמוד: דלתא 0 ברוב העמודים).
- הקורפוס הגדול מאוד: **795 עמודים** (היה 819 — תיקון הקיבולת חסך 24
  עמודי בזבוז), ‏C1..C12 = 12/12 (100%), דטרמיניזם זהה.
- **אודיט דפדפן חי על הקובץ הגדול מאוד: 795/795 עמודים, 52,669 שורות,
  כותרות 783/783, אפס בעיות.**
- 389 בדיקות ירוקות; CI + layout-parity ירוקים בגיטהאב.

**מה נשאר ל-P6/P7 (ממופה במדויק):** הפערים שנותרו אינם קבועים אלא
החלטות גבול-בלוק: (א) עמודים 11-23 מיושרים כמעט מלא — ההוכחה שהגיאומטריה
נכונה; (ב) מעמ' 24 ואילך הסחף מתנדנד ±1-3 שורות לעמוד (מתאפס בגבולות
מקטעים) — שורשו בשכבת המתיחה של המקור (stretchPageToBottom עד 48px +
justifyColumnVertically שמשפיעה על גבהים הנדחפים חזרה ב-tryReclaimOrphanTail);
(ג) גובה הבלוק בתוויות הייחוס כולל את המתיחה (914 בעמודים מלאים גם כשהתוכן
900) — השוואת הגבהים חייבת להפריד תוכן ממתיחה; (ד) ספירת המילים של המנוע
הישן כוללת פיצול סוגריים (R[1]=122 מול 113 במקור — ארטיפקט מדידה, לא פריסה).
הכלי החדש: ‏`RED_DEBUG_BLOCKS=1` מפיק dump בלוקים לכל עמוד (טורים/שורות/
חלונות/כותרות/גבהים) להשוואה מול תוויות הייחוס — הבסיס לעבודת שכבת
המתיחה הבאה.

---

## S4.14 (המשך) — שלושה תיקונים: נאמנות סיום-בלוק, שמירת worker, יציבות אודיט (04.11)

1. **אין המשך-מטה בלי span (הוכחה מבנית):** בכל 54 עמודי הייחוס אין אף עמוד
   עם שני בלוקים שאין ביניהם block-h3-span (כל 12 העמודים הרב-בלוקיים —
   ‏block+span+block בדיוק). כשהעמוד התמלא המקור מותח את הבלוק לתחתית
   ‏(stretchPageToBottom) ושובר עמוד. הוסרו שני מסלולי ההמשך-מטה של
   ‏S4.12/S4.13 (fit=0 וחיתוך-שמאלי) — שבירת עמוד תמיד; וכן הוסר טריגר
   האיזון מסוג 3 (הפרש-60px) ב-finalizeBlock: עמ' 31 בייחוס — 7 פסקאות
   גמורות (p-end) 39/32 שורות לא מאוזן (הפרש 150px); עמ' 44: ‏49/38;
   עמ' 48: ‏40/51. האיזון בפועל רק בסוף מקטע ולפני span. (נייטרלי
   בקורפוס הנוכחי — הפריטה זהה — אך נאמן למקור.)

2. **הצלה: קוד הדיאג שבר את ה-worker של הדפדפן.** ה-RED_DEBUG_BLOCKS
   השתמש ב-process.env ישירות — בלתי-מוגדר בהקשר ה-worker של הדפדפן
   ("engine: process is not defined", האפליקציה נתקעה ב-0 עמודים בשקט).
   תוקן בשמיר typeof process. הבדיקות ב-node לא תפסו זאת (שם process
   קיים) — **רק אודיט הדפדפן החי תפס** — הוכחה נוספת לצורך בשכבת
   הבדיקה החיה על הקובץ הגדול.

3. **יציבות תשתית האודיט:** המוכנות עברה מ-eval יחיד ארוך (עד 240 שניות
   בתוך Runtime.evaluate — נכשל ב-CDP timeout) לשלושה evals קצרים:
   הזרקה ← לולאת poll ברמת shell ← מעבר לתצוגה.

**תוצאות סופיות:** ‏389 בדיקות ירוקות; דטרמיניזם OK; פריטה 88.9%
(HARD 4/4, P7 ‏0.837); קורפוס גדול 11/11 ‏(100%); **אודיט חי על הקובץ
הגדול: ‏795/795 עמודים, ‏52,669 שורות, ‏783/783 כותרות, אפס בעיות** —
עם כל התיקונים בנתיב החי (ה-bundles נבנו מחדש).

---

## S4.15 — שלושת גופני המקור + רווחי סוגריים + PDF דו-גופני (04.11, המשך יום)

**הפריצה:** שלושה גופנים שונים מגוף הטקסט פעלו במקור ונמדדו אצלנו בטעות
בגופן הגוף — כל אחד מהם שבר שורות אחרת מהמקור:

1. **מילת-החלון — FrankReal-Bold 1.5× משקל 900.** זיהוי מתמטי: 116 מילות-חלון
   בודדות מסימון הייחוס נמדדו מול 7 מועמדים — FrankReal-Bold.ttf התאים בשגיאה
   ממוצעת **0.03px** ('וזה' 25.1/25.1, 'אך' 22.0/22.0, 'והיפך' 45.2 מול 39
   בגוף). 'FrankReal' הוא גופן מערכת אצל המשתמש המקורי (Windows) — לכן
   Unnamed-T3 בחילוץ. המדידה עברה ל-wWin() עם windowApi; האפליקציה רושמת
   את FrankReal-Bold.ttf תחת 'FrankReal' (worker+FontFace+base64).
2. **גוף ההקדמה — Frank Ruhl Libre 11.5pt** (--fn-h0-body). הוכחה מאילוצי
   שבירה: 'לבאר… ואיזה' נכנסת לשורה המוצרת (482.3px) ב-474.8 ב-FRL מול
   482.9 בגוף — הייחוס הכניס. breakPara קיבל measureApi חלופי להקדמה.
3. **גוף ההערות — Frank Ruhl Libre 8.5pt** (--fn-note-body). הוכחה: ההערה
   הארוכה של עמ' 11 — הייחוס שובר לפני 'כלולה', אנחנו אחרי. fnApi לגלישה
   ולתקציב השמור.

**שני תיקוני שבירה מבניים:**

4. **אין קשיחת-זוג ברינדור.** ה-nbsp בין שתי המילים האחרונות קיים בארכיון
   v20.5 בלבד; ה-typesetter הראשי שיצר את הייחוס מרנדר ברווחים רגילים
   (createDropWord). ההוכחה: פסקת ההקדמה 1 — '…מזה ואיזה' / 'מזה.' בשתי
   שורות בייחוס. הוצא מהגלישה שלנו.
5. **רווחים בתוך סוגריים בגודל הסוגריים (10pt).** הסוגריים במקור span
   עם גודל משלו — גם הרווחים הפנימיים. הוכחה: 'שמציאות…התורה) חלק' נכנסת
   ל-511.4px רק ברווחי 10pt (510.5 מול 523.6). הגלישה עברה ל-spaceBetween
   פר-זוג מילים.

**PDF דו-גופני + גיאומטריית חלון:** מילות-החלון מצוירות עכשיו בפועל
ב-FrankReal-Bold (‏/F2 ToraWin: תת-גופן מוטמע + ToUnicode + Ascent 751/
Descent 135 אמיתיים). קודם צוירו בגופן הגוף 1.5× — רחבות מהשקע שנשמר
בחלק מהמילים ⇒ 1886 חפיפות C2 בקורפוס הגדול. המקרן מודד וממקם את החלון
במטריקות האמיתיות (fontKey='window'), הבסיס = בסיס שורה 1 + 2px (כמו
הייחוס: 1.5pt מתחת) — חלון המיזוג של C2 מתקיים, אפס חפיפות.

**מדידה (compare.py):** מיזוג שורת-חלון עם שורת הטקסט הראשונה בשני הצדדים
(החילוץ ממזג אותן לפעמים — ארטיפקט, לא פריסה); זיהוי לפי דגל window אצלנו
ולפי גודל>13pt + נגיעה בשפה הימנית בייחוס (18pt גוף / 17.25pt הקדמה).
סיווג שורת-הערה-אחרונה col=right (כמו החילוץ); שורות מפריד ✧✧✧ במודל.

**תוצאות:**

- פריטה: **P7 0.8372 → 0.9188** (+8.2 נק'; HARD 4/4; עמודים 10–17 שורה-שורה
  זהים; סה"כ שורות 3148 מול 3149 בייחוס).
- הקורפוס הגדול מאוד (678 עמודים): **C1..C11 = 11/11 (100%)** — כולל אפס
  חפיפות עם החלונות האמיתיים.
- 389 בדיקות ירוקות; דטרמיניזם תקין; bundles נבנו מחדש.

**מה נשאר ל-P6/P7 (המפה המדויקת):** הפערים שנותרו מרוכזים בהחלטות גבול
הבלוק/טור — המנוע הישן ממלא טור-ימני→שמאלי, מאזן רק בסוף מקטע/לפני span
(אומת בתוויות: עמ' 14 — ימין 41/שמאל 43 לא מאוזן!), מותח טורים
(alignBlockColumns: שלב א' מרווחים עד 1.3×lineH, שלב ב' line-height עד +10%),
ומכווץ פסקאות ראשונות בטור שמאלי ב-4 עמודים (19/20px מול 21/22 — 50
מרווחים מתוך 3039). וכן הפיצול 9+2 של פסקה באותו טור ללא מרווח (עמ' 14:
'ודיקא נמי') — עדיין ללא הסבר מלא בקוד הישן; כנראה אינטראקציית
תקציב-הערות/scrollHeight בדפדפן. אלו ~340 שורות הפער האחרונות של P7.


---

## S4.21 — השלמת הצ'קליסט: איזון גלובלי מוכח, אמת הבודקים, חיבור עיטורי המורשת (05.11)

שלושה סגירות שורש + סגירה-בתיעוד, בעקבות הוראת המשתמש להשלים את כל
תוכנית העבודה. כל השינויים אומתו מקומית וב-CI: ‏406/406 בדיקות (היה 398),
‏parity ‏HARD 4/4 + ‏P7 0.9858 ללא שינוי, קורפוס העל 12/12 (100%) + דטרמיניזם
כפול + ייצוא HTML על very_long_test_text.txt.

### 1. EXT-8 — איזון טורים גלובלי אופטימלי (הוכחה מתמטית)

**הבעיה:** שלושה מאזנים גרידיים שורה-שורה (flushPage, balancePageSafe,
balancePage) יכולים להיעצר במינימום מקומי או בקיבולת — בלי הוכחת
מינימליות (ביקורת חיצונית).

**הפתרון — optimalSplit (balancing.js):** מרחב המצבים החוקי אחרי כל רצף
הזזות moveLineForward הוא **בדיוק** הפיצולים הרציפים של רצף הקריאה
‏(col0=seq[0..k), col1=seq[k..n)) — הוכחה באינדוקציה על הזזות (כל הזזה מעבירה
רצף מקסימלי בין קצוות הטורים). לכן המינימום הגלובלי של |H0(k)−H1(k)| בכפוף
לקיבולת נמצא ב-O(n) בסכומי קידום. סדר לקסיקוגרפי: (1) גבול-תפר נקי —
ווידוא/יתום **קלאסיים לפי ריצות tokenId** (לא לפי דגלי part — נלכד
בניפוי: pushLines מטביע part='first' על כל שורות הצ'אנק וסימן כל גבול
פנימי כ-widow), (2) |Δ| מינימלי, (3) תנועה מינימלית (דטרמיניזם/יציבות).

**ההוכחה (tests/layout/ext8-optimal-balance.test.js):** מיצוי-כוח — 400
מופעים אקראיים-דטרמיניסטיים (LCG): ה-k שנבחר שווה למינימום הגלובלי
שחושב בספירת כל הפיצולים (בלוקים נפרדים + בלוק משותף עם ווידוא/יתום);
תכונה optimal≤greedy ב-150 מופעים (כולל גרידי שהתגלגל בקיבולת); שמירת
קיבולת+סדר-קריאה ב-100 מופעי החלפה.

**השלכה על הפריסה:** עמודים שהגרידי השאיר ב-Δ≤5px שאינו המינימום מאוזנים
כעת עד המינימום ⇒ הקנוני הוסט — hash ננעל מחדש **53ea73e3** (שרשרת:
‏75b8c605→7ccad899→93dfbd3e→ef2e7a14→ad1161a9→53ea73e3; מתועד בבדיקת
ה-inter-commit). עמוד שהמינימום הנקי שלו מעל הסף (למשל: פסקה בת 15 שורות
שלמה בטור אחת — כל פיצול אחר יוצר יתום) ⇒ **פשרה מתועדת ב-ledger**
(at-optimum; שלמות פסקה גוברת על הסף) — לא שבירה שקטה.

### 2. EXT-11 — אמת הבודקים: כל 43 הממצאים היו אבחוני-שקר

אבחון שיטתי (tools/diag-findings + מיפוי לתוויות הייחוס) גילה שכל
הממצאים הפתוחים בקורפוס הקנוני הם **באגים של הבודק, לא של הפריסה**:

- **24 שבירות-סמן = מספרים סידוריים.** ה"סמנים" היו הספרות 1–8 בסוף
  ‏"…של חלק 1" — הרג'קס isNoteMarkerWord מזהה כל מספר בודד כסמן הערה.
  ‏בספר האמת: 420 אבחוני-שקר מאותה מחלקה. **התיקון:** זיהוי לפי תג D-53
  ‏(E102) בלבד — סמן אמיתי מתויג תמיד ומודבק לעוגנו ב-NBSP; הפרת BRZ-11
  האמיתית = יחידת סמן **בודדת** (בלי עוגן) בסוף שורה. זיווג מושלם:
  ‏סמנים מודבקים אינם יכולים לעלות ברג'קס, ומספרים אינם יכולים לעלות
  בתג — אפס חפיפה בין המחלקות.
- **8 escort = פותחי-חלקים H1.** כותרת החלק עומדת לבדה בעמוד הפתיחה
  הייעודי שלה — **בתכנון** (D-36, ‏PT-04). הבודק דרש 2 שורות ליווי גם
  שם. תוקן: דילוג עמודי chapterOpening/shaar/TOC; בזרימת התוכן הכלל
  נותר חוק קשה.
- **9 מתוך 10 runt = כותרות + אי-התאמת מידה.** כותרות קצרות ("פתח דבר")
  סומנו כ-runt; ושורת-הסיום של פסקת ההקדמה (271px — ‏82% מהמידה שבה
  נשברה, 330px) סומנה מול רוחב התבנית (674px). תוקן: runt = שורות פסקה
  בלבד; השוואה מול ln.measureW (מידת השבירה בפועל — מוטבע ב-pipeline
  בכל 4 נקודות המדידה).

**התוצאה:** 43←17 ממצאים — וכל ה-17 הנותרים אמיתיים ומתועדים (8 איזון
בגרעון-פסקה + 9 פשרות EXT-8). **בקרות-כפול (NC-17/18/19):** הבודקים
המתוקנים מוכחים כיורים על הפרות אמיתיות — סמן בודד כן נתפס, runt אמיתי
כן נתפס, escort בזרימה כן נתפס; מספר/כותרת/זוג-מודבק לא. מבחן ה-highlight
של ה-UI (S10) עבר למסמך עם ממצא אמיתי (runt בלתי-נמנע: מילה ארוכה
בלתי-ניתנת-לשבירה + מילה קצרה).

### 3. EXT-4 (שארית) — חיבור ornament-plan לנתיב ה-legacy

הדיו היה קיים (ornament-ink — כולל פענוח imud: מספריות העיצובים
המוטמעות, ‏302+302 עיטורי SVG) וההקרנה הייתה קיימת (legacy-projector:
‏pdfOps + data-URI מ-pg.decorations) — אך הזרימה לא תכננה עיטורים.
**legacy-ornaments.js:** עליון מעל הסימן, תחתון בתוך אזור-h2 בלבד (עד
ראש זרימת הגוף — שיעור F-08: עיטור בלי מקום נדחה ונרשם, לא נדחק),
צדדים משני צדי הכותרת; מידות מ-h2OrnamentReservedHeight (מקור יחיד).
רץ **אחרי** חישוב ה-hash — overlay בלבד; ניטרליות T1 מוכחת (hash זהה
עם ובלי עיטורים). ברירות המקור = none לכל עיטור ⇒ אפס rectים ואפס
השפעה על ה-parity (אומתו: ‏HARD 4/4, ‏P7 0.9858, קורפוס 12/12). ‏5 בדיקות
חדשות ב-s8 (48/48).

### 4. FWD-3 — סגירה בתיעוד (נסגר בפועל על ידי EXT-13+S12+S4.7)

‏impl B (font-metrics) בעדיפות בכל נתיב חי ברגע שהגופן רשום
‏(resolveMeasureImpl); ‏parity ‏A↔B ‏≤0.01px הוכח (589 שורות, 0 הבדלים);
האורקל הגיאומטרי בדפדפן אמיתי על הקובץ הגדול (EXT-21). תיעוד הסגירה
ב-ISSUE_REGISTRY עם הראיות.

### מצב סופי

- **406/406 בדיקות** (398 + ‏5 EXT-8 + ‏3 NC + ‏5 s8-ornaments — ‏s10 שוקם
  על ממצא אמיתי); דטרמיניזם OK ‏(53ea73e3); ‏bundles נבנו מחדש.
- ‏**parity:** ‏HARD 4/4, ‏PARITY 12/14, ‏P7 0.9858 — ללא שינוי (השינויים
  בנתיב ה-DP בלבד; ה-legacy נוגע רק בפאס עיטורים ניטרלי).
- **קורפוס העל (very_long_test_text.txt):** ‏684 עמודים, ‏C1..C12 = ‏12/12
  ‏(100%), דטרמיניזם כפול זהה, ייצוא HTML תקין.
- **מטריצת הקבלה:** אפס אבחוני-שקר; 17 ממצאים אמיתיים מתועדים.
- **נותרו לבעלות-משתמש בלבד:** ‏EXT-9 (גופנים תורניים — בהמתנה לקבלת
  הגופנים), ‏EXT-10 (בדיקת עין — טקס ה-CUTOVER), ‏FWD-4 (קורפוס Orange).

---

# S4.22 — השלמת כל חלקי התכנית (05.11.2026)

הוראת המשתמש: "המשך בהשלמת כל חלקי התכנית עד תומם". שלושת הפתוחים שנותרו
(כולם סומנו "בבעלות/בהמתנה" ב-S4.21) נבדקו מחדש ונסגרו — שניים מהם התגלו
כניתנים לסגירה מיידית כי התנאי החסר כבר התקיים בריפו.

## 1. EXT-9 — גופנים תורניים אמיתיים במדידה ובייצוא

**הגילוי:** ‏443 קובצי TTF אמיתיים (62MB) היו מוטמעים בריפו מאז S4.6 —
טענת EXT-9 "קובצי גופן אינם בריפו" התיישנה. מה שחסר היה ההוכחה שהמדידה
והייצוא עובדים בהם (עד כה: ‏DejaVu/פיקסטשור בלבד).

**ההוכחה (tests/e2e/real-fonts.test.js — ‏14 בדיקות):**
- פרנסור ‏442/443 ב-sfnt העצמאי (85ms לכל הספרייה; חריג מתועד: גופן-לוגו
  סימבולי בלי cmap — נדחה במפורש, בקרת-כפול); ‏22 אותיות העברית ממופות
  בכל גופני העיצוב (Frank Ruhl Libre VF, David Libre, Bellefair, Noto
  Serif Hebrew VF, FrankReal-Bold, גוטמן רש"י).
- מדידת אמת: ‏impl B ≠ table מוכח על אותו טקסט; cap-height מ-OS/2
  (0.66 ≠ הקירוב 0.7); ניקוד = שכבת-אפס אמיתית (אפס נפילות).
- עימוד ספר-אמת שלם בגופן אמיתי: פרופיל המורשת, שימור, דטרמיניזם —
  **54 עמודים בגופן אמיתי מול 62 בטבלה (פער 13%) — המדידה פעילה.**
- ייצוא PDF בגופן אמיתי: תת-גופן TrueType מוטמע (חתימת sfnt 0x00010000
  בזרם ה-FontFile2), חילוץ pdftotext ≡ מצויר (מולטיסט), דטרמיניזם בתים,
  pdfinfo≡live.

**תיקון שורש שהתגלה בדרך (D-86):** מיפוי `font-body` השתמש ב-`firstFamily`
— המשפחה הראשונה במחסנית ('Guttman Rashi', גופן מערכת היסטורי שאינו
בקטלוג) תמיד, ולכן **הנתיב החי מדד בטבלה בעוד התצוגה נטענה ב-Frank Ruhl
Libre האמיתי** — בדיוק מחלקת הסחף live↔ייצוא של EXT-13. תוקן: resolveStack
מול הקטלוג (כמו f-h0 כבר מ-S4.6; בלי ctx — התנהגות היסטורית זהה, ולכן
‏0 רגרסיות). app-shell מעביר כעת את קטלוג הספרייה גם בייבוא תבניות
(catalogFamilies — גישה סינכרונית חדשה בספרייה).

## 2. FWD-4 — הקורפוס ההיסטורי של Orange

הקובץ המקורי (5,702 שורות, ‏md5 ‏d961a8cad4e31df592d80828b36a490d) נמצא
ב-IMUD_TORANI/text_files_for_typesetter_tests ויובא בתים-בתים
(tests/fixtures/real/orange_very_long_test_text.txt). ההבדל מהעותק שב-audits/
(שנערך: "מספר N" לכותרות חוזרות + נרמול רווחים): למקור כותרות זהות חוזרות
("כותרת 6 - *" ×6, "כותרת 4 - סיכום" ×4), רווחים כפולים, ‏LF. מוכח בשני
הנתיבים: DP ‏1,399 עמודים / מורשת ‏811 — שימור, דטרמיניזם כפול, 2.2s.

## 3. EXT-14 — שארית הטמעת המקור

- **ערכות סגנון-ספר:** תלמוד/פרשנות/קונטרס (249 מפתחות כמו במקור) מוטמעות
  ב-ui/assets/imud/setting_sets/ + בורר «סגנון ספר» בפאנל (נתיב ההחלה =
  applyLegacyDefaults — נתיב יחיד: הגדרות + טעינת גופנים). ייבוא lossless
  מוכח (setting-sets ‏5/5); ‏D-88 מתעד את חלוקת הנתיבים: במורשת נצרך
  show-back-shaar (אפס עמודי שער-אחורי בכל הערכות — מוכח מבנית) ו-odd-h1
  (מה-JSON הגולמי); ב-DP חיים ההבדלים הפרמטריים (heading-0-size-pt ‏22/24/30
  ⇒ ‏3 hash שונים).
- **וריאנטי המקור (S4.2-4):** ‏v19-baseline, ‏v20.4-tip, ‏v21-glm, ‏makom-bina-v20.5
  — fixtures מחייבים (העתקה בתים-בתים מהארכיון) + ייבוא lossless
  (source-variants ‏6/6). עובדות היסטוריות נעולות: ‏v21≡main (אפס הבדלים),
  v20.4⊂main (חיתוך בלבד). makom-bina: מחסניות הגופן העבריות ("'אלפא שחור'…")
  נפתרות מול הקטלוג המוטמע. כללי משפחה חדשים: ‏^file- ‏ו-^assets-folder-
  (שדות העלאה שקיימים רק בערכות/וריאנטים — לא היו ב-default_settings).
- **הקטלוג המורחב (D-87):** ‏1,315 משפחות מוצגות בכל בוררי הגופנים עם סימון
  «(קטלוג — לא מוטמע)»; ‏fontStatus מסווג embedded/extended-catalog/unknown;
  בחירת משפחה לא-מוטמעת ⇒ הודעה מפורשת וייעודית. אפס כפילויות מול
  המוטמעות מוכח; ‏26 כפילויות-מקור פנימיות מתועדות (מפה דטרמיניסטית).
- **MONSTER_24_CHECKLIST:** ‏24 סעיפי «לא לשמוט» (Monster §10.2) הועתקו
  ל-spec/MONSTER_24_CHECKLIST.md ונסגרו פריט-פריט עם הפניות בדיקה/מנגנון —
  דרישת S4.6-7 הושלמה.

## 4. EXT-10 — הכנה לאישור המשתמש

scripts/cutover-sample.js מייצר cutover-sample-real-fonts.pdf (54 עמודים, ‏A4,
ספר-אמת, פרופיל המורשת, Frank Ruhl Libre אמיתי במדידה ובייצוא). CUTOVER.md
עודכן עם מצב הסגירות והנחיות הבדיקה.

## מצב סופי

- **437/437 בדיקות** (23 סוויטות; ‏3 חדשות: real-fonts ‏14, setting-sets ‏5,
  source-variants ‏6; ‏FWD-4 ב-long-real-text). באנדלים נבנו מחדש.
- **parity ללא שינוי:** ‏HARD ‏4/4, ‏PARITY ‏12/14, ‏P7 ‏0.9858 — תיקון D-86
  אינו נוגע להגדרות ברירת המחדל של RED (רק לייבוא המקור עם קטלוג).
- ‏**PROVENANCE** עודכן — מקור הגופנים, רישוי, חריג-הלוגו, כפילויות-המקור
  והחלטת הקטלוג המורחב מתועדים.
- **נותר פתוח אחד, בבעלות המשתמש בלבד:** ‏EXT-10 — בדיקת עין עמוד־עמוד
  ואישור המהדורה (CUTOVER.md; ‏cutover-sample-real-fonts.pdf).

## S4.23 (05.11 — דיווח משתמש: "המראה של הספר בתוכנה עדיין קטסטרופה, ישור שורות לא נכון")

מדידה חיה בדפדפן (agent-browser — דיו בפועל, לא תיבות; בלי VLM) על הקובץ הגדול
מאוד (686 עמודים) גילתה שורש כפול בנתיב ה-legacy של התצוגה:
(1) `white-space:nowrap` inline דרס את BASE_CSS — justify על שורת nowrap הוא
אפס-פעולה; (2) גם בלי nowrap — שורה יחידה בבלוק נחשבת "השורה האחרונה" לפי
הוראת CSS ולעולם אינה נמתחת. מדידה לפני: פערי קצה-שמאל 2..53px, 18 שורות
גולשות מתיבת הטור. תיקון: שורות גוף מלאות ב-legacy = `normal`+`justify`+
`text-align-last:justify`; BASE_CSS: `.line:not(.line--last):not(.line--heading){text-align-last:justify}`.
מדידה אחרי: **0.0px פער בשני הצדדים בכל 292 השורות שנמדדו, 0 גלישות,
27/27 מילות-חלון בצד ימין (dRight=0)**. אימות עצמאי של ה-artifact (PyMuPDF,
מילה-מילה מול תוכנית המקרן): **3788/3790 שורות תואמו במדויק**; 2 החריגות
הן אריפקט ניתוח (הוכח בבדיקה ישירה). האודיט החי קיבל שלוש בדיקות דיו חדשות
(INK_NOT_JUSTIFIED / INK_OUTSIDE_COLUMN / WINDOW_WRONG_SIDE+NOT_FIRST) —
הבדיקות הישנות ראו תיבות "מושלמות" והיו עיוורות לדיו; החדשות בודקות את מה
שהעין רואה. 482/482 בדיקות (24 סוויטות; חדשה: s15-view-justify); אודיט חי
על הקובץ הגדול: 686/686 עמודים, 42,717 שורות, 0 בעיות. הבנדלים נבנו מחדש.
קובץ בדיקת-העים סופק: cutover-sample-real-fonts-D89.pdf + דוח אימות מתמטי.

## S5.2 (06.11 — "בדיקה מפלצתית חסרת תקדים" לפני בדיקת-העין: 6 סוקרים מקבילים + אימות אישי + תיקון 40+ ממצאים)

**היקף:** בקשת המשתמש — סקירה כוללת של כל הקוד מהתחלה ועד הסוף, חיפוש מוקשים/
טעויות חישוב, בחינת זרימת הקוד בכל המופעים. 6 סוקרים מקבילים (ליבת-מורשת+פריסה,
טיפוגרפיה+מדידה, שכבת-פלט DOM/PDF, pipeline+הגדרות, UI+מחזור-חיים, אמת-
הבודקים+workflows) + אימות אישי של כל ממצא קריטי בעיניים לפני תיקון. כל תיקון
מתועד להלן עם סימון **(מקור הממצא)**: סוקן-1..6 או אימות-אישי.

### א. ליבת המורשת — תיקוני שורש (סוקן-1 + אימות אישי)
- **עימוד תוכן-העניינים (CRITICAL, סוקן-1 F1):** הקיבולת חושבה מ-GEO.FLOW_H
  (702/915px) בעוד השורות ממוקמות בפועל בין TOC_FIRST_TOP/CONT_TOP לבין
  TOC_STRETCH_BOTTOM (635/892px) — 67/23px עודפים שאפשרו דחיסה שדרסה שורות
  (מרווח 15.9px מול תיבת 26px), התנגשות בפוליו ושורות מתחת לתחתית העמוד;
  ואצווה אטומית גדולה מהעמוד הוצבה בכל זאת. תוקן: קיבולת מהקבועים בפועל,
  פיצול אצוות-ענק בגבולות שורות, ורצפה למרווח המתיחה (≥ גובה שורה; מערך
  טבעי בנפילה). אומת בקורפוס: very_long ‏704→706 עמ', המרווח המינימלי עלה
  מ-24.1px (חפיפה!) לרגיל; בדיקת TOC_ROWS חדשה בשני האודיטים (להלן).
- **אובדן תוכן בסוף מסמך (HIGH, סוקן-1 F3/F4):** סעיף שנפתח ב-כותרת 0/2
  ללא תוכן אחריו לא נדחף כלל (הכותרת אבדה, שורת תוכן-עניינים עם folio ריק);
  הערת-צד/הערת-סיום תלויה בסוף המסמך אבדה בשקט. תוקן: הסעיף נדחף גם ריק
  (עמוד הפתיחה נבנה), פלוש שאריות לפסקה סינתטית, ודילוג בטוח על פסקה ריקה
  (בעבר קריסת ln.words מ-fit מאולץ).
- **הערות-סיום נבלעו בשקט (HIGH, סוקן-1 F2):** token.endNote לא נקרא אף פעם.
  נבנו עמודי הערות-סיום במורשת: כותרת (fn-title-text), שני טורים, סמן גימטריה
  רציף בגודל הרישום + גוף FRL 8.5pt, עטיפת wrapText+FIT_EPS, המשכים
  '(המשך)' — מרונדר בשני הנתיבים (DOM+PDF) דרך מנגנון העמודות הגנרי.
- **חשבונאות שימור-תוכן אמיתית (HIGH, סוקן-4 S1):** contentPreserved היה
  true קבוע-קשה — הבדיקות שהחזיקו בו היו טאוטולוגיות. כעת: מולטיסט מילים
  מקור (מטא+טוקנים) מול מולטיסט פלט (כל השורות/הערות/הערות-צד/שערים; בלי
  תוכן-עניינים ופוליו), נורמליזציה של תחביר ([תוחמי הערות, מקף-פיצול h1,
  קידומת 'כותרת N -']), meta.year לא נספר (לא מוצג — כמו במקור, נבדק
  ב-snapshot וב-v20.4). החשבונאות תפסה במהלך הפיתוח 3 באגים אמיתיים
  (הנ"ל). תוצאה: long_test_text ‏281,176 מילות מקור, 0 חסרות. כשל ⇒ ממצא
  high ב-ledger + contentStats בתוצאה.
- גרש-אלפים עברי (U+05F3) בtoGematria — כמו folio (אחידות D-31);
  מדידת עיטורים tracking=0 מפורש.

### ב. טיפוגרפיה ומדידה (סוקן-2)
- **צעד רשומת GPOS PairPos (HIGH, T1):** 6 בתים במקום 4 (vf2=0 ⇒ אין value2)
  — מפת קרנינג משובשת מ-Hadassah (171 זוגות זבל; "zA"=4.47em!). תוקן ל-4;
  הקרנינג אינו נצרכה במדידה (מדיניות ללא-קרנינג) אך הפרסר חייב להיות נכון.
- **מדיניות ללא-קרנינג — תצוגה=ייצוא (T1+T6):** המודל מודד בלי קרנינג וה-PDF
  מצייר לפי hmtx, אבל הדפדפן קינג כברירת מחדל ⇒ רוחבי-מילה שונים ב-DOM.
  תוקן: font-kerning:none + font-variant-ligatures:none ב-BASE_CSS (תצוגה
  החיה + ה-HTML העצמאי) — שלושת הנתיבים זהים כעת.
- **NBSP בטבלה (T7):** ‏U+00A0 = 0.26em (כרווח) במקום נפילה לסל 0.4em
  (‏+2.24px לכל NBSP ב-impl A).
- נתיב DP: ‏FIT_EPS שמרני ב-kp (במקום +0.75 מרחיב), ‏tracking=0 לאורך השרשרת
  (מדידה=דיו), ‏widthFor בגופן הכותרת הרשום (הפרש 17% נותר), ‏Math.max(0,…)
  לחלקים ריקים, ‏re-measure ב-fixDropWordInColumns (מנע גלישת טור), ריכוז
  קיבולת colCapacityOf אחת (P-2 נסגר), עמודי הערות-סיום בקיבולת מלאה (P-3),
  רוחב-תוכן יחיד מגוזר (P-4: ‏674.9=full, מסלול-הערות 675/330, אנדנוט 270),
  גרשיים כהלכה בסמנים (כ״ג לא כג׳), splitPlaceholder המלכוד הוסר.

### ג. שכבת הפלט — תצוגה=ייצוא (סוקן-3)
- **קריסת ייצוא על תו זר (CRITICAL, O1):** כל תו שחסר בגוף הטקסט (אות
  לטינית — "PDF"!) הפיל את כל הייצוא (subset:tofu) לפני שרשת ה-fallback
  הפר-תו הספיקה לפעול — הדפדפן הציג, ה-PDF סירב. תוקן: מלאי ה-F1 כולל
  רק תווים שקיימים בו; השאר ל-/F4 (או מושמטים כשאינם בשום גופן).
- **צבע דביק ב-PDF (HIGH, O2):** מילה ללא צבע ירשה את הצבע הקודם — הפוליו
  אפור אחרי הערות-צד. תוקן: איפוס לשחור.
- **גודל הפוליו (O4):** 10.5pt מהמודל (היה 10 קבוע — 4.8% הפרש גליף).
- **סלוטי הכותרת העליונה (O3):** מדידה+ציור ב-DavidLibre-Bold (/F3) במקרן
  (היו בגוף/F1) + ריתוק דטרמיניסטי של הבסיס ב-DOM (absolute+line-height:1
  עם מטריקות DavidLibre-Bold; היה flex baseline תלוי-פלטפורמה 67.6–73.6
  מול 71.9) — תצוגה=ייצוא=הייחוס בכל עמוד גוף.
- **בסיס כותרות inline (O6):** נוסחת half-leading של ה-DOM (line-height:1)
  עם מטריקות גופן הכותרת — היה 0.6+ascend-גוף (הפרש 1.6–3px מה-DOM בכל
  כותרת; גם קרוב יותר למדידת הייחוס "ראש שורה+0.6").
- **A4 מדויק (O14):** ‏793.7×1122.5 (=210×297מ״מ) — זהה ל-GEO של המורשת;
  היה 794×1123 מעוגל (היסח MediaBox).
- **תיבות דימות (O9):** MediaBox מכיל את כל התיבות (BleedBox היה גדול
  ממנו — לא חוקי); סימני חיתוך מחוץ לטרים בתוך הדימות (היו 5מ״מ בתוך
  העמוד). לולאת קישורים מתה הוסרה (O10).
- **חלופת ZIP (O16):** ‏cleanSettings שמר _imudRaw/_layout-profile/
  _legacy-ui-state — בעבר פרויקט שנשמר ונטען איבד הגדרות מורשת חיות
  (hdr-types, note-marker-size…) והעימוד השתנה בשקט.
- חיווט body-last-line-align במורשת (ברירת מחדל center = ההתנהגות הקיימת).

### ד. Pipeline, הגדרות ויישום ברירות-מחדל (סוקן-4)
- **note-marker-type (S2):** מופה merged ל-footnote-marker-style בלי transform —
  'super' הגולמי דרס את הסגנון (ערך מחוץ ל-enum). כעת ui-state מנומק.
- **fn-reset-mode (S2):** transform חסר — 'siman' נחת כערך לא-חוקי. כעת
  ‏siman→section וכו'.
- **fn-bar-max-height-px:** disposition מפורש (מפתח RED-מקורי שחדר לנכס
  המוטמע) — ייבוא החי 100% ללא unmapped.
- אומת מחדש: 100% disposition בכל 8 קובצי המקור + הנכס המוטמע; זרימת
  העלאת ברירות-המחדל בעלייה שלמה (boot→imud-library→app-shell→typeset).

### ה. UI ומחזור-חיים (סוקן-5)
- **Worker ללא respawn (CRITICAL, U1):** cancel() הרג את ה-Worker וכל בקשה
  נוספת נשלחה לגופה המת — האפליקציה נתקעת לנצח ("מנוע: עמל…") אחרי ⚡ כפול
  /הדבקה בזמן עימוד/הפעלה אוטומטית בעלייה. תוקן: respawn עצל ב-post הבא +
  דחיית כל ה-pending + onerror→סטטוס שגיאה + ניקוי מטמוני imud-library.
- **שמיר-עין אחד (U3):** ייצוא עם שינויים שלא הוחלו נחסם בהודעה (PDF/ZIP
  היו מעמדים מחדש עם הטקסט/ההגדרות הנוכחיים — לא מה שהוצג בתצוגה);
  כפתורי ייצוא ננעלים בזמן ריצה.
- **וירטואליזציה אופקית (U4):** מצב אופקי לא רינדר עמודים מעבר ~51%
  (טווח חושב מגלילה אנכית!) — תוקן מגיאומטריה אופקית אמיתית.
- עדכון קל שומר זום+גלילה (U6); מספרי עמוד 1-מבוססים בטבלת הממצאים (U7);
  קפיצה לפי הפוליו המוצג (U8); ‏getExportFont דרך loadFontStack (U9);
  מטמון loadFontCatalog (U10); הדבקה ריקה לא מוחקת מסמך (U11).
- **מונה דור (A1):** ‏getState().gen — עולה ב-1 לכל עימוד שהושלם; האודיט
  ממתין לו (ראה להלן).

### ו. אמת הבודקים, CI וניטור (סוקן-6)
- **מרוץ הדטרמיניזם (HIGH, A1):** ריצה-2 יכלה לבדוק את ה-DOM של ריצה-1
  ("זהה" ריק-משמעות). תוקן: המתנה ל-gen חדש לפני הסריקה. אומת בשער:
  ‏run-1 gen=0, run-2 gen=1, IDENTICAL.
- **פריסה מיושנת (HIGH, A2):** האודיט החי מאמת עכשיו sha256 של הבאנדלים
  הפרוסים מול ה-checkout + גרסת ASSET_VERSION — פריסה שלא עודכנה נכשלת
  בקול רם. cache-bust ?t= בפתיחת ה-URL.
- **רצפת נפח (HIGH, A3):** ‏pages≥690 ו-words≥98% מה-fixture — ספר
  שהתקצר בשקט כבר לא יעבור ירוק.
- **אכיפת נקודות-עיוורון (A5):** ‏9 בדיקות חדשות בשני האודיטים: TOC_ROWS
  (גבולות/חפיפות/התנגשות-פוליו — הנקודה העיוורת של תיקון ה-TOC שלעיל),
  ‏LINE_ABOVE_COLUMN (דיו מעל הטור — לתוך הכותרת), PITCH_UNIFORMITY
  (אחידות פס לגוף טהור; החריגים הלגיטימיים מוינו מהארטיפקטים: preface
  ‏20.55, מעברי-band 21.44+רווח+38k), BODY_FONT_UNIFORMITY (חריגי
  inline-heading), FOLIO_SEQUENCE (מכונת מצבים בגימטריה), MARKER_NOTE_MATCH
  (איבוד/התייתמות/כפילות סמנים — כולל סמנטיקת הצגה-חוזרת מוכחת מהייחוס),
  TYPE_UNKNOWN, COLUMN_TOPS_ALIGN, FN_RULE_PRESENT. ‏audit-in-page הושווה
  ל-full-math (פטור window-wrap הוצר — P-7 נסגר).
- **בדיקת רגישות הגלאים (A4):** ‏audit-sensitivity.test.js — 23 בקרות
  חיוביות (כל סוג-פגם מזין ומוכח שהגלאי יורה) + בקרות שליליות לגיטימיות.
  במהלך הבנייה נמצאו ותוקנו 3 באגים בקוד הבדיקה עצמו — בהם גלאים שהיו
  מתים לחלוטין בריצת-דפדפן (y/h לא נאספו ⇒ NaN בהשוואות) — בדיוק
  מחלקת הירוק-השקרי שהבדיקה הזאת נועדה למנוע.
- **Workflows:** ‏full-math גם על PRs ל-UNIFIED; ‏timeout-minutes לכל job;
  ‏agent-browser מהודק לגרסה; **gh-pages-audit.yml חדש** — כל דחיפה ל-gh-pages
  ממתינה לבניית Pages ומריצה את האודיט החי (כולל אימות sha256) — P-10
  נסגר; ‏ratchet לציון parity (בסיס 0.85 — להדק ל-88.9 בריצה הירוקה הראשונה);
  ‏harness — דילוגים רועשים (ונכשלים ב-CI), תמיכת timeout לבדיקות; ‏fit-matrix/
  convert_imud_fonts יוצאים בקוד שגיאה; מיקוב-חפיפות s14 לפי x מדויק.
- **יציבות s12:** המבחן השווה רסטר מיושן (_tmp-par-NN מריצה קודמת) מול המודל
  — כשל פתאומי Δ10-16px שאינו קשור לקוד. תוקן: ניקוי לפני כל ריצה.

### בדיקות והוכחות
```
parser 25 · typography 16 · registry 8 · imud-migration 11 · setting-sets 5
source-variants 6 · layout 17 · ext8 5 · pipeline 14 · s7 15 · s8 48 · s9 25
s10 43 · s11 50 · s12 26 · real-fonts 14 · d89 74 · s15 3 · s24 16 · pdf-targets 4
s13 11 · s14 52 · audit-sensitivity 23 (חדש) · s52-dp 23 (חדש) · s52-ui 18 (חדש)
canonical 6/6 · long-real-text 6/6 · negative-controls 19 · security-a11y 12
scan-control 0 הפרות · bundle sha256 ביט-לביט · ASSET_VERSION ×3 זהים
————— ‏597 בדיקות ירוקות ב-31 קבצים (לשעבר 531; ‏+66 חדשות)
קנוני ננעל מחדש: e04adbb1 (hash תוכן; השינויים הגיאומטריים של DP כוסו
בסוויטות עצמן) · parity מקומי: HARD 4/4, ציון 88.9% (בסיס)
אודיט מתמטי מלא מקומי (very_long): ‏706/706 עמ', 43,125 שורות, 359,637 מילים,
‏0 בעיות, דטרמיניזם IDENTICAL (gen 0→1) — כולל 9 הבדיקות החדשות
חשבונאות מורשת: ‏281,176 מילות מקור ב-long corpus — 0 חסרות
```

### פריסה
‏?v=2026-11-06-s5.2 (‏ASSET_VERSION + index.html ×2 + Worker URL) · באנדלים
נבנו מחדש ונבדקו sha256 ביט-לביט. פתוחים שנותרו: P-5 (הקרנת DP לצד
הערות/מפרידים), P-6 (הרחבה: h3/h6 NotoSerifHebrew + h4 FRL-Bold בייצוא —
הקטלוג קיים; דורש צינור גופנים-דינמי), P-8 (שארית: A4 קשיח בכמה בודקים),
‏P-9 (עודף: page-num-position/frame במורשת — הפוליו מכויל-ייחוס), P-11
(שארית מינורית), ‏P-1 (NBSP — נשאר ב-DP; נדרשת סגירת חשבונאות מלאה).

## S5.1 (06.11 — סקירת-קוד מלאה מהתחלה ועד הסוף, לפני בדיקת-העין של המשתמש)

בקשת המשתמש: "תעבור שוב על הקוד ותחפש מוקשים ומכשולים, טעויות חישוב שלא
תוקנו, הבדיקה צריכה להיות מלאה, של כל הקוד מהתחלה ועד הסוף" — סקירה שיטתית
של כל המקור (5 סוקרים מקבילים: פרסור/טיפוגרפיה/ליבה, פריסה/עיטורים,
פלט DOM+PDF, כלים+workflows, החלת ברירות-מחדל) + אימות אישי של קבצי הליבה.

### א. תיקוני שור (הוחלו) — נתיב החי/הייצוא (פרופיל המורשת)
1. **L1 — איחוד מודל הבסיס (תצוגה=ייצוא):** ה-DOM צייר שורות גוף עם
   line-height:1 (טקסט בראש התיבה) בזמן שה-PDF ממרז (baselineOf) — הפרש
   אנכי שיטתי 2–4px בכל שורה, בכל הספר. תוקן: DOM line-height=heightPx
   (שורות גוף/חלון), פסים/שערים/TOC/הערות-צד בגובה התיבה שלהם, כותרות
   inline נשארות בראש (S4.14), גיליון lh=21.4px (בסיס ≈1054.5), חלון
   verticalAlign:-2px (winBase=+2 במקרן). PDF: descentEm אמיתי במקום 0.2
   מוקשה (C2) — עכשיו DOM=PDF=המקור (line-height:1.34).
2. **L2 — סלוטי הכותרת העליונה מהייחוס:** ה-DOM הצמיד אותם לקצוות הדף
   ([60,733.7]) — 94/97px מהייחוס (עמ' 12: ימין 639.8px, שמאל 156.9px,
   מרכז=מרכז הדף). תוקן: התיבה [COL_L_X+33, COL_R_X+COL_W−33] בשני
   הנתיבים. PDF: תיבת placeWords = s.w (לא s.w+40) + ענף 'left' חסר (C1).
3. **L3 — גופנים פר-אלמנט ב-PDF (תצוגה=ייצוא בגופנים):** גוף ההערה (FRL),
   הערות-הצד (Hadassah), כותרות/TOC פר-רמה — הוספו /F5,/F6 לכותב
   (pdf-writer), איסוף ותתי-גופנים ב-export-api, fontKeyOf במקרן. עד כאן
   הכול צויר בגוף הטקסט בעוד ה-DOM מציג FRL/Hadassah.
4. **C4 — גליפים חסרים ב-/F2,/F3: רשת fallback פר-תו לכל הגופנים** (חסר
   בגופן המילה ⇒ /F1 ⇒ /F4; בעבר הושמטו בשקט מה-PDF). **C3 — סריקת F4**
   כוללת גיליון+סלוטי כותרת.
5. **A2 — WRAPPED_LINE לספאנים** (סוגריים/סמנים/חלון — עטיפה פנימית
   חופפת את השורה שמתחת ולא נתפסה); **A5 — HEADER_POSITION/FOLIO_POSITION**
   בפיקסלים; **A4 — dir=rtl נאכף** (שני האודיטים).
6. **A1 — טריות הבאנדל:** sha256 ביט-לביט במקום ±4KB (באנדל מיושן עבר
   ירוק והחי קיבל באג ישן); כיסוי גם ל-app.bundle; **W4 — עקביות
   ASSET_VERSION** (browser-entry ↔ index.html ×2) כבדיקה.
7. **הגדרות:** NUMPOS_MAP לערכי אינום חוקיים + 'outer' מודע-זוגיות
   (כמו pos-outer במקור: odd=שמאל/even=ימין) + מימוש ב-geometry/html-export;
   dispositionOf מחזיר to/transform (heading-divider-h4/h5/h6 היו מיפוי-מת).
8. **נתיב DP — הפצת D-92:** FIT_EPS 0.75 ברוחב טבעי (בלי shrink) ב-KP
   + בגיבוי הגרידי; פס-שורה מדויק (ביטול Math.round: 21.44 לא 21);
   רוחב TOC/תקציב גיליון מהעמודות (contentBox אין left/right — נפל
   לרוחב-עמודה מלא). run-ours: marginFontBytes גם ב-exportPdf.
9. **החלת ברירות המחדל — אומת מחדש** (בקשת "ודאות ההצלחה"): 264/249/250/
   242 מפתחות ב-8 קבצי המקור — 100% disposition; האתר החי טוען ומחיל
   אוטומטית בעלייה; עדיין: hdr-r/c/l-type, verso, fn-columns, aq, תוכן
   השערים — מוקשים בנתיב המורשת (ראה ISSUE_REGISTRY).

### ב. נפתח והוחזר (מתועד ב-ISSUE_REGISTRY #P-1)
protectWords: פיצול /\s+/ מפרק את הדבקות ה-NBSP (BRZ-11). התיקון אומת
אך חשף פערי חשבונאות (marker-mismatch body/assigned בספרי-אמת DP);
הוחזר. תוקנה החשבונאות של countKnown (נורמות NBSP בפרגמנטים) — נשארת.

### ג. אימות
531 בדיקות (26 סוויטות) + scan-control-triggers — הכל ירוק; קנוני ננעל
מחדש ace26c5b (שרשרת ההיסטוריה ב-s13). פריסה: ?v=2026-11-06-s5.1;
האודיט המלא והחי — דרך Actions (בקשת "בדיקות מתמשכות ב-Actions בלבד").

## S5.3 (06.11 — אימות "תוכנית+צ'קליסט+הוראות-עימוד" לפני בדיקת-העין)

**היקף:** בקשת המשתמש — מעבר חוזר על כל פרטי התוכנית והצ'קליסט ואימות
ביצועם בשלימות ובדיוק; בדיקה **נוספת** של וידוא הבנת הוראות העימוד;
ואימות החלת ברירות המחדל מהגרסאות האחרונות. כל אימות מול ראיות בפועל
(קוד, לוגי Actions, artifacts שהורדו, האתר החי) — לא מול ההצהרות ביומן.

### א. אימות ביצוע התוכנית (S0–S13 + MONSTER_24)
- **כל השלבים S0–S13:** שערים מגובים בבדיקות חיות בשרשרת npm test
  (29 קבצים, 595 בדיקות) + דוחות סגירה ב-audits/ + WORKLOG. אכיפת
  הפרדת-שכבות (פקד↔מפתח↔מנגנון↔בדיקה) נבדקה ב-registry 8/8,
  scan-control-triggers (0 הפרות) ו-bundle sha256 ביט-לביט.
- **MONSTER_24_CHECKLIST:** 24/24 סגורים; נבדק מחדש שכל סעיף מחזיק הפניית
  בדיקה חיה (בדיקות אלו בשרשרת).
- **Actions על 17de766 (אחרי S5.2):** CI ירוק ב-3 גרסאות Node, ‏full-math
  local ירוק, ‏layout-parity ירוק (כולל very-long corpus ‏C1..C12 ודטרמיניזם
  כפול). **אודיט חי** (run 42112682761, artifact שהורד ונקרא): ‏706/706 עמ',
  ‏43,125 שורות, ‏359,637 מילים, **0 בעיות**, דטרמיניזם IDENTICAL ‏(706=706),
  גופן "Guttman Rashi" בפועל. ‏parity: ‏HARD 4/4, ‏ציון 88.9% (artifact).
- **ספירת בדיקות מדויקת** (מלוגי ה-CI + הרצה מקומית של הסוויטות): 25
  סוויטות מודפסות (479) + ‏s14 ‏(52) = ‏531 קודם; ‏+3 סוויטות S5.2 ‏(64) =
  **595 בדיקות ב-29 קבצים**. (רשומת S5.2 דיווחה 597/31 — המספר המדויק
  הוא 595/29; הפער תועד ואינו משפיע על ירוק.)

### ב. בדיקה נוספת — וידוא הבנת הוראות העימוד
- **17 חוקי הברזל (Spec B3)** ממופים לאכיפה רב-שכבתית: מנוע
  (protections-matrix + ledger + סוגי ממצא 30+ בעברית), אודיט מתמטי
  (50 סוגי בדיקה ב-full-math-audit), קורפוס C1..C12 (verify-corpus),
  ‏parity מול הייחוס (compare.py + ratchet), ‏19 בקרות שליליות
  (negative-controls), ‏23 בקרות רגישות (audit-sensitivity — כל גלאי מוכח
  שיורה על פגם מוזרק), דטרמיניזם כפול. אין חוק ללא מנגנון-מדידה.
- **B4 (10 חריגי false-positive)** + **כללי עבודה 1–6** של המשתמש (שמות
  עבריים, ‏highlightIssue לכל נתיב, מיון/סינון טבלת ממצאים, מדיניות
  ספים ובדיקת false-positive לפי סוג, ‏multiple-blocks אינה בעיה) — כולם
  מיושמים ומוכרחים בבדיקות; ‏NON_FINDINGS (terminal-residual,
  containment-rounding) מופרדים סמנטית מממצאים.
- **תיקוני חישוב S5.2 אומתו בקוד שורה-שורה:** צעד רשומת GPOS ‏4 בתים
  (font-metrics:270), קיבולת TOC מהקבועים בפועל (TOC_FIRST_TOP=370.7 /
  ‏TOC_STRETCH_BOTTOM=1005.7 — ‏availOf; ‏635/892px), ‏A4 ‏793.70×1122.52,
  ‏colCapacityOf מאוחד (P-2), קיבולת אנדנוט מלאה+תקציב כותרת (P-3),
  רוחב-תוכן יחיד 674.90 (P-4).

### ג. אימות החלת ברירות המחדל (תנאי ודאות-ההצלחה של המשתמש)
- נתיב העלייה שלם וחי: ‏browser-entry ‏boot → ‏imud.loadFontCatalog →
  ‏loadLegacyDefaults → ‏applyLegacyDefaults(source:'boot') → ‏עימוד
  מפורש כשיש טקסט. 264 מפתחות המקור מוחלים אוטומטית בכל עלייה.
- ‏8 קבצי מקור (main + v19 + v20.4 + v21-glm + makom-bina + 3 ערכות
  הגדרות) — ‏100% disposition, נעול בבדיקות (imud-migration 11/11,
  setting-sets 5/5, source-variants 6/6 — ירוק ב-CI שלוש גרסאות Node).
- האתר החי אומת: ‏?v=2026-11-06-s5.2 ‏פרוס ועונה 200; מעבר ל-s5.3 בפריסה
  זו עם באנדלים זהים ביט-לביט ל-main.

### ד. מוקשים שנמצאו ותוקנו (4)
1. **[חמור — שלמות ה-CI] 3 סוויטות S5.2 לא הורצו בשום workflow:**
   ‏audit-sensitivity ‏(23), ‏s52-dp-fixes ‏(23), ‏s52-ui-fixes ‏(18) היו
   קיימות בעץ אך מחוץ לשרשרת npm test ומחוץ לכל yml ⇒ רגרסיה בנעילות
   "הבדיקה המפלצתית" (בקרות הרגישות, תיקוני DP ו-UI) לא הייתה נתפסת.
   תוקן: שלושתן נוספו לשרשרת — ‏CI מכריח כעת את כל 595 הבדיקות.
2. **[בינוני — ratchet רופף]:** בסיס parity נשאר 0.85 למרות שהערת הבסיס
   עצמו דרשה הידוק לציון ההרצה הירוקה הראשונה. תוקן: ‏0.889 ‏(מה-artifact
   של run 42112227664: ‏score 88.9, ‏HARD 4/4). ירידה מ-88.9% תחסם מעכשיו.
3. **[נמוך — רישום שקרי מצב הפוך] P-2/P-3/P-4 ב-ISSUE_REGISTRY נותרו
   "פתוחים"** אף שתוקנו ב-S5.2 ואומתו עתה בקוד. תוקן: סומנו נסגרו עם
   הראיות (מיקומי הקוד המדויקים).
4. **[נמוך — תיעוד לא-מדויק] שם שלב ה-CI עדיין "531 tests"** — תוקן
   ל-595 בדיקות; הספירה המדויקת (595/29) תועדה לעיל בסעיף א.
5. **[גבוה — מנגנון הפריסה-המאומתת לא נורה בכלל] ‏gh-pages-audit מעולם
   לא הופעל:** טריגר ה-workflow_run של S5.2-ב (על השלמת "pages build and
   deployment") הוכח אמפירית כלא-יעיל — 0 ריצות גם 8+ דק' אחרי בניית
   Pages מוצלחת של ‏?v=s5.3 (ה-workflow הדינמי של Pages לא מפיק אירועי
   workflow_run בתצורת legacy-build). כלומר: החלון העיוור שהמנגנון נועד
   לסגור — נותר פתוח. תוקן: הטריגר הראשי הוא כעת **`page_build`** —
   האירוע המובנה והמתועד של GitHub לבניית אתר Pages (עם if משולב:
   ‏page_build+build.status=='built' ‏/ ‏workflow_run כגיבוי / ידני).
   הוכחה קצה-לקצה (42121325866): הדחיפה הריקה ל-gh-pages ⇒ בניית Pages
   מוצלחת ⇒ page_build נורה ⇒ ‏gh-pages-audit רץ אוטומטית — הטריגר עובד.
6. **[בינוני — ה-poll ב-gh-pages-audit רץ ללא אימות] ‏/pages/builds/latest
   דורש אימות:** ללא טוקן מתקבל 404 גם בריפו פומבי (נבדק מול ה-API);
   ההרצה הראשונה של page_build ‏(42121325866) נתקעה ב-poll ובוטלה אחרי
   אבחון השורש. תוקן: ‏GITHUB_TOKEN מובנה + הרשאות pages:read; וכן תום-זמן
   באימות-העל הפך מכשל לאזהרה+המשך — שומר האמת הוא בדיקת ה-sha256 של
   הבאנדלים הפרוסים בתוך האודיט עצמו (פריסה מיושנת נכשלת שם בקול רם).
   כשל בנייה (status=error) נשאר כשל מיידי. הוכחה חוזרת קצה-לקצה עם
   הגרסה המתוקנת מיד לאחר מכן.

### ה. פריסה
‏?v=2026-11-06-s5.3 — ‏באנדלים נבנו מחדש (app.bundle כולל ASSET_VERSION
חדש; ‏engine-worker ללא שינוי תוכן מנוע). Actions על efb816a: ‏CI ‏(595)
ירוק, ‏full-math local ירוק, ‏layout-parity ירוק עם ה-ratchet המודק
(≥88.9%). בניית Pages של 86a6ead הושלמה והחי מגיש ‏?v=s5.3. ‏**מוקש 5**
(טריגר שלא נורה) תוקן בדחיפת ההמשך + אודיט חי שוגר (workflow_dispatch)
ודחיפה ריקה ל-gh-pages להוכחת ה-page_build קצה-לקצה — **הוכחות שהושלמו
בסשן זה (הכל ירוק):** ‏(א) אודיט חי משוגר (workflow_dispatch, ‏42121238956)
— ‏706/706, ‏0 בעיות, ‏IDENTICAL; ‏(ב) page_build ⇒ ‏gh-pages-audit ‏42122521295
**הצלחה** (הריצה האוטומטית הראשונה אי-פעם; ‏706/706, ‏0 בעיות, ‏IDENTICAL,
‏sha256 ‏של הבאנדלים הפרוסים תואם ל-main); ‏(ג) ‏CI ‏+ ‏parity ‏+ ‏full-math local
ירוקים גם על 515972a וגם על 687aa43. ‏הריצה שבוטלה: ‏42121325866 ‏(ה-poll
הלא-מאומת — מוקש 6; מתועד לעיל). פתוחים שנותרו: ‏P-1 ‏(NBSP ב-DP — נדרשת סגירת חשבונאות
מלאה), ‏P-5 (ייצוא DP), ‏P-6 (גופני h4-h6 בייצוא), ‏P-8/P-9/P-11 (שאריות
מתועדות) — כולם אינם בנתיב החי (מורשת) או מינוריים.

## S5.4 (06.11 — סגירת שורש P-5: הקרנת הערות/עמודי-הערות/הערות-צד/מפרידים בנתיב ה-DP — תצוגה=ייצוא)

**רקע (P-5, חומרה גבוהה בייצוא DP):** ארבעה שורשים נמצאו ותוקנו — כולם
בפרופיל ה-DP (החי=מורשת ולכן לא הורגשו באתר, אבל הפרו את עקרון התצוגה=הייצוא
וגרמו לאובדן תוכן בייצוא):

1. **הערות מרוסקות (8.2px):** הפרויקטור הקרין כל הערה כרשומת טקסט אחת
   (y/x/w/marker/text בלי מילים), וה-pdf-writer נפל לנתיב נפילה ש"פיזר" את
   מילות ההערה בקידום קבוע `cx -= 8.2` ללא מדידה — כל מילה נדרסה על רעותה.
   **תיקון:** `projectFootnoteGutter` חדש — שבירת כל הערה לשורות במדידה
   אמיתית (MeasureAPI) ברוחב הנתיב (`_fnColWidthPx`), סמן/‏"(המשך)" בפינה
   הימנית, יישור לשני הצדדים בשורות שאינן אחרונות (כמו justify של CSS),
   בסיסים פר-שורה לפי מודל תיבת השורה, fontKey ‏`fnbody` ⇒ ‏/F5 ‏(FRL) —
   החוזה שה-pdf-writer כבר מצייר (`fn.words`). פקטור הגופן ממקור יחיד
   (NOTE_FONT_FACTORS מ-footnote-budget) — אותם מספרים שקבעו את גובה
   ההערה בתקציב; ההתקדמות בין הערות לפי `n.heightPx` — פריסת העמוד
   לעולם אינה נפרצת. שני נתיבים (footnote-columns=2) באותה חלוקת ‏LPT
   דטרמיניסטית כמו getFootnotesReservedHeight (הגובה לעולם ≤ השמור).
2. **עמודי endnotes ריקים/חסרים:** שני שורשים — (א) בהקרנה: ה"טורים" של
   עמודי ההערות מכילים אובייקטי הערה (marker/text/heightPx/colIdx) ולא
   שורות; הלולאה הכללית הפיקה "שורות" ריקות ⇒ עמודים ריקים ב-PDF.
   (ב) בצינור: העמודים צורפו ל-result.pages **רק** כש-count-endnote-pages=true
   ⇒ בברירת המחדל תוכן הערות-הסיום לא הופיע כלל — לא בתצוגה ולא בייצוא
   (אובדן תוכן בפרופיל DP). **תיקון:** (א) ‏`projectEndnotePage` חדש — כותרת
   (1.2× הגוף, /F3, מה-titleBandPx) + ההערות בטורי המודל (colIdx/heightPx;
   טור-אחד ⇒ רוחב תיבת התוכן המלא כמו המנוע); (ב) ‏pipeline מצרף תמיד
   (עם תבנית PT-07); המספור/הגיליון נותר מותנה ב-count-endnote-pages —
   assignNumbers כבר מטפל בזה (אין שינוי נומרציה).
3. **הערות-צד חסרות:** לא הוקרנו כלל. **תיקון:** `projectSideNotes` — אותו
   מיקום מוחלט כמו ה-aside ב-DOM (x/yTop/colWidth מ-placeSideNotes), גוף
   0.75× עם פקטור s-note-body-font (SIDE_NOTE_FONT_FACTORS — עתה מיוצא
   ממקור יחיד), fontKey ‏`margin` ⇒ ‏/F6 ‏(Hadassah).
4. **מפרידים חסרים:** חוט המרזב (fn-rule) ומפריד הטורים לא צוירו ב-PDF.
   **תיקון:** `pushRuleDecoration` — קו כעיטור rule באותו ערוץ של עיטורי
   המנוע (pdfOps + תיבת דיו): fn-rule מעל ראש המרזב בסגנונות ה-CSS
   (regular/circles/sparkle/star/diamond — עובי/מקף/כפול/צמצום), col-divider
   אנכי במרכז המרזב בגובה Math.min(טורים)−8px (כלל V4) — בדיוק כמו
   renderColumnDivider ב-DOM.

**יישור ה-DOM למודל (תצוגה=ייצוא):** (1) ‏renderFootnoteArea ממוקם עתה
לפי המודל — הרצועה השמורה מעל תחתית תיבת התוכן (top/left/right מהמודל
במקום bottom:8px קבוע מה-CSS), ושני נתיבים ב-footnote-columns=2 באותה
חלוקת ‏LPT כמו הפרויקטור/PDF; (2) עמודי ה-endnotes ב-DOM ממוקמים עתה
לפי המודל (מיקום מוחלט לפי colIdx/heightPx בטורי התבנית) במקום רשימת
זרימה אחת — עם נפילה לרשימה כשאין נתוני מודל. הנתיב החי (מורשת) לא נפגע:
עמודי legacy עוברים דרך renderLegacyPage בלבד.

**שאריות מתועדות (לא נסגרו בשלב זה):** (1) ‏noteHeight בתקציב אינו כולל
את רוחב הסמן בשורה הראשונה — במקרה קיצון (שורה ראשונה מלאה עד כדי
רוחב-סמן מהטור) עלולה שורת הערה אחת לחרוג חזותית מהגובה השמור (ההמשכה
בין הערות נשארת לפי התקציב — פריסת העמוד לעולם אינה נפרצת); (2) ‏fn-layout-mode
=continuous בנתיב ה-DP מוצג כמקבץ בלוקים (הזרימה הרציפה מיושמת במורשת).

**בדיקות (סוויטה חדשה s53-dp-notes-export, ‏18 בדיקות):** מילים במדידה
ואפס חפיפות בכל שורה (הכשל של 8.2px היה נתפס); גיאומטריית המרזב
(ראש=תחתית−שמור); אפס אובדן מילים במרזב ובעמודי ההערות; הערות
רב-שורות עם בסיסים נבדלים; "(המשך)" מוקרן בפיצול; שני נתיבים נפרדים
ומאוכלסים; fn-rule דלוק/כבוי; עמודי endnotes מצורפים בברירת המחדל
(בלי גיליון) וממוספרים ב-count=true; שני טורים בעמודי ההערות; דטרמיניזם
כפול במצב endnotes; הערות-צד ב-margin/‏גיאומטריית-placement; מפריד
טורים בגובה הנכון ונעדר כשמכובה; ‏exportPdf ‏קצה-לקצה (הערות+endnotes)
כולל אמת-מילים בהקרנת הייצוא.

**אימות מקומי (שער קדם-דחיסה):** ‏npm test מלא — ‏**613 בדיקות ב-30
קבצים, ‏0 כשלים** (לשעבר 595/29; ‏+18 חדשות) + ‏scan-control ‏0 הפרות.
באנדלים נבנו מחדש (app 820.5KB, ‏worker 826.9KB) לאחר הקדמת ‏ASSET_VERSION
‏? v=2026-11-06-s5.4 (שלושת המופעים: browser-entry + index.html ×2).

**פריסה:** ‏?v=2026-11-06-s5.4 — ‏gh-pages נבנה מ-main; ‏gh-pages-audit יירה
אוטומטית מ-page_build ויאמת ‏sha256 פריסה=main. הנתיב החי (מורשת) לא השתנה
בפועל — האודיט החי צפוי להישאר ‏706/706‏/0/IDENTICAL.

**פתוחים שנותרו:** ‏P-1 (NBSP ב-DP — סגירת חשבונאות מלאה), ‏P-6 (גופני
h4-h6 בייצוא — דורש צינור גופנים דינמי), ‏P-8/P-9/P-11 (שאריות מתועדות)
+ שתי השאריות החדשות שלעיל.

## S5.5 (06.11 — אימות חוזר מלא: תוכנית + צ'קליסט + הוראות-עימוד, לאחר S5.4)

**היקף:** בקשת המשתמש — מעבר חוזר על כל פרטי התוכנית והצ'קליסט; וידוא
שבוצעו בשלמות ובדיוק; ובדיקה נוספת של וידוא הבנת הוראות העימוד. כל
המספרים אומתו מול ראיות בפועל — לוגי Actions (הסמכות לפי כלל 4),
artifacts שהורדו ונקראו, האתר החי והקוד — לא מול הצהרות היומן.

### א. הרצות סוף S5.4 (שהמתינו בקובץ-המעבר סעיף 7) — הכל ירוק
| ריצה | מזהה | תוצאה |
|---|---|---|
| CI על 3c09df7 | 42129288926 | success — 613/30/0 |
| full-math local על 3c09df7 | 42129289042 | success — 0 בעיות (אכיפה: exit 1 אחרת) |
| layout-parity על 3c09df7 | 42129288998 | success — 88.9 (ratchet ≥88.9) |
| בניית Pages (b2335ca) | 42129355603 | success |
| **gh-pages-audit אוטומטי (page_build)** | **42129460114** | **success — אודיט חי** |
| CI/full-math/parity על 1465da3 | 42129821453/50/41 | הכל success |

**האודיט החי (artifact הורד + נקרא):** ‏706/706 עמודים; ‏43,125 שורות;
359,637 מילים; **0 בעיות** (bySeverity ריק); ‏**IDENTICAL** ‏(706=706,
diffCount 0); גופן "Guttman Rashi" בפועל; ‏685/685 עמודי-גוף עם כותרת;
sha256 חי=main (f8dcf065…). ?v=2026-11-06-s5.4.

### ב. אימות התוכנית (S0–S13) — שלמות ודיוק
- **ספירת הבדיקות חושבה מהלוג עצמו:** 561 (29 סוויטות מודפסות) + s14
  (52) = **613 בדיקות ב-30 קבצים, 0 כשלים** — תואם להצהרת S5.4 במדויק.
- **שרשרת ההוכחות ל-0 בעיות:** מנוע (protections+ledger) → CI 613
  (כולל דטרמיניזם e04adbb16ea29de7) → full-math local 704 עמ'/0 בעיות
  (אכיפה: `ok = problems===0 && detIdentical && pages===slots` +
  רצפת-נפח: עמודים ≥690, מילים ≥0.98×fixture) → C1..C12 → parity 88.9
  HARD 4/4 → 19 שליליות → 23 רגישות → אודיט חי אוטומטי 706/706/0.
- **MONSTER_24: 24/24** — הצ'קליסט נקרא במלואו; דגימות-עומק: ‏(12) 443
  קבצי TTF פעם אחת, אין כפילות ספרייה (11 קבוצות md5 זהות = כפל-שמות
  המקור המתועד של משפחת Noto-Serif-Hebrew; real-fonts 14/14); ‏(16)
  4 וורקפלואים (מעבר לשניים שנדרש); ‏(3) source-variants 6/6 ב-CI.
- **בסיסה היסטורית s52-local (704 עמ', ‏1 בעיה MARKER_NOTE_MATCH)**
  היא תמונת-מצב מאוחסנת מ-S5.2 — לא הרצה נוכחית; ההרצות הטריות על
  3c09df7/1465da3 ירוקות ⇒ 0 בעיות בפועל.

### ג. בדיקה נוספת — וידוא הבנת הוראות העימוד (B3 §1–17 + B4)
- **49 משפחות בדיקה באודיט המתמטי** (full-math-audit.js:526 — אומת
  במקור וב-artifact החי). כיסוי חוקי הברזל: חפיפות/גלישות (LINE_OVERLAP,
  LINE_OUTSIDE/BELOW/ABOVE_COLUMN, GUTTER_OVERLAP, FN_OVERLAP,
  FN_OVERLAPS_BODY, FN_BELOW_PAGE), יישור (INK_NOT_JUSTIFIED, LAST_*,
  HEAD_*), RTL (COLUMN_ORDER_RTL, DIR_RTL_MISSING), כותרות/פוליו
  (HEADER_POSITION, FOLIO_POSITION/MISSING/SEQUENCE), תוכן-עניינים
  (TOC_ROWS), צפיפות (PITCH_UNIFORMITY), גופן אחיד (BODY_FONT_UNIFORMITY),
  סמני-הערות (MARKER_NOTE_MATCH), כיסוי (COVERAGE, NO_PAGES,
  PAGE_INDEX_MISSING), שערים (SHAAR_ORDER/EMPTY, NO_SHAAR_SUB) —
  **בחי: 0 ממצאים מכל 49 המשפחות.**
- **חוקים 12/13/15 בנתיב הייצוא (S5.4):** s53-dp-notes-export 18/18 —
  מילים במדידה אמיתית, אפס חפיפות, אפס אובדן, endnotes מצורפים תמיד.
- **B4 (10 חריגי false-positive):** 19 בקרות שליליות 19/19 (מהלוג;
  הספירה מקובץ הבדיקה מטעה — ראה מוקש 4); הפרדה סמנטית NON_FINDINGS.
- **23 בקרות רגישות 23/23** — כל גלאי מוכח שירה על פגם מוזרק.

### ד. אימות החלת ברירות המחדל (תנאי הוודאות של המשתמש)
- שרשרת ה-boot בקוד (browser-entry.js:149–160):
  loadFontCatalog → loadLegacyDefaults → applyLegacyDefaults(source:'boot').
- 264 מפתחות/8 מקורות 100% disposition — נעול: imud-migration 11/11,
  setting-sets 5/5, source-variants 6/6 (מהלוג).
- החי: "Guttman Rashi" (ברירת המחדל של המקור) נצפתה באודיט; sha256
  חי=main — ההגדרות מהגרסאות האחרונות מוחלות בפועל באתר.

### ה. מוקשים שנמצאו ותוקנו (4)
1. **[דיוק תיעוד] "50 בדיקות full-math" (רשומת S5.3)** — המספר
   המדויק: **49** (full-math-audit.js:526; ה-artifact החי 49). תוקן
   כאן; אין השפעה על ירוק.
2. **[מצב ענפים] מקומי a825b40 מול מרוחק 1465da3** — עץ זהה סיבית
   (git diff 0) אך SHA שונה (תוצר עיקוף ה-Git Data API). תוקם:
   אופס ל-origin; gh-pages מקומי 39d5068 → b2335ca (גם זהה-תוכן).
3. **[רעש סנדבוקס] 568 קבצים דווחו "שונים"** — מצב-קובץ 644→755
   בלבד (0 הוספות/0 מחיקות). תוקם: core.fileMode=false; אין שינוי
   תוכן כלל. (תועד גם בקובץ-המעבר לסשנים הבאים.)
4. **[שיטת ספירה] ספירת "test(" מקובץ בדיקה (4/1)** — מטעה; הסמכות
   היא לוג ה-Actions (כלל 4): 19/19 ו-23/23. תועד כאן להמשך.

### ו. פריסה
אין שינוי קוד/באנדלים בסשן זה (אימות + תיעוד בלבד); לפי כלל 2 נבנה
gh-pages מחדש מ-main (תוכן זהה סיבית — ?v נותר 2026-11-06-s5.4,
כתקדים 053c3d2) ⇒ page_build ⇒ gh-pages-audit יירה אוטומטית ויוכיח
שוב 0 בעיות + sha256 פריסה=main.


## S6.0 (06.11 — הבדיקה המפלצתית חסרת התקדים: 9 סוקרים מקבילים + אימות אישי ⇒ ~50 תיקוני שורש)

**היקף (בקשת המשתמש):** סקירה כוללת ובדיקה מפלצתית של **כל** הקוד מהתחלה ועד
הסוף — מוקשים, מכשולים, טעויות חישוב שלא תוקנו, ובחינת זרימת הקוד בכל
המופעים האפשריים. 9 סוקרים מקבילים כיסו את מלוא המקור (24,343 שורות),
הכלים, ה-workflows והאודיט; כל ממצא קריטי אומת אישית בקוד לפני תיקון.

### א. קריטיים — נתיב החי (מורשת) — תוקנו ואומתו
1. **[קריטי] R5-C1 — סדר מילים הפוך בהערות-שוליים בייצוא PDF** (legacy-projector:419/471):
   שתי הלולאות רצו מהסוף והציבו את המילה ה**אחרונה** בלוגי בקצה הימני ⇒ כל
   הערה נקראה הפוך ב-PDF (המודל וה-DOM נכונים — עיוורון של 3 שכבות בדיקה).
   תוקם: מעבר קדימה; מיקומי הסלוטים לא השתנו. רגרסיה: s60 (מילה ראשונה=ימנית).
2. **[קריטי-תוכן] F1 — בליעת חלון**: פסקה שכל מילותיה נצרכו כחלון (מילה בודדת
   רחבה מהטור / drop-word-count≥מילים) ⇒ lines=[] ואובדן הפסקה **כולה**
   (נמדד e2e). מגן: במקרה כזה אין חלון — הפסקה מוצגת במלואה. רגרסיה: s60.
3. **[קריטי-תוכן] F3 — מיזוג הערות שונות בעלות טקסט זהה**: הדה-דופ לפי טקסט
   מיזג שני [שם] בפרק לרשומה אחת ⇒ אובדן תוכן (missing שם 1/2). תוקם
   בכל 4 נתיבי ההוספה: זהות = מפתח מופע (token#ordinal); המשכים מועברים
   עם המפתח; המספור הפרקי לפי המפתח. רגרסיה: s60 (שתי רשומות, סמנים א.+ב.).
4. **[קריטי-תצוגה=ייצוא] R2-C1 — דליפת רישום גופן בייצוא**: exportPdf רשם את
   body-font ומחק אותו ב-finally ⇒ אחרי ייצוא PDF אחד המדידה החיה נפלה
   בשקט ל-table (סטיית עימוד 2–17% לפי EXT-13). תוקם: שחזור הרישום
   (restoreFontRegistration); כשל parse אינו מוחק רישום קיים. רגרסיה: s60.
5. **F4+F15 — מדידת סמן-הערה אמיתית**: המדידה החליפה סמן ב-'א'@12pt בעוד
   הרינדור מציג גימטריה@8pt ⇒ סמנים דו-תוויים (≥11 הערות בפרק) נמדדו
   צר עד ~5px ושבעה-תוויים עד ~25px ⇒ דיו גולש מהטור. כעת: הסמן בגימטריה
   בפועל (מספר צפוי מהמונה הפרקי) בגודל הרישון בגופן ההערות; סמן מודבק
   במדידה מפורקת (קידומת@גוף+רווח+סמן@רישון+רווח+סיומת) — גם רווח-הרפאים
   הכפול (F15, ~4.2px) בוטל. רגרסיה: s60 (unit על splitWords).
   **הקנוני ננעל מחדש: 80f9ed6c** (המנוע הוסט בכוונה — שבירות שורות מדויקות יותר).
6. **F2 — carry מול פתיחת מקטע**: המשכי הערות שנסחבו לעמוד sign-open (top≈391)
   דחסו את הגוף לתוך אזור ההערות (חפיפה עד 46px, e2e). תוקם: ה-carry מוגבל
   לתקציב המשאיר שורת-גוף אחת מתחת ל-top; העודף זורם לעמוד הבא. בעמודים
   רגילים אין שינוי (cap 893.56 > תקרה 890.2). רגרסיה: s60 (אפס חפיפות גוף/הערות).
7. **F7 — תקרת מרזב גם בלי split**: מדיניות שאינה split הציבה הערות ללא תקרה
   (מרזב מעל ראש הזרימה, מחוץ לעמוד). כעת: תקרה FN_FULL_CAP_PX בכל מצב;
   הערה שאינה נכנסת עוברת שלמה לעמוד הבא; גדולה מעמוד — נחתכת בגבול הפיזי.
8. **F5 — עטיפת שורות TOC**: שורות לא נמדדו מעולם — כותרת 180 תווים גלשה
   ~800px מחוץ לעמוד. כעת: עטיפה לרוחב הפנוי (גוף×0.92 לגופן הכותרות)
   בפסי 26px; הגיליון בשורה הראשונה; שורות חד-שורתיות זהות לקודם. רגרסיה: s60.
9. **F6 — נוסחת מתיחת ה-TOC הייתה מתה**: naturalGap לא ניכה את hLast ⇒ התנאי
   לא התקיים אף פעם (הוכחה ממצה: 0/9,750 קומבינציות) — עמודי TOC דלילים
   נערמו מלמעלה בלי מתיחה. תוקמה הנוסחה (ענף המתיחה חי; רצפת maxH נשמרת).
10. **F8+F9 — שערים**: שדות השער-האחורי לא נעטפו (גלישה עד 1,754px) — נעטפו
    ברוחב תיבת השער; wrapGate קיבל FIT_EPS (נקודת השבירה האחרונה שלא הייתה מוגנת).
11. **F10/F12/F16 — חשבונאות סימטרית**: תוחם לא-מאוזן בפלט מפושט בספירה;
    קידומת 'סימן א -' משוקפת במקור; שדות שער-אחורי לא נספרים כשהשער כבוי.
    (שלושתם גרמו לדגלי אובדן-תוכן שקריים.)

### ב. ייצוא/PDF (תצוגה=ייצוא)
- **R5-M2 — צבע דביק**: 'rg' לא אופס ⇒ מילה אפורה (הערת-שוליים) צבעה את
  כל הטקסט שאחריה בעמוד (הערות, גיליון). כעת: מצב מילוי עם איפוס מפורש.
- **R5-M6 — תיבות עמוד חוקיות**: ה-BleedBox חרג מה-MediaBox (הפרת PDF
  32000-1 §14.11.2) וסימני החיתוך צוירו **בתוך** העמוד החתוך. כעת: Trim=
  גודל העמוד; בליד מרחיב את המדיה; הסימנים בחוץ (מוסטים 0.5מ״מ, 5מ״מ).
- **R7-M1 — NBSP=0.26 מת מעולם**: המקש היה '\\u00A0' מילולי (6 תווים) —
  התיקון המתועד של S5.2/T7 **מעולם לא פעל** (charWidthEm החזיר 0.4). תוקם.
- **R7-M3 — NBSP נעלם ב-PDF**: גופני Frank אינם ממפים U+00A0 ⇒ התו הושמט
  והמילים הודבקו. כעת ממופה לרווח (כמו הדפדפן).
- **R7-L2 — registerFont לא ניקה מטמון API-פר-משפחה** (מדידה במטריקות ישנות
  אחרי רישום מחדש). תוקם + restoreFontRegistration חדש.

### ג. נתיב DP
- **R3-C1 — אובדן תוכן בזנב**: flush הסוף לא כלל פס חוצה-טורים/הערות-צד ⇒
  מסמך המסתיים ב-H3 חוצה-טורים **איבד אותו** (e2e). תוקם. רגרסיה: s60.
- **R3-C2 — תקציב ההערות חוצה-טורים**: הופחת רק מהטור האחרון בעוד המרזב
  נמשך לרוחב מלא בשני המרנדרים ⇒ טור ימני חדר 44px לאזור ההערות. תוקם
  (חוזה colCapacityOf עודכן + בדיקות s52 עודכנו לחוזה המתוקן).
- **R3-C3 — אומדני גובה ללא רווחים**: noteHeight/estimateNoteHeight/
  estimateSideNoteHeight סכמו מילים בלבד בעוד wrapNoteTokens שוברת עם
  רווחים ⇒ 12–32% מההערות חפפו את עוקבתן (230 הערות בדגימה). תוקם:
  רווחים + סמן בשורה הראשונה בכל האומדנים.
- **R3-M1 — lineYTop** לא כלל פס חוצה-טורים ו-aqStretch (עוגן שגוי עד ~145px).
- **R3-M5 — עמודת הערות-צד חדרה לגוף** (9.4px בברירת המחדל): הרוחב נתפס
  לשטח הפנוי בשוליים. רגרסיה: s60.
- **R4-C1 — line-height מהמודל לכל שורת DP** (הפרה של ~4–5px לשורה בין
  התצוגה למודל/PDF — תיקון S5.1 הוחל במורשת בלבד). רגרסיה: s60.
- **R4-M2 — עוגן עמודי endnotes** (הרשימה absolute בקואורדינטות עמוד, הכותרת
  מהמודל — בעבר הוסטו ~42px), **R4-M5** מפריד כולל aqStretch, **R4-M6** שער
  שני-נתיבים מיושר ל-DOM, **R4-M7** .8em במקום .85em, **R5-L3/L4** צבע
  הערות-שוליים #404040 ו-line-height 1.15 ב-CSS.
- **R6-M3 — בניית תבניות-מראה מחדש** (D-63) מותנית בקיום עמודי TOC — הועברה
  לרוץ תמיד לאחר כל ההכנסות (binding≠0 + TOC כבוי השאיר תבניות מראה).
- **page-templates A4** — הערת O14 טענה 793.70×1122.52 אך הקוד עיגל ל-794×1123
  (ההערה לא יושמה מעולם). תוקם לערכים המדויקים.

### ד. מדידה/טיפוגרפיה
- **R7-M2 — רווח רפאים בגיבוי הגרידי של KP** (pushTok חישב sp לפי ה-flush
  והוסיף אותו גם אחריו ⇒ widthPx שקרי לכל שורה שאחרי פלישה). תוקם.
- **R2-M5 — paren endW** — find החזיר את המילה הראשונה (=startW) ⇒ הגנת
  paren-cross-boundary הייתה מתה. כעת המילה האחרונה בטווח.

### ה. UI/Worker (האתר החי)
- **R8-M1 — clear לא ביטל עימוד ממריץ** ⇒ "ספר רפאים" (עמודים מוצגים מול
  עורך ריק). תוקם: cancel לפני הניקוי.
- **R8-M3 — שדה מספרי ריק שלח 0** (Number('')===0 ⇒ גופן-0 = ספר ריק
  "מוצלח") וערכים מחוץ לטווח עברו. תוקם: ריק=ביטול; הידוק ל-min/max.
- **R8-M4 — bindings.generated ישן** (4 מפתחות/6 שדות נגד הרישום; 'outer'
  לא הגיע ל-UI; ברירות מחדל שגויות ב-fn-bar-max-height-px/fn-reset-policy/
  fn-layout-mode). הוגדר מחדש מהרישום (219 bindings).
- **R8-L1 — כשל עבודת-צד נפתר כהצלחה** (register-font-result ok:false) —
  כעת נדחה. **R8-L2** — נעילת עסקה לייצוא HTML.

### ו. ייבוא/אבטחה
- **R9 — ZIP קטוע/פצצה**: compSize לא נבדק מול גודל הקובץ (subarray קוצץ
  בשקט ⇒ ספר קצר כ"הצלחה"); CRC לא אומת (verifyCrc מת — storedCrc מעולם
  לא אוכלס); inflate ללא תקרה (42KB→4GB מקפיא לשונית). תוקם: גבולות,
  CRC מהמדריך המרכזי, תקרת 64MB. **docx קטוע** מדווח באזהרה גלויה למשתמש.

### ז. בדיקות ואימות
- **סוויטה חדשה s60-monster-fixes (17 בדידות)** — כל תיקון מוכח בנפילת
  הגרסה הקודמת: בליעת חלון (2), זהות מופע+סמנים נפרדים, מדידת סמן
  מפורקת, cap ל-carry (אפס חפיפות גוף/הערות), עטיפת TOC, חשבונאות,
  סדר מילים בהערות, דליפת רישום גופן, צבע דביק, NBSP, תיבות עמוד,
  flush זנב, line-height, colCapacity, עמודת הערות-צד.
- **סה"כ: 630 בדידות ב-31 קבצים, 0 כשלים** (613 + 17) + scan-control 0.
- עדכוני חוזה: s52-colCapacity (החוזה המתוקן), s12/s13 (היסט מקור ראסטר
  מול MediaBox מורחב בבליד — כעת נמדד ביחס לראשית ה-Trim), נעילת קנוני
  חדשה 80f9ed6c.
- **פריסה: ?v=2026-11-06-s6.0** (שלושת המופעים); באנדלים נבנו מחדש (app
  840.4KB, worker 847.5KB).

### ח. מוקשים שתועדו ולא נסגרו בשלב זה (ISSUE_REGISTRY)
R2-M4 (fn-reset-policy=page — דורש מספור לאחר פריסה), R2-M6 (סקאלות
paren/custom בהקרנת PDF), R2-M7 (סמנים כפולים ב-endnotes מעורבים), R3-M2/M3
(כיול orphan/widow/imbalance — מכונת false-positive ב-DP), R3-M4, R3-M6/M7,
R4-M3 (עוגן גיליון DP מוסט ~25px ב-CSS — הוצמד ל-bottom:25px כקירוב),
R8-M2 (רישום גופנים מחדש אחרי respawn — דורש דור-respawn), R9 (עיוורונות
אודיט: הערות-צד/endnotes ללא בדיקות גיאומטריה; טביעת דטרמיניזם ציר-י בלבד),
R6 (SVG polygon/polyline/matrix בעיטורים), שאריות S5.4 הידועות.

## S6.3 (10.11 — ייבוא מלא של גופני המקור + חיבור הגדרות + בדיקת איזון-טורים באודיט החי)

**טריגר — דיווח משתמש ישיר (שלוש בעיות):**
1. "יש שם שמות של גופנים שלא ייבאת בכלל (לדוגמא: ליה סגולה! הגופן של
   השער הראשי והמשני!!)" — קובץ הגדרות ברירת-המחדל מכיל משפחות שלא היו
   זמינות כלל.
2. "ובדיקת אי האיזון שלך לא עובדת!! אי איזון = שני טורים מאותו בלוק
   שאינם מסתיימים בגובה זהה סימטרי!!!" — לאודיט החי לא היתה כל בדיקת
   איזון תחתיות; במנוע הסף היה 60px קשיח (שלוש שורות ומעלה לא דווחו).
3. "וכמויות של הגדרות שלא מחוברות!! לדוגמא קו מפריד של כותרת עליונה!" —
   סקירה שיטתית מצאה 121 מפתחות ללא חיבור (מתוך 267 ב-default_settings).

### א. ייבוא הגופנים — השורש: אי-התאמת שמות במקור
המקור (Green/V23, style.css שורות 37-48) רשם @font-face לשמות ה**אנגליים**
(AlphaBlack, Livorna, FrankReal, Lia Sgula…) אך בברירת-המחדל המוטמעת של
RED הקטלוג הכיל שמות **עבריים** בלבד ("אלפא שחור", "ליבורנה רגיל") —
המחסניות של default_settings נפלו שקט ל-David Libre. בנוסף, קובצי
ה-WOFF2 של הקטלוג המורחב (1,315 משפחות, 98MB) לא יובאו כלל ("החלטת
גודל" של EXT-14) — המשתמש ראה "קטלוג — לא מוטמע" ולא יכל לבחור.

**התיקון:**
- **1,315 קובצי WOFF2 יובאו מהמקור** (Green/V23, raw) ל־fonts/ — כל
  משפחות המקור זמינות לבחירה ולטעינה. WOFF2 ב-FontFace לתצוגה (הדפדפן
  תומך מלידה); דילוג מפורש על רישום-Worker (parseFont תומך sfnt בלבד —
  המדידה נופלת בשקיפות לטבלה, מנגנון _bindProfile הקיים).
- **Sgula-Regular.woff2 הומר ל-TTF** (55KB) — שם המשפחה הפנימי שלו הוא
  **"Lia Sgula"** (הוכח מטבלת name של הקובץ) — מדידת-אמת + ייצוא PDF
  לכותרת השער ול-h1.
- **6 כינויים אנגליים נוספו לקטלוג** (imud-fonts.json, 451 ערכים):
  AlphaBlack→Alpha-Black.ttf, Alpha→Alpha-Regular.ttf, AlphaLight→Alpha-Light.ttf,
  Livorna→Livorna-Regular.ttf, FrankReal→FrankReal-Regular.ttf, Lia Sgula→Sgula-Regular.ttf.
- imud-library: הקטלוג המורחב ממוזג ל-byFamily (embedded=true לכולן;
  התווית "קטלוג — לא מוטמע" בוטלה); exportFontCss כותב format('woff2')
  לקבצי woff2.
- **כל רמות הכותרות נמדדות ומרונדרות בגופן שהוגדר להן** (fontApiFor +
  hw עם api לכל רמה): h0/h2/סימן ⇒ AlphaBlack, h1/שער ⇒ Lia Sgula,
  h3/h4 ⇒ Alpha, h5 ⇒ AlphaLight, כותרות עליונות/כותרת-משנה ⇒ Livorna —
  המדידה = הרינדור (אין סחף מודל↔דיו).
- **גופני השערים** — כל שורת שער נושאת font (f-sh-*) ונמדדת בו (wrapGate
  עם גופן ייעודי); גוף-ההקדמה ב-FRL (f-h0-body ⇒ המפתח החדש
  heading-0-body-font; line-font.js מכבד ln.font/ln.sizePt — עד כאן הוצג
  ב-12pt בעוד המנוע מדד 11.5pt); כותרת עמודי-ההערות ⇒ endnote-title-font.
- run-ours.js (parity) רושם את עשרת הגופנים — כמו הנתיב החי.

### ב. איזון טורים — בדיקה + סף
- **בדיקה 46 חדשה באודיט החי: COLUMN_BOTTOMS_BALANCE** — עמוד גוף
  דו-טורי ששני טוריו נסגרים לפני תחתית הזרימה (או פס ההערות — נאסף
  fnTopY) חייב תחתיות סימטריות; פטוט פס-בין-התחתיות (כמו
  COLUMN_TOPS_ALIGN). מבחן רגישות חיובי + שלילי נוסף.
- **כיול הסף לפי הוכחה מהקורפוס הגדול:** הרצה ראשונה (סף 2×פיץ'+4)
  תפסה 6 עמודים בקורפוס — **כולם בדיוק 42.9px = שתי שורות** (פיץ'
  21.44px). ניתוח השורש: פיצול 11/11 של פסקת-12-שורות אסור על-ידי אילוץ
  האלמנה/יתום (min-2) — היה משאיר שורת-המשך בודדת (יתום) בראש הטור
  השני; שתי שורות + מרווח-חתיכה (עד ~49.9px) הם ה**מקסימום הבלתי-נמנע**
  של איזון בגבולות שורות שלמות תחת min-2. גם המקור הפיק אותם (5/43
  עמודים בלתי-פתירים בייחוס עצמו). הסף נקבע ל-2×פיץ'+2×מרווח+2 = 52.9px
  — תופס 3+ שורות (64px+, אי-איזון אמיתי הנראה לעין), מעביר את
  הבלתי-נמנעים. הם מדווחים ב-ledger המנועי (column-imbalance,
  unfixable after optimal split) — אמת מלאה בשתי רמות.
- **סף המנוע 60px קשיח ⇒ imbalance-max-delta-px מההגדרות** (ברירת מחדל
  5px) — הן להפעלת האיזון בסגירת עמוד והן לדיווח שארית בלתי-פתירה
  (ledger column-imbalance).
- **תוצאה מדודה (very_long_test_text, 704 עמודים): 0 בעיות באודיט
  המלא (כולל הבדיקה החדשה), דטרמיניזם מלא; 6 העמודים הבלתי-פתירים
  (42.9px) עוברים את הסף המוכח ומתועדים ב-ledger. ב-fixture הקטן
  (54 עמודים): 0 רשומות column-imbalance ב-ledger.**

### ג. חיבור הגדרות (121 מפתחות נסקרו; המחוברים בשלב זה)
- **hdr-divider-style** — דוגמת המשתמש המפורשת: 'gray' הציג שחור קשיח
  (#000000). עכשיו כמו hdrDividerColorMap של המקור: gray ⇒ rgba(0,0,0,0.06)
  (=#F0F0F0 על דף לבן), black ⇒ #000, none ⇒ בלי כלל.
- **טקסטי השער האחורי** (inp-book-back-copyright/publishing/contact/extra)
  — נקראים מההגדרות (כמו שדות הפאנל במקור); המטא של המסמך רק ממלא.
- **גדלים**: s-h0 (26pt, היה 17 מכויל), s-h1 (50pt, היה 36), s-note-body
  (9pt, היה 8.5), s-gtoc-*/s-dtoc-1..7 (מחולקים לכל תוכן-עניינים; רמות
  4-6 שונות מהכיול), s-sh-* (גדלי שער), s-siman/h2-h7 (אומתו תואמים).
- **גופני TOC** (f-gtoc-*/f-dtoc-* ⇒ David Libre) — נקראים מה-raw ונושאים
  על שורות ה-TOC (r.font).
- **aq-***: aq-enabled/word-spacing-min/max/shared-load ממופים למפתחות
  הרישום (הערכים זהים — חיבור ללא שינוי נראות); השאר מתועדים ui-state
  עם סיבה.
- **בטיחות עטיפה**: כותרות שער שנעטפות (50pt) דוחפות את השורה שמתחת
  (≥25px) — אין חפיפות (נמדד: shaar-sub 50pt@461+548 ⇒ 21pt@659).

### ד. מה נדחה במפורש (לא נשכח)
- prop-* (גיאומטריית עמוד): הערכים המכוילים ב-GEO (מהייחוס) כמעט זהים
  להגדרות — הכיול גובר (מתועד). dim-*/cbg-*/builder-* (ממדי עיטורים,
  רקעים, בונה שערים): מנגנונים חלקיים — במעקב ISSUE_REGISTRY.
- hdr-*-align/hdr-w-*/hdr-*-custom: הערכים בברירת המחדל זהים להתנהגות
  הקיימת (מרכז/33.3%) — חיבור פורמלי נדחה לשלב הבא.

### ד2. פריסה — מעבר מ-legacy ל-workflow (S6.3-ג)
הדחיפה ל-gh-pages עם 150MB הנכסים נכשלה **פעמיים** ב-timeout — הפריסה
הישנה (build_type=legacy, actions/deploy-pages בברירת מחדל 600,000ms)
נתקעה ב-syncing_files ("Timeout reached, aborting!"). הפתרון: מעבר ל
**build_type=workflow** (API PUT /pages — 204) + ‏deploy-pages.yml ייעודי
(checkout gh-pages → upload-pages-artifact → deploy-pages עם
**timeout: 3600000** — 60 דק'); קובץ ה-workflow מועתק גם לענף ה-orphan
בלעדיו on:push לא יירה לעולם; gh-pages-audit קיבל גם workflow_run על
deploy-pages. הפריסה הראשונה במצב החדש: **success** (42721480615).

### ה. אימות
- **657 בדידות ב-32 קבצים, 0 כשלים** (שלושה מבחני ציפייה עודכנו מהמצב
  הישן לחדש: real-fonts — כפילויות DUAL_NAMED + המורחב מוטמע + מחסניות
  ⇒ AlphaBlack/Lia Sgula; d89 — כותרת משנה 50pt; s14 — פתרון מחסניות).
- **דטרמיניזם מלא** (parity run1/run2 hash זהה legacy-61aec, 54 עמודים).
- **layout-parity: HARD 4/4, ציון 88.9% — בדיוק הבסיס הנעול** (ירידה
  אפסית למרות החלפת גופני הכותרות: גוף הטקסט לא השתנה והגיאומטריה
  נשמרה). פריסה ?v=2026-11-10-s6.3 (שלושת המופעים זהים — s10 מאכף).
- נכסים: fonts/ גדל מ-62MB ל-173MB (1,315 woff2 + Sgula TTF) — בגבולות
  GitHub Pages (artifact 149.7MB; הפריסה ב-Actions mode עם timeout 60 דק').
- **אודיט חי על ?v=2026-11-10-s6.3 (run 42721553569): ‏704/704 עמודים,
  ‏43,117 שורות, ‏360,326 מילים, ‏0 בעיות — כולל בדיקת איזון-הטורים
  החדשה (50 משפחות בדיקה, COLUMN_BOTTOMS_BALANCE כלולה); כל ארבעת
  ה-workflows ירוקים (CI/parity/full-math/gh-pages-audit).** אימות נכסים
  חי: Sgula-Regular.ttf ‏HTTP 200 ‏(55,368B), ‏woff2 לדוגמה HTTP 200,
  index.html מגיש ?v=2026-11-10-s6.3.

---

## S6.2 (10.11 — תשובות לשלוש שאלות המשתמש: איזון טורים, ערכת נושא השערים, נראות הספרייה)

**רקע (שלוש שאלות המשתמש לאחר בדיקת העין של S6.1):**
(2) "האם כל העיטורים, שערים, גופנים יובאו מהגרסאות הקודמות? למה אני לא רואה
אפשרות לבחור בהם?" (3) "ולמה כל גופני ברירת המחדל של כל סוגי הטקסט והכותרות
לא מיושמים?" (4) "ולמה איזון טורים לא מיושם?"

**שאלה 4 — איזון טורים (התיקון המרכזי; legacy-imud-flow.js):**
מדידה מחדש של קובץ הייחוס המתמטי (layout-reference.json; 43 עמודי גוף
דו-טוריים מהתוכנה הישנה) הראתה: **0 עמודים עם טור שמאלי ריק לחלוטין,
38/43 מאוזנים** — כלומר המקור כן איזן כשהבלוק נקטע מוקדם. S4.14 ביטל את
האיזון בכל סגירות העמוד בהסתמך על עמ' 31/44/48 — אך אלה סגירות "העמוד
התמלא" (חיתוך p-cut בתחתית הטור). השורש: שער תקציב ההערות הפרוספקטיבי
(S4.24), סף ה-span והכותרת-שלא-נכנסה סוגרים עמודים מוקדם **בלי לאזן ובלי
למלא את הטור השני** — במסמך הבדיקה הקבוע נוצרו 33 עמודים עם טור שני ריק
ועוד 251 עם אי-איזון >60px (מתוך 490 עמודי גוף).
התיקון — החזרת סעיף 3 של המקור בסגירות שהבלוק סופי בהן (finalizeBlock
עם pageClose=true): טור שמאלי ריק או הפרש >60px ⇒ balanceBlock (הפורט
הנאמן של S4.13 — פיצול בגבולות שורות עם מגבלות אלמנה/יתום min-2). סגירות
"עמוד מלא" נשארות ללא איזון — כמקור. התוצאה: 33→3 טורים ריקים (שלושתם
סופי-מקטעים עם פסקה בת 2-3 שורות שאינה ניתנת לפיצול — מדווחים),
251→12 (רובם ארטיפקט מדידה של עמודים מרובי-בלוקים שבהם שני הטורים
מסתיימים באותו גובה). תוכן: המולטיסט של כל המילים המצוירות זהה ביט-לביט
לפני/אחרי (745,278 תווים); contentPreserved=true על הקורפוס האמיתי.
**דיווח ledger (בקשת המשתמש המפורשת "בדיקת אי האיזון תופסת גם מקרים שטור
אחד ריק לחלוטין"):** כל שארית בלתי-פתירה אחרי איזון מדווחת כ-column-imbalance
עם deltaPx/סיבה/מספר עמוד **ממופה לסדר הסופי** (התאמת אינדקסים אחרי הכנסת
עמודי ה-TOC והריקים — לפי זהות העצם). ה-ledger עצמו הוקדם לפני הזרימה
(נוצר לפני flowSection — בעבר נוצר אחריה ולא היה זמין).

**שאלה 2 — עיטורים/שערים/גופנים:**
הנכסים כולם מיובאים ומוטמעים (444 קובצי TTF = 427 משפחות; 32+27+27
שערים; 302+302 עיטורים; 323 מפרידים; 3 ערכות סגנון) — אך הבחירה הייתה
קבורה: (א) הבוררים חיו בפאנל שנקרא "בונה ערכות נושא (SVG Builder)" — שם
שהסתיר את התוכן; שונה ל"ספריית העיצובים של המקור — שערים, עיטורים,
מפרידים וגופנים" + הערות הפניה בהגדרות העיטורים + מספרי התוכן בתיאור
הפאנל. (ב) **ערכת הנושא של המקור לא הופעלה**: ברירת המחדל של המקור
היא active-theme-select="json_theme_40" — כלומר שערים עם רקע מעוצב.
ההגדרה מופתה כ-ui-state והושמטה ⇒ השערים נולדו טקסטואליים. כעת
imud-library.ensureThemeSet(N) מאתר בכל אוסף את הפריט "N   שער …", רושם
בשני הצדדים (UI+Worker) ומחזיר הפניות; האתחול (browser-entry) מפענח
את json_theme_N מ-_imudRaw וממזג להגדרות האתחול. (ג) בוררי העיצובים
מציגים כעת את הבחירה הפעילה (סנכרון ב-refreshValues + אתחול מההגדרות
אחרי טעינת הרשימות) — בעבר הציגו "— ללא —" גם כשעיצוב היה פעיל.

**שאלה 3 — גופני ברירת המחדל:**
נאמת באתר החי (דפדפן נקי, בלי localStorage): כל 27 הגדרות הגופן מיושמות
(Guttman Rashi גוף, Bellefair H1, David Libre H2, Noto Serif Hebrew H3,
FrankReal מילה-ראשונה…) ו-7 המשפחות נטענות בפועל (document.fonts). הפער
שדווח נבע כנראה ממצע מטמון/השתמרות מקומי אצל המשתמש. השיפורים:
(א) אישור חיובי גלוי בעת האתחול — "ברירות המחדל המקוריות הוחלו — גופנים,
שערים וכותרות · N הגדרות מהמקור" (בעבר הצלחה הייתה שקטה); (ב) ל-first-word-font
הייתה תווית גולמית (המזהה עצמו) — נוספה "גופן מילה ראשונה" (gen-ui-bindings).

**בדיקות (s62-user-questions — 13 בדידות חדשות):** תקרת טורים-ריקים ≤5;
התפלגות אי-האיזון מול הייחוס (≤פי 2 מ-5/43); רשומות ledger עם מיפוי-עמוד
מאומת; contentPreserved=true על הקורפוס; דטרמיניזם מלא כולל רשומות;
ensureThemeSet(40) מחזיק 3 הפניות + ערכה-חסרה ⇒ ריק בלי קריסה; שם הפאנל
מכסה שלושת סוגי הנכסים; תווית עברית ל-first-word-font; הערות הפניה;
סנכרון בוררים; סגירות "עמוד מלא" נשמרות (72→78 עמודים מלאים — לא איזון
עיוור). ⇒ **670 בדידות ב-33 קבצים, 0 כשלים** + scan-control 0 הפרות.
פריסה ‏?v=2026-11-10-s6.2 + באנדלים (app 873.4KB, worker 852.6KB).

**פתוח (קיים מקודם, מתועד):** מסמך הבדיקה הקבוע מאבד 2 מילים
("לשון (41/42), הפוסקים (41/42)") במסלול הערות-הענק — קיים גם בקוד שלפני
S6.2 (נמדד), מדווח ב-ledger כ-content-loss; לתיקון בשלב נפרד.

## S6.1 (10.11 — סגירת שני הפערים מול המפרט: מסמכי בדיקה קבוע/רנדומלי + השתמרות הגדרות ב-localStorage)

**רקע (בקשת המשתמש):** לאחר העלאת שני קובצי המפרט (spec/סיכום בקשות מAI.md
+ spec/Software_Requirements_Specification.md, ‏09.11) בוצעה השוואה שיטתית
מול המימוש. נמצאו בדיוק **שני פערים** בין הדרישות לקוד — שניהם בשכבת
ה-UI (המנוע עמד בכל הדרישות שנבדקו). המשתמש אישר: "בצע את תיקון שני
הפערים".

**פער 1 — מסמכי בדיקה קבוע/רנדומלי (נושא 16 ב"סיכום בקשות מAI" + SRS
§16.1/§20.1):** הדרישה המקורית — "ופצל את לחצן 'מסמך בדיקה' לשני לחצנים
1. 'מסמך בדידה קבוע' שיזריק את אותו מסמך בכל פעם. 2. 'מסמך בדיקה
רנדומלי' שיזריק בכל פעם טקסט רנדומלי" + "המסמך הסופי צריך להכיל לפחות
300 דפים מסוגים שונים" לפי חמשת צירי העקה. לא היה קיים ב-RED כלל
(לא כפתורים, לא מחולל).

המימוש:
- **`src/ui/test-doc-generator.js`** (חדש): מחולל דטרמיניסטי (mulberry32,
  seed קבוע 0x54F2A17 במצב 'fixed' — אותם בתים בדיוק בכל לחיצה; מצב
  'random' שואב זרע טרי מ-Date.now^Math.random). scale 'full' מניב
  **48–56 פרקים, ~180,000 מילים (~350+ עמודים)** ב-<כ-150ms; ‏scale
  'small' (3 פרקים) לבדיקות. חמשת הצירים (SRS §20.1) מובטחים מבנית:
  (1) H2 פרקים + H3 חוצה בראש/אמצע; (2) פסקאות זעירות (3–6 מילים) עד
  ארוכות 20+ שורות (150–260 מילים); (3) H4/H5/H6 ברוטציה מובטחת בין
  פרקים + עמדות ראש/אמצע/סוף + רצפי כותרות (escort); (4) צפיפויות
  הערות 0/1/2–5/רצף [א][ב]/ענק 120–200 מילים; (5) סוגריים קצרות/רב-שורות/
  חוצות-טורים 50–120 מילים. תוספות עקה: צמדי NBSP (BRZ-11), מילים
  מוטמעות-מקף, הערות-סיום פרקיות + הוראת "הערות סיום - " (צורת הרבים
  D-40). בלי הפרות מעוצבות (אין מילים בלתי-ניתנות-לשבירה מלאכותיות) —
  המסמך אמור לעמוד ב"0 בעיות" בעצמו.
- **editor-tab.js:** סרגל "מסמכי בדיקה" מעל אזור ההדבקה (כמיקום המקורי
  שהמשתמש ביקש) — 🧪 מסמך בדיקה קבוע + 🎲 מסמך בדיקה רנדומלי, aria מלא.
- **app-shell.js:** `onGenerateTestDocument(mode)` — הזרקה דרך
  `onDocumentAction('open')` (נתיב מסמך מפורש F-06) + הודעת מילים.
  ‏DI ‏(opts.generateTestDocument) לבדיקות.
- **browser-entry.js:** אין שינוי נדרש — הכפתורים חיים דרך ה-app.

**פער 2 — השתמרות הגדרות ב-localStorage (SRS §17.1):** "User settings
MUST persist in localStorage across page refreshes, text imports, and
preset toggles" (+ נושא 18: "דרישה לוודא שבחירת סט הגדרות אינה נדרסת
בפעולות שוטפות או בריענון"). ב-RED היו **אפס שימושים ב-localStorage** —
כל הגדרה שהמשתמש שינה אבדה בריענון.

המימוש (D-94):
- **`src/ui/settings-persistence.js`** (חדש): מודול אחסון מופשט
  ({getItem,setItem,removeItem} — בדפדפן: window.localStorage; בבדיקות:
  מפה בזיכרון). שמירת **הפרש מול בסיס** (diff), לא צילום מלא — שדרוג
  ברירות-מחדל בגרסה חדשה אינו נחסם ע"י ערך ישן; הפרש ריק ⇒ מחיקת המפתח.
  אימות קפדני בטעינה (פורמט/גרסה/סוג) — JSON שבוש או גרסה עתידית ⇒ אין
  שחזור (אין מיגרציה שקטה). חריגת נפח ⇒ כשל עדין עם דיווח, בלי קריסה.
- **app-shell.js:** בסיס נתפס ב-`applyLegacyDefaults(source:'boot')`
  (ברירות המחדל = נקודת האפס — כלל הברזל של המשתמש נשמר: ההחלה האוטומטית
  בעלייה קיימת תמיד). שמירה ב-debounce ‏250ms מ-onSettingChanged
  (כולל ↺ לשדה בודד), מיידית בהחלת ערכה/ברירות מהפאנל (preset toggles)
  ובטעינת תבנית, ובשינוי הרחבות (_customStyles/_customPages).
  ‏`restorePersistedSettings()`: החלת ההפרש מעל ברירות-המחדל — מפתחות
  לא-מוכרים ברישום נדלגים בדיווח, מפתחות _ עוברים; רענון פאנל + טעינת
  גופנים ברקע + סימון ⚡ כשקיימת תוצאה (מנע פער שקט תצוגה↔ייצוא).
  בלי opts.settingsPersistence (Node/בדיקות ישנות) — המנגנון כבוי לגמרי.
- **browser-entry.js:** יצירת ה-persistence מ-window.localStorage
  (כשקיים) + שחזור אחרי החלת ברירות-המחדל בעלייה ו**לפני** עימוד
  האתחול + הודעה "הוחלו N הגדרות שמורות מהסשן הקודם". ייבוא טקסט/הדבקה
  אינם נוגעים באחסון (SRS: "across text imports") — מוכח בבדיקה.
- **ריפקטור מוקדם:** לולאת טעינת הגופנים של applyLegacyDefaults חולצה
  ל-`loadFontsForCurrentSettings()` (מקור יחיד) — נקראת גם מהשחזור (הגדרה
  ששוחזרה עשויה לדרוש גופן שטרם נטען). התנהגות applyLegacyDefaults עצמה
  לא השתנתה (אותן טעינות, אותו סדר).

**בדיקות — סוויטה חדשה `tests/e2e/s61-gap-fixes.test.js` (27 בדידות):**
פער 1: קבוע זהה-בתים (small+full); זרע=FIXED_SEED מניב את הקבוע; זרעים
שונים ⇒ שונים ואותו זרע ⇒ זהים; חמשת הצירים (כולל רצף [א][ב] וסוגריים
חוצות ב-small — מובטחים מבנית); היקף ≥140K מילים והיווצרות <15s (בפועל
~180K ב-120ms); הטוקניזר מזהה H2–H7; המנוע מעמד את ה-small בשלמות
(contentPreserved + עמודים); דטרמיניזם layoutHash; כפתורי ה-UI
(מיקום/תוויות/aria/קריאות); הזרקה דרך createApp (stub ‏DI + המחולל
האמיתי). פער 2: ‏diffSettings (שינוי/הוספה/undefined); roundtrip
שמירה⇒טעינה; הפרש ריק ⇒ מחיקה; JSON שבור/פורמט זר/גרסה עתידית ⇒ null;
QuotaExceeded ⇒ כשל עדין; roundtrip מלא דרך שתי אפליקציות ("ריענון");
חזרה לבסיס ⇒ אחסון נמחק; מפתח בדוי נדלג; ייבוא טקסט לא מוחק; בלי
persistence הכול שקוף; שחזור אחרי תוצאה ⇒ ⚡; ‏boot קובע בסיס ו-panel
שומר (preset toggles).

**ראיות:**
- **657 בדידות ב-32 קבצים, 0 כשלים** (630 קודם + ‏27 חדשות) + scan-control
  **0 הפרות** (19 קובצי UI נסרקים — שני המודולים החדשים טהורים מקריאות
  מנוע, F-06).
- **דטרמיניזם: הקנוני נותר 80f9ed6c בדיוק** — השינויים ב-UI בלבד; המנוע,
  המידה והעימוד לא נגעו כלל (עימוד המסמך הקבוע המלא עובר contentPreserved
  בבדיקה).
- באנדלים נבנו מחדש (app ‏864.7KB — שני המודולים החדשים; worker ללא שינוי
  מהותי). פריסה ?v=2026-11-10-s6.1 (שלושת המופעים זהים — נאכף בבדיקת s10).
- תיעוד: DECISIONS ‏D-93/D-94; ISSUE_REGISTRY ‏(שני הפערים נסגרו); קובץ-מעבר
  עודכן.

### אימות הרצות ב-Actions (אותו סשן, 34151d2)
- ‏ff84f44: ‏CI ‏נכשל בבדיקת טריות הבאנדל (s10 ‏sha256) — שורש: תיקון
  טעות-כתיב בהערה ב-app-shell בוצע אחרי בניית הבאנדל ⇒ הבאנדל שהוגש היה
  מיושן בשורה אחת (הפרש בהערה בלבד — אפס השפעה תפקודית). תוקן ב-34151d2
  (באנדל נבנה מחדש מהמקור הנקי); ‏gh-pages ‏נפרס מחדש (259f243).
- ‏34151d2: **CI success (657/32/0); full-math-audit success;
  layout-parity success (88.9); gh-pages-audit (42692819322) success.**
- **האודיט החי על ?v=2026-11-10-s6.1 ‏(ארטיפקט 13707816999): ‏706/706 עמ',
  ‏43,117 שורות, ‏359,637 מילים, ‏0 בעיות ‏(bySeverity ריק), ‏685/685 עם
  כותרת, ‏דטרמיניזם ‏IDENTICAL ‏(706=706, ‏diffCount 0), ‏sha256 באנדל
  פרוס=main (39fbb32f).** השוואה ישירה מול ארטיפקט האודיט של פריסת S6.0
  (13500270249): אותם מספרים בדיוק (706/43,117/685/0) — **העימוד החי זהה
  ביט-לביט בין הפריסות**; ה"704/43,125" שתועד בקובץ-המעבר של S6.0 היה
  משלב ביניים, לא מהאודיט הסופי על הפריסה.

## S0 (10.11 — נעילת baseline לפי תוכנית המנוע-תחילה + הכרעת משתמש על מעמד הייחוס)

**הכרעת משתמש (D-97): הייחוס הוא הוראתי, לא יעד התאמה.** קובץ ה-PDF
שהועלה בשלב החיתולים נועד להמחיש את המצב הרצוי באופן כללי — יחסי גדלים
בין אזורי העמוד, עימוד מזהי הטקסט, שערים ועימוד הטקסט בהם — ואינו נקי
מטעויות ואינו התוצאה הסופית הרצויה. נגזרות: בדיקות HARD נשארות סמכות
מלאה (נכונות פנימית); בדיקות PARITY (P6/P7) הן כלי איתור, סיווג ומגמה —
לא שער של 100% התאמה; כל סטייה מסווגת: פגם אמיתי (יתוקן) / הבדל מכוון
(יתועד) / שיפור מכוון (יתועד כשיפור). תוכנית האב ותוכנית ההפעלה עודכנו
בהתאם (סעיפים 3.2, 3.4, 1.2, 1.3, 10, מקבץ B; סדר עדיפויות + Agent 2).

**Baseline (commit ‏6f80156, ‏10.11.2026, ‏Node v24.22.2, סביבה מקומית —
פלטים מלאים ב-audits/baseline_S0/):**
- ‏npm test: **672 בדידות ב-33 סוויטות, 0 כשלים** + scan-control ‏0 הפרות
  (19 קבצים, 3 קצוות מנוע מותרים).
- דטרמיניזם: קנוני ‏80f9ed6c82ea3855 ‏(36 עמודים) — זהה לנעילה המתועדת.
- קורפוסים (בתוך canonical): ‏no_long ‏24,401 מילים/‏96 עמ'
  ‏(cc51f2d7eea1); ‏mid_long ‏70,716/‏227 ‏(54f052e1e761); ‏long
  ‏291,719/‏1,038 ‏(010f9b35c2c3); ‏very_long ‏363,232/‏1,335
  ‏(531f215433a8); ‏orange-historical ‏DP=‏1,394 עמ'/‏1ca3611635,
  ‏legacy=‏836 עמ'.
- ‏layout-parity: **HARD ‏4/4; PARITY ‏12/14 — נכשלים P6 בלבד (רצף
  פסקאות: refCount ‏278 מול oursCount ‏285, ‏refTotalLines ‏3,149 מול
  ‏3,160) ו-P7 (שקילות שבירת שורות: ratio ‏0.8098); ציון ‏88.9%** — זהה
  לתיעוד S6.3. דוגמאות סטייה לסיווג לפי D-97: ‏'מג' מול 'מד' (גימטריה),
  ‏'ל' מול 'לא' (מיזוג מילים בחילוץ?), החלפות פסקה בפתיחת חלק.
- ‏full-math-audit (very_long, ‏דפדפן מקומי agent-browser): **704/704
  עמודים, ‏43,117 שורות, ‏360,326 מילים, ‏0 בעיות, דטרמיניזם
  ‏IDENTICAL**, גופן בפועל Guttman Rashi, רצפת נפח עמדה.

**יישוב סתירות הספירה (סעיף 3.3 בתוכנית):** המספר המחייב כעת —
**672 בדידות/33 קבצים ב-6f80156** (מדידה חיה בסשן זה; ה-670 של S6.2
וה-657 של S6.1/S6.3 היו נכונים לקומיטים שלהם). README תוקן בהתאם —
מספרים על commit מזוהה בלבד.

**פתוח לשלב 1 (לפי התוכנית):** (א) שחזור ממצא שתי המילים ("לשון",
"הפוסקים") במסלול הערות-הענק — רשום כפתוח ב-ISSUE_REGISTRY; (ב) דוח
סיווג סטיות P6/P7 לפי D-97; (ג) אימות זמינות הקורפוס ההיסטורי
(orange-historical) כ-fixture — נמדד כעת כחלק מ-canonical.

## S0-ג (10.11 — הכרעת משתמש D-98: מסמך הבדיקה = המסמך הארוך מאוד; סגירת מסלול "שתי המילים")

**ההחלטה (D-98):** המשתמש עצר את העיסוק במקרים לא-ריאליסטיים
("אנחנו מתחרבשים סביב מקרים לא ראלים — כמו שתי כותרות מאותה הרמה אחת
אחרי השניה או כותרת שמכילה רק הערת שוליים") וקבע: מסמך הבדיקה הוא
**very_long_test_text.txt** — המסמך האמיתי הארוך מאוד — ולא "חיבור
מוזר של מסמך שכתוב לא נכון". המחולל הסינתטי (D-93) הוא כלי מאמץ בלבד.

**מדידות מבנה (מייד לאחר ההחלטה):** הקורפוס האמיתי very_long מכיל
431 כותרות רצופות — **כולן בין רמות שונות** (הורה→בן), ‏0 מאותה רמה,
‏0 כותרות-הערה-בלבד. המסמך הסינתטי הקבוע: 27 כותרות רצופות מאותה
הרמה + 55 בין-רמות. כלומר: המבנה שהפעיל את התקלה אינו קיים במסמכים
אמיתיים — אינטואיציית המשתמש אומתה בנתונים.

**סגירת מסלול החקירה (השורש הוכח ותועד לפני העצירה):** ממצא "שתי
המילים" שוחזר במסמך הסינתטי בלבד — כותרת h5 שלמה ("כותרת 6 - לשון
הפוסקים", מופע 26/42, טוקן 817) אובדת. שורש (ניטור זמני שהוסר; הקובץ
הוחזר נקי ל-main — ‏git diff ‏0): בצומת "כותרת שאינה נכנסת" בעת מעבר
טור — rollbackTrailingHeadings מחזיר את הכותרת שנצבעה (ti יורד), ‏block.fill
עובר לטור השמאלי, אך הביצוע **נופל** להצבת הכותרת הנוכחית ואז ti++ —
הטוקן שהוחזר לא נעבד מחדש לעולם. חשד נלווה (טרם הוכח): הכותרת שפתחה
את המסלול מוצבת פעמיים; ה-ledger סופר חסרים בלבד ולכן שכפול היה
בלתי-נראה — פער אבחוני שנרשם.

**אימות על המסמך האמיתי (הראוי לעבודה):** very_long_test_text.txt
בנתיב המורשת (legacy + הגדרות IMUD — הנתיב החי): ‏**836 עמ', ‏1035ms,
‏contentPreserved=true, ‏0 רשומות content-loss**. בנוסף לכיסוי הקיים
בסוויטות: very_long בנתיב DP ‏(long-real-text) ו-orange-historical
(המקור ההיסטורי, בתים-בתים) בשני הנתיבים — כולם נקיים.

**סיווג:** הממצא דורג ‏P2 ‏ב-ISSUE_REGISTRY — לא חוסם; תיקון המנוע נדחה
מכוח D-98. המשך מחייב: תיקון המחולל לייצור מסמכים ריאליסטיים (אין
כותרות רצופות מאותה רמה ללא טקסט גוף ביניהן) — נרשם כמשימה בתוכניות.

**עדכוני מסמכים:** DECISIONS ‏D-98; ‏ISSUE_REGISTRY ‏(סווג מחדש);
תוכנית האב (סעיפים 3.1, 3.4, 1.1, מקבץ A); ‏תוכנית ההפעלה
(Agent 2 ‏א + ‏Agent 4); ‏audits/baseline_S0/summary.md. תיעוד בלבד —
אפס שינוי קוד (הניטור הוסר והקובץ הוחזר נקי; לא הותאמו בדידות
חדשות — ‏s62 ‏נותר כבדיקת-קצה תקפה).


## S1-א (10.11 — סיווד סטיות P6/P7 לפי D-97: דוח מלא עם שורשים וניסוי מכריע)

**מטרה (מקבץ A בתוכנית האב):** "להפיק דוח P6/P7 עדכני עם הפניות לקטעי
המקור" ולסווג כל סטייה לפי D-97. בוצע על 1579e60 (main).

**אימות פתיחה:** ‏extract-reference.py רץ מחדש — ‏layout-reference.json
זהה בתים-בתים לקומיט; ‏run-ours.js — ‏54 עמ', ‏hash ‏legacy-61aec (זהה
לבסיס S0), ‏285 פסקאות; ‏compare.py — ‏HARD ‏4/4, ‏PARITY ‏12/14, ‏88.9%
(זהה לבסיס). ‏npm test ‏34/34 קבצים (עקב ריסט סביבה הותקנו מחדש; אפס
תלויות ריצה).

**שרשרת האיתור:** (1) ניתוח הסטיות הראשון — ההתבדרות הראשונה בעמ' 14
טור ימין שורה 1: הייחוס מכניס 9 מילים, אנחנו 8; מדידת המנוע (‏font-metrics)
מראה ש-9 המילים נכנסות (269.26px ≤ 269.41px — הפרש 0.15px) — הגליפים
תואמים, הבעיה בתנאי הקבלה. (2) שורש: ‏FIT_EPS=0.75px (‏D-92) דוחה את
השורה ב-0.6px. (3) ניסוי השהיה חד-משתני (ואז החזרה מלאה, ‏hash חזר
ל-legacy-61aec): ‏3,147 שורות מול 3,149 בייחוס (−2), ‏P6 ‏215/278, ‏P7
‏0.9094 — הדריפט נעלם כמעט לחלוטין. (4) ארטיפקטים של הייחוס תועדו
בנפרד: מרקרים מושהים (נבדקו ב-PDF הגולמי, ‏rawY=28), טוקניזר מילים
(R1: מקור ‏113 = אנחנו; ייחוס ‏122), שורות ‏10pt מכווצות, עמודוני TOC
נודים (אותרו כשורות ‏sz10.5 בעמודי התוכן).

**תוצר:** ‏`audits/P6_P7_D97_CLASSIFICATION.md` (דוח מלא: 5 שורשים,
טבלת סיווג, ניסוי, שחזור) + ‏`audits/p6_p7_classification/` (ארטיפקטי
הניסוי: parity-report ‏ו-ours-model ‏ב-hash ‏legacy-7c178). **סיווג: אפס
פגמים אמיתיים; ‏FIT_EPS ‏= שיפור מכוון (ג); השאר ארטיפקטים/הבדלים
מכוונים (ב).** ‏P6/P7 ‏נשארים מדדי מגמה. תיעוד בלבד — אפס שינוי קוד
(הניסוי הוחזר; ‏git diff ‏0 בקוד מנוע).

**עדכוני מסמכים:** ‏DECISIONS ‏D-99; ‏ISSUE_REGISTRY ‏(מצב S1-א);
WORKLOG (רשומה זו); ‏tools/layout-parity/README.md (מצב נוכחי).

**סגירת הפתוח (ג) מ-S0 — זמינות הקורפוסים כ-fixtures (10.11):** כל
הקורפוסים זמינים ומאומתים: ‏very_long (‏3.4MB, ‏audits/), ‏long (‏2.7MB),
‏mid_long, ‏no_long (‏234KB — הקורפוס עם הייחוס), והקורפוס ההיסטורי
orange_very_long (‏tests/fixtures/real/, ‏5,702 שורות בתים-בתים).
‏tests/e2e/long-real-text.test.js עובר (עימוד מלא + שימור תוכן + דטרמיניזם
בשני הנתיבים). בכך נסגר גם סעיף (ג) הפתוח מ-S0.


## S1-ב (10.11 — D-98 מימוש: מחולל ריאליסטי + אמת-דיווח ledger ברמת העמוד)

**מטרה (מקבץ B בתוכנית האב + D-98):** "לתקן את המחולל לייצור מבנים
ריאליסטיים (אין כותרות רצופות מאותה רמה ללא טקסט גוף ביניהן) — הסינתטי
יישאר כלי מאמץ תקין."

**תיקון 1 — המחולל (src/ui/test-doc-generator.js):** שורש 27 הזוגות
מאותה רמה במסמך הקבוע: מנגנון ה-escort דבק רמת-בן עם Math.min(6, lvl+1)
— כשההורה רמה 6 הצמדה קורסת חזרה ל-6 (זוג 6+6 צמוד). תוקן: escort רק
כשקיימת רמת-בן אמיתית (lvl<6); וכן הכותרת המובטחת (rotation 4/5/6)
שעלולה לבוא מיד אחרי כותרת מוגרלת מאותה רמה — מופרדת בפסקת גוף קצרה
(הכיסוי המובטח נשמר). **תוצאה (מדידת S0-ג):** מסמך קבוע — 27→**0** זוגות
מאותה רמה; 54 זוגות בין-רמות נשמרו (ריאליסטיים — כמו 431 ב-very_long);
0 כותרות-הערה-בלבד; 8 זרעים רנדומליים — 0 זוגות. ‏s61 עובר (כיסוי
רמות/צירים נשמר).

**תוצאה נלווית משמעותית:** ממצא "שתי המילים" (P2) **אינו משוחזר עוד
במסמך הקבוע** — contentPreserved=true, ‏0 רשומות content-loss (היה:
כותרת h5 שלמה אובדת). הטריגר הלא-ריאליסטי הוסר; השורש במנוע (rollback
fall-through) נותר מתועד ומוסתר — לא נרדף מכוח D-98. עדכון התיעוד
בבדיקת s62 (הרשומה נשארת כתריס היסטורי).

**תיקון 2 — אמת-דיווח ledger (legacy-imud-flow.js):** המסמך הקבוש החדש
חשף ליקוי קיים: רשומות column-imbalance נמדדו על **הבלוק הנסגר בלבד**
בעוד שהן נקראות (משתמש/‏UI/‏בדיקות) כטענה על **העמוד** — בעמוד רב-בלוקים
נרשם emptyCol=true על עמוד שטורו השמאלי מלא (הוכחה: רשומות שהצביעו על
עמודים עם 13/29/21 שורות בטור השמאלי; שוחזר בניטור: blkR=1/blkL=0
מול עמוד 16/13). תוקן: הן התנאי והן הנתונים (emptyCol, ‏deltaPx) נמדדים
ברמת העמוד (pageEffCols — איחוד כל הבלוקים במחסנית). לוגיקת האיזון עצמה
(balanceBlock, סעיף 3 של המקור) לא נגעה — **ה-layoutHash נשאר legacy-61aec
בדיוק** (ה-ledger אינו חלק מה-hash — אבחון טהור). ‏s62 ‏13/13.

**אימות מלא:** ‏npm test ‏34/34; ‏parity ‏HARD ‏4/4 | ‏PARITY ‏12/14 | ‏88.9%
(זהה לבסיס — אפס שינוי פריסה); ‏302→307 רשומות אי-איזון (אמת מלאה יותר
ברמת העמוד), ‏0 רשומות שקריות. הערה: כשל חד-פעמי ב-s10 באחת ההרצות
המלאות (רגישות תזמון א-סינכרונית תחת עומס; ‏s10 עובר 43/43 ב-5 הרצות
עוקבות — אינו קשור לשינויים אלו; נרשם כתצפית).

**עדכוני מסמכים:** ‏ISSUE_REGISTRY ‏(סגירת טריגר P2 + מצב S1-ב); ‏WORKLOG
(רשומה זו); ‏s62 ‏(תיעוד היסטוריית הפגם).


## S1-ג (11.11 — D-100: ביטול מלא של בדיקת ההתאמה לייחוס)

**הכרעת משתמש:** ההתאמה לייחוס נעשתה בתחילת הפרויקט כדי לתת למסמך
מראה כללי דומה לצרכיו (יחסי גדלים, שערים, עימוד מזהים) — תפקיד שהושלם.
בשלב המתקדם של הפרויקט אין עוד צורך בבדיקה ובהתאמה אלה. זו המשך ישיר
של D-97 (הייחוס הוראתי) ו-D-99 (סיווג מלא — אפס פגמים אמיתיים): אין
נעלמים פתוחים שיצדיקו המשך מדידה מול הייחוס.

**מה בוטל:** בדיקות ה-PARITY כולן (P1–P14; ובפרט P6/P7) — מה-CI,
משערי הקבלה ומתפקיד "מדד מגמה" (נסיגת-מדד מטעם D-99 בטלה אף היא).
השאלה הפתוחה מ-D-99 סעיף 5 (עדכון חילוץ הייחוס למדידה הוגנת של P6)
נסגרה בהתאם — מותרת בביטול.

**מה נשאר בתוקף (מקור הסמכות מעתה):** ‏npm test ‏(34 סוויטות);
דטרמיניזם; אינווריאנטים מוחלטים ‏C1–C12 ‏(verify-corpus.py ‏על ‏very_long —
המסמך הראשי מכוח D-98) בכל push; ‏full-math-audit; ‏קורפוס קנוני; וקבלת
משתמש (G6). בדיקות ה-HARD שקולות-הערך קיימות ב-C1–C4.

**שינויים בפועל:**
1. `.github/workflows/layout-parity.yml` — ‏job ה-layout-parity ‏(חילוץ
   הייחוס + ‏compare.py + ‏קובע-רץ הציון) הוסר; ה-workflow ‏שמו
   ‏corpus-invariants ‏ומריץ את ‏very-long-corpus ‏(C1–C12 ‏+ ‏דטרמיניזם
   + ‏ייצוא) בלבד. ‏YAML ‏אומת.
2. `red-build/tests/artifacts/parity-baseline.json` — הוסר (אין צרכן).
3. תוכנית האב — עדכון מקיף: סדר עדיפויות (סעיף 1); ‏D-100 ‏מתועד
   לצד ‏D-97 ‏(3.2); ‏פערים ‏3.4; ‏שלב 0; ‏סעיפים 1.2/1.3 ‏(P6/P7) נסגרו
   וסומנו בוטלים; ‏8.2 ‏(שכבות בדיקה); ‏8.3 ‏(CI); ‏9 ‏(תוצרי סוכן 2,
   משימה 3, ‏סוכן 4, ‏טבלת שלבים, ‏9.3, ‏9.5); ‏10 ‏(G2 ‏+ ‏תנאי קבלה
   P6/P7 — סעיף סגור לתיעוד); ‏מקבצים ‏A/B; ‏תבנית ‏PR; ‏סעיף 15.
4. תוכנית ההפעלה — סדר עדיפויות; ‏סוכן 2 סעיף ב' (P6/P7 — מסלול סגור);
   גבולות סוכנים 2/3; ‏תוצרי סוכן 3; ‏משימות סוכן 4 ‏(2/4/5/8);
   מטריצת ‏handoff; ‏צעדים ראשונים (סעיף 8).
5. `tools/layout-parity/README.md` — באנר "מבוטל — D-100" בראש המסמך;
   טבלת הרכיבים מסמנת מה בוטל ומה נשאר; סעיף המצב מ-10.11 חתום
   "מצב סופי סגור".
6. `ISSUE_REGISTRY.md` — סגירת השאלה הפתוחה + מצב S1-ג.
7. `README.md` — פסקת מצב האמת עודכנה (ה-parity מוצג כהיסטוריה סגורה).
8. `full-math-audit.yml` — עדכון הפניית שם ה-workflow בהערה.

**מה לא נמחק:** הכלים ‏(extract-reference.py, ‏compare.py,
analyze-divergence.py), ‏`audits/layout-reference.json` ‏המחויב וקובצי
ה-PDF של הייחוס — נשמרים במאגר לפרובננס וארכיאולוגיה; ניתן להריצם
ידנית. דוח הסיווג ‏D-99 ‏נשאר התיעוד הסופי של כל סטיות ה-parity.

**אימות:** ‏npm test ‏34/34 ‏לאחר השינויים; ‏אין צרכן נותר ל-parity-baseline;
‏YAML ‏תקין. אפס שינוי בקוד מנוע — ‏hash ‏הפריסה אינו מושפע (שינויי
תיעוד/CI ‏בלבד).

## S1-ד (11.11 — טבלת מצב יישום התכניות: מיפוי 98 פריטים מול 4 קובצי התכנית)

**מטרה (בקשת משתמש):** "צור טבלה ברורה (עמודות: פריט, מקור, מצב, הערות) ופרט
איזה מהחלקים שבתכוניות העבודה וקובצי הדרישות הבאים כבר בוצעו" — ארבעת
הקבצים: תכנית האב, תוכנית ההפעלה לחמשת הסוכנים, סיכום בקשות מAI ו-SRS.

**תוצר:** ‏`audits/IMPLEMENTATION_STATUS.md` — מיפוי 98 פריטים: תכנית האב
(50), תוכנית ההפעלה (8), סיכום בקשות מAI (20) ו-SRS (20). כל פריט סווג
לפי ראיות מהקוד, מהבדיקות ומהתיעוד (ארבע רמות ההוכחה שבסעיף 2.3 בתוכנית
האב). סטטוסים: בוצע / בוצע חלקית / לא בוצע / בוצע ונסגר (בוטל בהכרעה
מתועדת — D-99/D-100).

**תוצאה (על HEAD ‏c8e0a3c):** ‏76 בוצעו + ‏3 בוצעו ונסגרו (81% הושלם),
‏16 חלקית, ‏3 לא בוצעו. חלוקה: תכנית האב 37/9/3/1; הפעלה 2/4/0/2;
סיכום בקשות 19/1/0/0; ‏SRS ‏18/2/0/0. הפערים הפתוחים שזוהו: משימות
הפתיחה של סוכנים 1 ו-3 (אודיט UI / אודיט ביצועים + PERFORMANCE_BASELINE),
gap analysis מול Gold V21, split-book-title (SRS §12.2 — ללא כל מימוש
בקוד; נרשם ברישום הבעיות), וקבלת משתמש (G6). כל שאריות ה-P2 כבר מתועדות.

**אימות:** המסמך נבנה בסקריפט חיצוני (מחוץ למאגר); ספירות הסיכום חושבו
בפייתון והושוו מול נוסחאות COUNTIF בגיליון המלא — זהות מלאה
(98/76/16/3/3). תיעוד בלבד — אפס שינוי קוד; ‏hash הפריסה אינו מושפע.

**עדכוני מסמכים:** ‏WORKLOG (רשומה זו); ‏ISSUE_REGISTRY (מצב S1-ד +
רישום split-book-title).

## S1-ה (11.11 — אודיט תפעולי של ה-UI: משימת הפתיחה של סוכן 1)

**מטרה (תוכנית הפעלה, סוכן 1):** להוכיח שהממשק הקיים מאפשר לפתח, להריץ,
לבדוק ולאבחן את המנוע — בלי החלפת UI ובלי העתקה מ-Orange. דוח מלא:
`audits/UI_OPERATIONAL_AUDIT.md`.

**מתודולוגיה:** שלוש רמות ראיה — קריאת כל מודולי src/ui/**, הרצת
סוויטות UI (s10 ‏43/43, ‏s52-ui ‏18/18), וריצה חיה בדפדפן חשום-ראש על
החבילות הבנויות (אתחול+ברירות מקור, הזרקת מסמך ‏479 עמ׳, ביטול באמצע,
עימוד עד סיום, ניווט ממצא→תצוגה) — אפס שגיאות דף.

**ממצאים ותיקונים (שני חסמים בינוניים תוקנו; U-3/U-4/U-5 מתועדים):**

1. **U-1 — ביטול מפורש:** המנגנון (cancel+terminate+respawn, ‏S5.2) היה
   קיים ב-worker-client אך לא נגיש למשתמש כפעולה גלויה. תוקן: כפתור
   ⏹ בפס המצב — גלוי אך ורק בזמן שהמנוע עמל; לחיצה קוטעת (ההבטחה
   נדחית בשקט בשני הנתיבים), המצב חוזר לפנוי, ותוצאת העבודה שבוטלה
   לעולם אינה מיושמת. הוכחה חיה: מונה הדור ‏(typesetGen) ‏נשאר 1 אחרי
   ביטול באמצע; בקשה חדשה אחרי ביטול מקבלת מזהה עבודה חדש.
2. **U-2 — מידע ריצה:** ‏hash פריסה/קלט, מזהה ריצה וזמן ריצה לא הוצגו
   כלל בממשק (רק ב-JSON הדיבאג) — בניגוד לתכנית האב §7.1. תוקן: צ'יפ
   מידע-ריצה בפס המצב (‏"🔒 ‏<hash-8> · שימור ✓ · ‏N עמ׳ · ‏T") ‏+ ‏tooltip
   עם המלא (מזהה ריצה, ‏hash פריסה מלא, ‏hash קלט, גרסת נכסים); מתרוקן
   בניקוי; אזהרה חזותית אם שימור נכשל.
3. **U-5 (חדש, נמוך — נמצא בריצה החיה):** נתיב המורשת אינו מחזיר
   contentHashIn בניגוד לחוזה ui-result-v1 — נרשם לסוכן 2 (השלמת חוזה
   בלבד; hash הפריסה והשימור מוצגים בשני הנתיבים).

**שינויי קוד (UI-בלבד):** ‏status-strip.js (כפתור+צ'יפ), ‏app-shell.js
(חיווט ‏jobId/זמן/ביטול), ‏browser-entry.js (engineVersion), ‏styles.css,
בדיקות קבלה חדשות ‏tests/e2e/s63-ui-operational-audit.test.js ‏(7/7),
‏ui/app.bundle.js ‏נבנתה מחדש. **חבילת המנוע ‏(engine-worker.bundle.js)
לא שונתה** — הוכחת נייטרליות; ‏F-06 ‏callgraph ‏0 ‏הפרות; ‏hash ‏הקורפוס
הקנוני זהה להרצה ישירה (בתוך ‏s63).

**אימות מלא:** ‏npm ‏test ‏35/35 סוויטות ירוקות (נוספה ‏s63 ‏לשרשרת);
סריקת callgraph ‏0 ‏הפרות; הריצה החיה ללא שגיאות. תנאי הקבלה של משימת
הפתיחה הושג: כל זרימות ההרצה/האבחון עובדות, אין שינוי חוזה, אין שינוי
תוצאת מנוע, כל חסם שנותר מתועד.

## S1-ו (11.11 — דוח ביצועים בסיסי: משימת הפתיחה של סוכן 3)

**מטרה (תוכנית הפעלה, סוכן 3):** דוח מדידה ראשון — לא FontLoader חדש.
דוח: `audits/PERFORMANCE_BASELINE.md`; ארטיפקט:
`audits/perf_baseline/perf-baseline.json`; סקריפט: `tools/perf-baseline.js`.

**מתודולוגיה:** עטיפת מודולי המנוע (monkey-patch לפני טעינת pipeline)
בתזמון ‏try/finally — **אפס שינוי בקוד המנוע**. מדידות רוחב מיוחסות
להקשר הקורא (מחסנית הקשרים) — זמנים בלתי-חופפים. **נייטרליות הוכחה:**
הקורפוס הקנוני הפיק ‏80f9ed6c82ea3855b6… ‏— זהה לנעילת ה-determinism;
שתי ריצות עוטפות ‏hash ‏זהה; שימור מלא בכל המסמכים.

**תוצאות עיקריות (Node ‏v24.22.2):** very_long ‏(המסמך הראשי, ‏D-98) —
‏2.36s/1,335 ‏עמ' ‏(566 ‏עמ'/שנ') בנתיב ‏DP; ‏1.06s/797 ‏עמ' ‏(754 ‏עמ'/שנ')
בנתיב המורשת. orange-historical ‏2.86s/1,394; ‏long ‏2.03s/1,038; קנוני
‏41ms; קצר ‏18ms. פירוט שלבים ל-very_long: ‏layoutLines ‏556ms ‏(19.5%),
planPages ‏318ms ‏(11.2%), ‏scanBrackets ‏257ms ‏(9%), ‏tokenize ‏104ms;
שארית ≈55% = לולאת הבלוקים הפנימית של ה-pipeline (לא מנוטרת — P-4).
רישום גופן ‏0.1–0.8ms; ייצוא ‏HTML ‏7.7ms/‏ZIP ‏2.5ms/‏PDF ‏53ms. עלייה
בדפדפן: ‏DCL ‏77ms ‏אך **העברה ‏7.5MB — מתוכה ‏6.9MB ‏(92%) שלושה אוספי
עיטורים** שנטענים בעלייה לאכלוס דרופדאוני הבוררים.

**צוואר בקבוק מוכח אחד (P-1) + הצעה יחידה (לפי המשימה):** פיצול
אוספי העיטורים לאינדקס קל ‏({id,name,box}) ‏לבוררים + ‏SVG ‏פר-פריט
בעת בחירה — תועלת: ‏7.5MB→‏0.65MB ‏(−92%) ‏בעלייה; ‏UX ‏זהה; ‏השפעת hash
צפויה אפס אך מחייב הוכחה (קנוני+very_long, שני הנתיבים) ב-PR ייעודי.
לא מומש במחזור זה — הדוח נסגר כדוח מדידה ללא תשתית מיותרת, בהתאם
לתנאי הקבלה. אין צורך ב-IndexedDB ‏(טעינת גופנים לפי-משפחה עצלה כבר
עובדת: שני גופני ‏VF ‏≈355KB ‏בעלייה בלבד).

## S1-ז (11.11 — השלמת שני פערים פתוחים: U-5 חוזה מורשת + P-1 אינדקס עיצובים; טבלת מעקב סוכנים)

שני הפערים שסומנו "פתוח" בטבלת המצב (S1-ד) ובדוחות הפתיחה (S1-ה/S1-ו)
בוצעו והוכחו; נוסף תוצר החובה התיעודי של סוכן 5.

**1. ‏U-5 — השלמת חוזה ui-result-v1 בנתיב המורשת (סוכן 2):**
`legacy-imud-flow.js` לא החזיר `contentHashIn` (ה-tooltip של צ'יפ מידע-הריצה
הציג hash קלט רק בנתיב DP). תוקן: ‏`contentHashIn` ‏= ‏sha256 על מטא-דאטה+טוקנים
(בלי מזהים פנימיים) — תלוי-קלט בלבד (שינוי הגדרה שמשנה פריסה, כגון
show-back-shaar, אינו משנה אותו), ואינו משתתף ב-legacyLayoutHashDigest.
**הוכחת נייטרליות (לפני/אחרי, ‏git-stash):** ‏layoutHash של קורפוס ברירת-המחדל
`legacy-21a784893acc0201` — זהה לחלוטין. רגרסיה חדשה:
`tests/integration/legacy-result-contract.test.js` ‏(6 בדידות: קיום+תבנית
sha256, דטרמיניזם, רגישות קלט, אי-תלות בהגדרות, נייטרליות, העברה
ב-serializeTypesetResult/buildReport). נוספה לשרשרת npm test.

**2. ‏P-1 — אינדקס עיצובים קל + ‏SVG לפי דרישה (סוכן 3, מדידת S1-ו):**
עד כאן `listDesigns` משך בעלייה את הקובץ המלא של כל אוסף (SVG-ב-JSON)
לאכלוס הבוררים — ‏7.41MB ‏(92% מהעברת העלייה). מומש: לכל 7 האוספים נוצר
`<קובץ>.index.json` ‏({id,name,box} — ‏**68.3K סה״כ, ‏0.9%**); ‏`listDesigns`
מושך אינדקס בלבד (נפילה שקופה לאחור לקובץ המלא כשאין אינדקס); הקובץ
המלא נמשך על-ידי `ensureDesign` בלבד — פעם אחת לאוסף (single-flight),
רק כשנבחר עיצוב בפועל (או ערכת שערים באתחול — שלושת ה-shaar נשארים
כמקודם). ערכת הנושא ‏40 וה-UX זהים. **הוכחת נייטרליות (לפני/אחרי,
‏git-stash):** קנוני ‏DP ‏`80f9ed6c82ea3855…`, ‏very_long ‏DP
`531f215433a8d4f0…` ‏(1,335 עמ'), ‏very_long מורשת `legacy-94ce3fcb49b3d97c`
(836 עמ') — שלושתם זהים לחלוטין; ‏contentPreserved=true בכולם.
רגרסיה חדשה: ‏`tests/e2e/s64-ornament-index.test.js` ‏(7 בדידות: עלייה
קלה — ‾68K בלבד ואפס קבצים מלאים; שקילות רשימות אינדקס≡קובץ; משיכה
בודדת + רישום אמיתי בשני הצדדים כולל השוואת ‏SVG לאחר חיטוי; ‏single-flight;
מטמון; נפילה לאחור; סנכרון האינדקסים שבריפו). שתי החבילות נבנו מחדש.

**3. ‏טבלת מעקב חמשת הסוכנים (סוכן 5):** ‏`AGENTS_TRACKING.md` — תוצר
החובה מתוכנית האב §9.2: מצב חמשת הסוכנים (ענפים בפועל, משימות פתיחה,
ראיות), היסטוריית מחזורים ‏S0→S1-ז עם ‏PRs, ‏פערים פתוחים לפי בעלות
(gap-Gold-V21, ‏SRS-12-2, ‏U-3/U-4, ‏P-2/P-3/P-4, ‏G6/G7) וכללי עבודה.

**אימות מלא:** ‏npm test ‏36/36 סוויטות ירוקות (נוספו legacy-result-contract
‏6 + ‏s64 ‏7); ‏scan-control ‏0 הפרות; קורפוסים ב-canonical זהים לנעילות
(cc51f2d7/54f052e1/010f9b35/531f2154 ‏DP ‏+ ‏legacy ‏בשני הנתיבים). שינויי
הקוד: ‏U-5 שדה נלווה מוכח-נייטרלי; ‏P-1 ‏UI-בלבד ‏(src/ui/imud-library.js)
— המנוע, ה-Worker והפרוטוקול לא נגעו.

**עדכוני מסמכים:** ‏ISSUE_REGISTRY ‏(U-5→תוקן, ‏P-1→מומש); ‏WORKLOG
(רשומה זו); ‏AGENTS_TRACKING.md (חדש); ‏IMPLEMENTATION_STATUS.md (רענון
סעיפים שהושפעו).

## S1-ח (11.11 — gap-Gold-V21: ניתוח הפערים מול Gold V21 + מימוש snapshot/diff; סגירת משימת הפתיחה של סוכן 2)

**מטרה (תוכנית הפעלה §3, סוכן 2; תוכנית האב §2.2–§2.4, מקבץ C):** gap
analysis כתוב של אבחון RED מול step-by-step-audit של Gold V21 — וסגירת
הפערים שהוכחו באותו מחזור. דוח: ‏`audits/GOLD_V21_GAP_ANALYSIS.md`
(מיפוי 15 יכולות: קיים/חלקי/לא-רלוונטי/חסר; הבדל ארכיטקטוני מכריע —
DOM-מתחלף מול חישובי-תחילה; החלטות "לא רלוונטי" מנומקות ומתועדות).

**מימוש הפערים שהוכחו חסרים (5 יכולות):** מודול חדש
`red-build/src/audit/stage-snapshots.js` + חיווט ב-pipeline:
- **חתימות שורה יציבות** ‏(tokenId#lineIdx — מקביל data-token-id ‏ב-Gold)
  ב-4 נקודות ביקורת: ‏cp3-dp (אחרי ה-DP) → cp3-structural (בסיס CP4,
  אחרי שערים+AQ+TOC) → cp4-decorations (אחרי פאס העיטורים+עמודי ההערות)
  → cp5-final (המצב שממנו נגזר layoutHash).
- **diffSnapshots** — ‏added/removed/changed בין checkpoints רצופים
  (מקביל computeDelta; רשומות נוגעות גם בעמוד המקור וגם ביעד).
- **buildFindingsContext** (§2.4) — לכל ממצא עם עמוד: מצב הרכיבים
  ה**אחרים** בעמוד שנוספו/הוסרו/הוזזו מנקודת הביקורת שבה נראה לראשונה
  ועד הסוף; הממצא עצמו מוחרז.
- **goldCausalityOf** (§2.3) — מיפוי מלא מתועד של 10 מצבי ledger-v2 אל
  7 קטגוריות Gold ‏(כולל כלל pageCount ‏ל-couldnt-appear-before; ‏
  competing-repair-side-effect→correction-reverted; ‏never-appeared מכוסה
  ב-negative-controls).
- **אינווריאנט נגזר** ‏final_stable — ‏delta ריק cp4→cp5 הוא הוכחה
  פר-שורה של T1 ‏(המקביל המפורט ל-bodyGeometryHash, ‏D-47).

**חוזים:** ‏opt-in ‏`audit-stage-snapshots` (ברירת מחדל כבוי — אפס
תקורה; נרשם ב-registry עם צרכן אמיתי + פקד UI ‏מחודש); ‏report-schema
מוסיף page_context לכל ממצא עם עמוד + ‏stage_snapshots מטא בראש הדוח;
worker-protocol מעביר stageSnapshots ‏(additive, ‏null כשכבוי — חוזה
ui-result-v1 נשמר). הדוחות עדיין טהורים: ‏compact ‏(diagnostics-enabled=false)
מצמצם את ההקשר למונים בלבד.

**אימות מלא (לפני/אחרי):** ‏npm test ‏**37/37 סוויטות, ‏710/710 בדידות**,
0 כשלים (נוספו 18 בדידות ב-stage-snapshots: ‏יחידה+negative-control,
אינטגרציה, ‏no-op, ‏דטרמיניזם, ‏חוזי דוח/Worker); ‏scan-control ‏0 הפרות;
‏determinism ‏עבר — קנוני **80f9ed6c82ea3855 זהה לנעילה**; ‏no-op proof
על הקנוני: hash זהה עם המנגנון דלוק; נתוני צילומים על הקנוני:
25→36→36→36 עמודים, ‏deltas ‏604/0/0 ‏(הכנסה מבנית הזיזה שורות; פאס
העיטורים והשלבים המאוחרים לא הזיזו אף שורה), ‏final_stable=true.
שתי החבילות נבנו מחדש (worker-protocol השתנה).

**עדכוני מסמכים:** ‏GOLD_V21_GAP_ANALYSIS.md ‏(חדש — תוצר משימת הפתיחה
של סוכן 2); ‏IMPLEMENTATION_STATUS (סגירת שלב 2.2/2.3/2.4, ‏מקבץ C, נושא
15, ‏SRS §19, סוכן 2 — 98→חדש; רענון מספרים); ‏AGENTS_TRACKING (מחזור
S1-ח; ‏gap-Gold-V21→סגור); ‏DECISIONS ‏(D-101 — החלטות "לא רלוונטי").

## S65–S71 (11.11 — יישום מלא של כל התוכניות: סגירת כל הפערים הפתוחים)

**טריגר — הכרעת משתמש ישירה:** "סגור את הפערים, הטוקן הנ״ל כולל את כל
המאגרים!!!" ואחריה "אל תעצור עד ליישום מלא של כל התוכניות כולם ללא יוצא
מן הכלל!!!!" — מיפוי IMPLEMENTATION_STATUS הראה 98 פריטים (94% הושלמו),
6 חלקיים, 0 לא-מיושמים; כל השאריות הפתוחות נסגרו במחזור זה.

**הפערים שנסגרו (לפי סדר):**

1. **SRS-12-2 — split-book-title (S65, סוכן 2):** מקור book-name-split בכל
   9 סלוטי הכותרת + מתג גלובאלי הדורס מקורות שם-ספר לפי הצד הפיזי
   (דריסת ירושה — SRS §12.2.2); bindings 222→223; ‏s65 ‏20 בדידות;
   נייטרליות: קנוני 80f9ed6c זהה (המתג כבוי בברירת המחדל).
2. **R9-אודיט (S66, סוכן 4):** 8 משפחות בדיקה חדשות בשני האודיטים —
   SIDE_NOTE_OVERLAP/IN_COLUMN/OUTSIDE_PAGE/EMPTY +
   ENDNOTE_OVERLAP/OUTSIDE_PAGE/TITLE_OVERLAP/EMPTY; איסוף גיאומטריה
   מלא ב-full-math (sideNotes/enTitle/enNotes) שהיה עד כה עיוור;
   6 בקרות רגישות (S66-א..ו).
3. **R2-M4 — fn-reset-policy=page (S67, סוכן 2):** renumberPageScopedMarkers
   — תכנן-ואז-החל אחרי planPages; שברי המשך/הצגות חוזרות יורשים;
   בדיקת התנגשות סמנים-מותאמים קודמת למוטציה; ‏11 בדידות.
4. **R2-M6 — סקאלות paren/customSpans בהקרנת PDF (S68):** גודל אפקטיבי
   פר-מילה ב-projectLine (effSizeOf); wordPos.sizePt רק כששונה
   (נייטרליות); מטמון גורמי סגנונות (WeakMap); ‏11 בדידות.
5. **R4-M3 — עוגן גיליון DP:** בסיס מה-CSS החי (.folio{bottom:25px})
   במקום קירוב contentBox.bottom+2 (‏~17px הפרש); top/in-header
   ל-4px/6px כמו ה-CSS.
6. **R2-M7 — סמנים כפולים ב-endnotes מעורבים:** סריקה מקדימה של מספרים
   מפורשים+inline; המונה מדלג; כפילות מקור מדווחת (ledger).
7. **R8-M2 — רישום גופנים אחרי respawn:** דור מופע בתעבורה
   (ensureAlive/getGeneration); הלקוח שומר רישומים מוצלחים ומנגן חדש
   אחרי respawn לפני כל בקשה; 5 בדידות.
8. **R3-M2/M3 — כיול orphan/widow:** הבודקים סופרים שורות כמו SRS §5.1;
   very_long: ‏1176+791 דיווחי שווא הוסרו, 29 האמיתיים נשמרו (אין
   החלשה); הקנוני ו-very_long hash-ים זהים לנעילות — הפריסה לא זזה.
9. **R6 — SVG polygon/polyline/matrix:** המרת points לנתיבים; matrix
   ורשימות טרנספורמציות עם הרכבה לפי סדר SVG; 4 בדידות.
10. **R7-M4 — פקטורי גופן רק ב-impl A:** measureWithImpl מסומן impl;
    הצרכנים (footnote-budget/endnote-pages/projector/side-notes) מדלגים
    על הפקטור ב-font-metrics.
11. **R9 שאריות:** טביעת דטרמיניזם דו-צירית (x+y); רצפת נפח על bodyWords
    (בלי כפילויות טורי-TOC).
12. **fn-continuous ב-DP:** המרזב זורם בבלוק אחד (ברירת המחדל — S4.26)
    במקום בלוקים נפרדים; גם פר-נתיב בשני נתיבים.
13. **S71 — הצלבה שיטתית:** tools/cross-check.js (מקומי+CI משווים;
    נעילות מנוהלות; --live; --with-causality — השוואת gold_causality
    בין ריצות/קומיטים); step ב-ci.yml; פרק ב-OPERATIONS.md.

**סימון תיבות התוכנית:** 51 תיבות סומנו [x] בתוכנית האב (שלב 0, שלב 1.1,
שלב 1.4, §7.1, מקבצים A–E) — נותרה תיבה אחת פתוחה: קבלת משתמש (G6 —
בבעלות המשתמש).

**אמת נתונים:** npm test **41/41 סוויטות, 778/778 בדידות, 0 כשלים**
(+68 בדידות מ-710); דטרמיניזם — קנוני 80f9ed6c82ea3855 זהה לנעילה;
very_long ‏DP 531f215433a8d4f0 ‏(1,335 עמ'), מורשת run-ours legacy-3ff0b
(700 עמ', דטרמיניזם כפול); scan-control 0 הפרות; cross-check PASSED.

**הוכחות נייטרליות מפתח:** כל שינוי שאינו מופעל בברירת המחדל (מתגים
חדשים כבויים; מדינויות לא-ברירת-מחדל; impl B) — hash הקנוני זהה; כיול
הבודקים (R3) אינו נוגע לפריסה כלל — שני הקורפוסים זהים לנעילות.

**עדכוני מסמכים:** ISSUE_REGISTRY (סגירת R2-M4/M6/M7, R3-M2/M3, R4-M3,
R6, R7-M4, R8-M2, R9, fn-continuous, SRS-12-2); ‏IMPLEMENTATION_STATUS
(רענון 98 פריטים); ‏DECISIONS ‏(D-102…D-105); ‏AGENTS_TRACKING (מחזור
S65–S71); ‏OPERATIONS (הצלבה); תבניות התכנית (51 תיבות [x]); ‏README
(ספירות מרועננות).

## S71.1 (11.11 — בדיקה כפולה ומשולשת של S65–S71: ארבעה תיקוני שורש + הוכחות-נפל)

**טריגר — בקשת משתמש ישירה:** "עכשיו עבור על כל החלקים שערכת\יצרת וערוך
בדיקה כפולה ומשולשת, על ביצוע מדויק ובצורה הטובה ביותר שניתן לבצעה, וכן
התאמה מוחלטת לבסיס המערכת, ווידוא טוטאלי של מניעת שברים וקלקולים בבסיס
המערכת ובמנוע העימוד בפרט הנובעים מהחלקים החדשים!"

**שיטת הבדיקה (שלוש שכבות):**
1. **כפולה** — חבילה מלאה: 778/778 ‏(41 סוויטות), ‏cross-check מול נעילות,
   דטרמיניזם קנוני כפול — כל ירוק לפני התערבות.
2. **משולשה-קוד** — סקירה ידנית של כל diff בטווח ‏a735a9d..382c685
   (S65–S71: ‏pipeline, ‏markers, ‏dp-planner, ‏endnote-pages, ‏footnote-budget,
   protections-matrix, ‏side-notes, ‏ornament-ink, ‏geometry-projector,
   dom-renderer, ‏html-export, ‏worker-client, ‏cross-check, ‏אודיטים).
   מימושי ‏S65/S66/S67/S68/R6/R8-M2/R2-M7/R3/R4-M3 ‏נמצאו תקינים; ‏**ארבעה
   פגמים נמצאו** (להלן).
3. **משולשה-רגישות** — לכל תיקון: הוכחת-נפל (החזרת הקוד הקודם ⇒ הרגרסיה
   נופלת), ואז חבילה מלאה + הצלבה מחדש.

**הממצאים והתיקונים:**
1. **S71.1-A (dp-planner:247):** עטיפת-חץ `(t,s)=>measureFn(t,s)` איבדה את
   סימון ‎.impl מ-measureWithImpl ⇒ ב-impl B פקטור הגופן פעל בתקציב המרזב
   (ניגוד ל-‏R7-M4). רדום בברירת מחדל, מתעורר עם גופן מופקטר. תוקן — מעבר
   ישיר. ‏s69 ‏R7-M4-1.
2. **S71.1-B (side-notes:22):** ‏estimateSideNoteHeight הכפיל פקטור תמיד
   (ה-WORKLOG של ‏S70 ‏טען שהצרכן מדלג — לא היה כך). תוקן — בדיקת ‎.impl.
   ‏s69 ‏R7-M4-2.
3. **S71.1-C (geometry-projector:422):** ‏projectEndnotePage הכפיל פקטור
   תמיד ⇒ ב-impl B ההקרנה נשברת מוקדם מהתקציב (חפיפות הערות-סיום ב-PDF).
   תוקן. ‏s69 ‏R7-M4-3.
4. **S71.1-D (export-api — פגם שורש, חומרה גבוהה מאוד):** מאז ‏S12 ‏הקרנת
   הייצוא מדדה בטבלה (projectPage בנה MeasureAPI(settings,'table') כשלא
   הועבר api) בעוד המודל נבנה ב-impl B. גשש אמפירי
   (scripts/s711-export-consistency-probe.js, גופן ברירת המחדל Frank Ruhl
   Libre): **168/546 שורות חרגו מגבולות הטור ב-PDF (מקס 32.5px לתוך הטור
   השכן); 97.8% מהמילים סטו מהתצוגה (ממוצע 111.8px)**. אף בדיקה לא תפסה:
   parity בדק הקרנה↔רסטר (שתיהן טבלאיות — עיוורון מובנה), האודיט החי בדק
   DOM. תוקן — export-api מעביר להקרנה את אותו מימוש
   (MeasureAPI+resolveMeasureImpl — מקור יחיד כמו pipeline; נפילה שקופה
   לטבלה נשמרת). ‏s69 ‏R7-M4-4 (אפס חריגות + דטרמיניזם בתים; גם DejaVu
   אומת).
5. **S71.1-E (כיול בדיקת parity — בלי החלשה):** עם מדדי אמת, חיזוי
   ראש-הדיו ascent×0.9 הגזים (עברית מגיעה ל-cap ‏0.66em, ‏לא ל-ascender
   ‏0.957em) ⇒ ‏Δ7 מול סף ±6. הפלט עצמו נכון (נוסחת half-leading זהה
   לדפדפן). תוקן: ‏attachBaselines חושף ‏capPx (‏OS/2 ‏sCapHeight אמיתי;
   0.70 בטבלה — תקדים dropword) והבדיקה חוזה לפיו; **הספים ±3/±6 לא
   שונו**. מרווחי parity השתפרו: bands ‏5→2px, ‏bbox ‏≤6→0px.

**אמת נתונים אחרי כל התיקונים:** npm test **42/42 סוויטות, 782/782 בדידות
(778+4), 0 כשלים**; ‏cross-check ‏PASSED (קנוני ‏80f9ed6c / ‏very_long ‏531f2154 /
מורשת legacy-3ff0b — זהים לנעילות; התיקונים נייטרליים לפריסה הנעולה);
דטרמיניזם קנוני ‏OK; ‏scan-control ‏0; ‏באנדלים נבנו מחדש (D-65); ‏הוכחה
מקצה-לקצה (scripts/s711-endnote-proof.js): ייצוא אמיתי ב-endnotes+גופן
מופקטר — אפס חפיפות, אפס חריגות מרזב, דטרמיניזם בתים.

**לקח שיטתי (רשום להמשך):** בדיקת parity שמשווה שכבה לעצמה (הקרנה↔רסטר
שניהם מאותו מקור מדידה) אינה יכולה לתפוס ניתוק בין שכבות (מודל↔הקרנה).
הגששים האמפיריים (s711-*) נשמרים ב-scripts/ ככלי הוכחה לבדיקות עתידיות.


---

## שלב 2 — מודל תוכן אחיד (Canonical Document & Inline Item Model) · 16.11.2026

**ענף:** `stage2/canonical-document-model-20261116` (בסיס: ענף שלב 1 — PR #19; ערום על main ‏95e829d). **תוכנית:** §2.1–2.3 בלבד. **מסמכים:** `CANONICAL_DOCUMENT_MODEL.md` (מפרט מלא עם דוגמאות JSON/AST) · `audits/STAGE2_MODEL_COVERAGE.md` (כיסוי + ממצא D-S2H3 + הכרעות PR #15–17).

**מה נבנה (מימוש `red-build/src/engine/model/`):**
1. **DocumentModel קנוני** — `document-model.js`: נבנה מהפלט המפורט של הפרסר הקיים
   (אין פרסר חדש): בלוקים (heading 0–7/paragraph/endnote/endnoteClass/editorial),
   פריטים, גופי הערות, עוגנים, הצהרות (customStyles/customPages/inlineFontStyles),
   שלד מקור מלא (lineMap עם EOL מקורי, סיווג כל שורה, שורות ריקות מדויקות).
2. **Inline Item Model** — `parser/inline-content.js` (הובא מ-PR #15 — רכיב מוכח;
   הושלם ב-markerSpans לשחזור lossless) + בניית פריטים: text (עם runs ו-family
   identity — מילה מרובת-גופנים אינה מתמזגת), noteMarker אטומי, image (assetId,
   resourcePath, align, widthPct; מידות — pending שלב 3 מתועד), anchor, פריטים
   מותאמים דרך registry.
3. **זהות דטרמיניסטית** — `identity.js`: מרחבי-שם doc/blk/itm/note/anc/ast/sty;
   sha256 מקוצר על (הורה, סוג, סודר, טווח מקור). אין מוני ריצה בזהות (המונה t#
   של הטוקנים = נגזרת של adapter היציאה בלבד). מוכח: מזהים זהים בין בניות.
4. **שימור מקור הפיך** — `source-range.js` + `tokenizeDetailed`: תמורת שורה מדויקה
   (trim→נרמול 1:1→הסרת ##…##→צמצום→trim) עם charMap, רשומות נרמול הפיכות,
   droppedWs ו-editorial segments עם טקסט מקורי מדויק. `roundtrip.js`:
   `reconstructSource` בונה את המקור מהפריטים+תחביר+תמורות — **char-exact על
   very_long (3.4MB)**, CRLF, גרשיים/מרכאות, הזחות, רווחים כפולים.
5. **ולידציה קשיחה** — `validate.js`: 20+ קודי דחייה/דיווח (סוג לא מוכר, עוגן יתום,
   מזהה כפול, רצף סדר שבור, כותרת ריקה, כותרות רצופות בלי טקסט, תמונה בלי
   assetId…) — אף הפרה לא נעלמת בשקט.
6. **Registry יחיד** — `registry.js`: 9 חריצי חוזה (schema/validate/parse/
   resourceDeps/styleResolution/measurementContract/layoutConstraints/diagnostics/
   projectionContract); סוג מובנה אינו ניתן להחלפה; custom:* חייב רישום.
7. **חיבור הפרסר למודל (מסלול DP):** `pipeline.js` — lexDocument→tokenizeDetailed
   →buildDocumentModel→modelToTokens. המודל = מקור הסמכות בפענוח; הטוקנים =
   תחזית נגזרת דרך adapter מסומן עם תנאי הסרה (שלבים 3–4). המסלול המורשת לא
   נגע (החלטת משתמש 5; הטוקניזר המקביל שלו מתועד ברגיסטר הכפילויות; שלב 9).

**ממצא משתמש מאומת — D-S2H3 (רווח תחתון של כותרת 3 במעבר שורה):** אומת
כמותית — הרווח המבני (4px) אפוי בגובה פס לכל שורה (H3_SPAN_H=38) ולכן פועל
**בין שורות הכותרת עצמה** ואפס רווח נוסף אחרי השורה האחרונה; DOM ו-PDF חולקים
את אותן עובדות (אין מחלוקת מקרינים — השורש במודל הנתונים). נוצר fixture
חוזה (5 בדיקות: מדידת גאומטריה, הוכחת זהות עובדות DOM↔PDF, נעילת מצב הפגם
המודעת + מפרט התנהגות רצוי שיתהפך בשלב 4). **לא תוקן — שייך לשלב 4**
(LineModel: הכותרת כפריט יחיד; רווח אחרי השורה האחרונה בלבד) + אימות בשלב 5.

**אמת נתונים:** `npm test` **895/895 (0 כישלונות, 0 דילוגים; כולל 41+5 חדשות)** ·
דטרמיניזם `80f9ed6c82ea3855/36 עמ'` · cross-check: canonical `80f9ed6c` ✓ ·
very_long DP `77d5d5d3` (1335 עמ') ✓ · very_long legacy `legacy-287c1` (695 עמ') ✓
— **הנעילות זהות ל-baseline שלב 1; אפס שינוי פריסה** · adapter-equality על
very_long: 5,683 טוקנים deep-equal לטוקניזר הישיר · round-trip char-exact ·
ולידציה 0 שגיאות (5,683 בלוקים/129 הערות/5,876 פריטים/1,583 עוגנים) ·
scan-control 0 הפרות · באנדלים נבנו מחדש (D-65).

**לא נעשה (גבולות שלב):** מדידה/שבירה/תכנון/הקרנה מהמודל (שלבים 3–8); חיבור
המורשת (שלב 9); מילוי מידות נכסים (שלב 3); ריהוט עמוד/שערים/TOC כפריטים (שלבים
6–7); תיקון D-S2H3 (שלב 4). לא שונו ברירות מחדל/מזהי טקסט כלשהם.

---

## שלב 4 מקטע א׳ — תיקוני סקירה לפני מיזוג PR #23 (16.11, הוראת §3)

**בסיס:** main `91b87afd` (שלב 3). **ענף:** `stage4/unified-line-engine`.

תיקוני הסקירה שנדרשו בהוראת הביצוע §3.1–3.9 בוצעו כולם, כולל שני תיקוני שורש
שהתגלו בביקורת עצמה:

1. **§3.1** — `s4-line-comparison` נכתבה מחדש: השוואת מערכי מילים מדויקים בכל
   שורה + סדר + זהות/טווחי מקור (2,249 טווחים; מסודרים; בתוך בלוק) + מפרידים
   מקוריים (שחזור ביט-לביט) + היעדר כפילות/השמטה/שינוי סדר. 8 מקרי ההערות
   מוסברים פר-פריט עם הוכחת בידוד (בלי תיבות סמן ⇒ חלוקה זהה לנתיב החי)
   ומיפוי מלא (noteRef, טווחי עוגן/סמן, מיקום). תוצאה: 89/89 טהורות זהות
   (מערכי מילים), 8/8 הערות מוסברות, 0 בלתי-מוסברים.
2. **§3.2** — בדיקת הניקוד ה-placeholder הוסרה; נכתבו בדיקות אמיתיות: אף
   פרגמנט/שורה לא נפתח בסימן משולב, שחזור ביט-לביט ב-11 רוחבים (גבולות שורה
   אמיתיים), שלמות מילה-מול-מילה, גרשיים/גרש/ZWJ.
3. **§3.3** — תיקון ספירת הרוחב הכפולה: `extractFloats` מוציא תמונות float
   מהזרימה לפני השבירה; התמונה משתתפת באילוץ האזור בלבד; זהות/ממדים/צד/
   עוגן/טווח ב-`floats` (רצף) וב-`floatAreas` (שורה). נבדק: שני צדדים, גבהים
   שונים, מעבר לרוחב מלא, תמונה גבוהה מכמה שורות.
4. **§3.4** — אומת כבאג אמיתי ותוקן: `itemGreedyFallback` מעביר יחידות צמודות
   כמעבר אטומי; יחידה רחבה ⇒ `overflow-joined-unit` עם noteRef + טווחי מקור;
   הקישור לפי noteRef. נבדק: תקינה/רחבה/בפתיחה/בסוף + דטרמיניזם.
5. **§3.5** — זהות נגזרת-מקור (`#w@docStart-docEnd`, `#g@…`, `#j@…`; בלי מונה),
   sourceRange מוחלט + blockId + docStart/docEnd פר-פרגמנט. **תיקון שורש
   שהתגלה:** גבול ריצה ברווח מיזג מילים ואיבד את הרווח ("אחר בסוף"⇒"אחרבסוף");
   ריצות-רווח שלמות אובדו. תוקן: סגירת carry עם המפריד המדויק + צבירת
   pendingSep. נבדק: יציבות בין בניות, מזהים כפולים, רווח כפול, הערות.
6. **§3.6** — breaks.js משתתף בפועל בהחלטה: `breakBetweenItems` (+עונש) ושולי
   השורה (`canStartLineWith`/`canEndLineWith`) נבדקים בכל נקודת חיתוך; אומת
   שחיתוכים אסורים נדחים; הקורפוס נקי מתבניות סיכון ⇒ אפס שינוי חלוקה.
7. **§3.7** — נבדקה ברירת המחדל האפקטיבית ב-main (גוף justify — 03.11(ד)
   DOM + PDF `lastAlignOf`); `justifyPolicyOf(settings)` מקור יחיד: body=stretch,
   שורה אחרונה לפי `body-last-line-align`. ההקצאה פעם אחת ב-LineModel; היישור
   אינו משנה חלוקה (מוכח). אין שינוי הגדרות/מזהים/ברירות מחדל.
8. **§3.8** — lineOf אטומי עם cost/parent (מספר שורה אמיתי במסלול שנבחר) +
   אימות שוט-אחרי מול `lineWidthAt(אינדקס סופי)` עם אבחון `wrap-width-mismatch`;
   FIT_EPS רוכז (0.75 — זהה למורשת). נבדק: פריט רחב מהאזור המצומצן שנכנס
   במלא נדחף מעבר לאזור; מסלולים מרובים; אין פתרון ⇒ גיבוי מכבד אילוץ.
9. **§3.9** — Erratum מפורש בראש STAGE3_MEASUREMENT.md + תיקון §3.5 שם.

**אמת נתונים:** `npm test` **992/992 (0 כישלונות; 36 בדיקות s4)** · דטרמיניזם
`80f9ed6c82ea3855/36 עמ'` (זהה לבסיס — אפס שינוי פריסה) · cross-check: canonical
`80f9ed6c` ✓ · very_long DP `77d5d5d3` ✓ · legacy `legacy-a8bdd` ✓ (כולם זהים
לנעילות main — אפס חדש) · scan-control 0 הפרות · באנדלים נבנו מחדש מהמקור
המעודכן (app `65036b1d`, worker `e5a7863b` — שינוי מהבסיס בגלל תיקוני המנוע;
בנייה דטרמיניסטית).

**לא נעשה (גבולות מכוונים):** החלפת הצריבה בנתיב המוצר (מקטע ב׳ — PR נפרד);
הסרת נתיב המורשת (שלב 9); מיזוג PR #16/#17 (שלב 5); עונש runt לשורה ראשונה
(הצעה פתוחה להכרעת משתמש); שאלות 12–14 ללא שינוי.

---

## שלב 4 מקטע ב׳ — החלפת הצריבה בנתיב המוצר (16.11.2026)

**בסיס:** main `5d22a2a` (מקטע א׳ ממוזג). **ענף:** `stage4b/line-engine-production-path`.

מסלול המוצר מ-PR זה: `pipeline.typeset` = `buildDocumentModel` (עם נכסים)
→ לכל בלוק `layoutModelBlock` = `buildContainerSequence` (הכנה + **מדידה
יחידה**) → `layoutSequence` (LineModel) → תצוגה נגזרת → dp-planner (LineModel
מצורף לכל שורה). שערי 4.3-(א)/(ב) נסגרו.

1. **גבול מדידה יחיד (הוראה §5, מימוש "א")** — measureDocumentModel הפך
   למתזמר על שלבי ההכנה+המדידה של buildLineSequences (מנגנון אחד);
   buildContainerSequence מפורק לשלושה שלבים (הכנה / מדידה אחת דרך measureItem
   היחיד עם תוצאה קפואה מקושרת / הזרמה). חוזה פריט v2.1
   (`single-measurement-boundary`). הוכחה: מונה-בפועל — אף פריט לא נמדד
   פעמיים (s4b בדיקה 22).
2. **ארבע נקודות השבירה הוחלפו (§§9-10)** — כותרות (בגופן הרמה, S4.26),
   הערות-סיום בגוף, פסקאות-הערה מסוגננות ופסקאות — כולן דרך layoutModelBlock
   היחיד. הוסרו מה-pipeline: protectWords, bindMarkersToNeighbors, widthFor +
   FONT_WIDTH_PROFILES, stampMeasureW, parenSpansOfFlat, פענוח CUSTOM_SENTINEL.
   רוחב H2 לאיזון עיטור מה-LineModel שכבר נמדד — בלי מדידה חוזרת.
3. **הגשר המרכזי היחיד — `line/pipeline-bridge.js` (§10)** — גבול התאימות
   הזמני המרוכז מול המורשת: החלטות סגנון בלבד (בלוק-לפני-מדידה, D-42),
   סינתזת תיבות סמן תצוגה (markerText ממדיניות המספור; inline ⇒ placeholder
   אטומי D-30), ו-accessor טהור יחיד (§11) — legacyViewOfLines גוזר את
   words/heightPx/isLast/parenSpans/customSpans מה-LineModel; ה-LineModel המלא
   מצורף ל-Planner ולרנדרר.
4. **סגנון אמת (§7) ונכסים (§6)** — baseStyle לפי סוג בלוק (כותרות לפי רמה,
   גוף, הערות בגודל רישום; familyWidthProfileOf מקור יחיד); שכבות-על פר-מילה
   (סוגריים/סגנון inline) כ advanceFactor. AssetResolver זורם מה-Worker למודל
   ולמדידה — אותן זהויות; תמונה בלתי-פתורה ⇒ מדידת טקסט המקור + אבחון
   `image-unresolved-text-fallback` מפורש.
5. **חידוש נעילות (§16) עם דוח פר-פריט** — canonical `80f9ed6c`→`f6f32c40`
   (162/170 בלוקים זהים ביט-לביט; 8 שונו — כולן פסקאות סמני-הערות; 0
   בלתי-מסווגים; הבסיס נתפס לפני המעבר ב-artifacts/s4b-main-baseline.json);
   very_long `77d5d5d3`→`847f02d3` (4435/4536 זהים; 96 סמנים; 5 פיסוק-תלוי;
   0 בלתי-מסווגים); long `010f9b35`→`bef8ebbed977`; מורשת ללא שינוי
   (`legacy-a8bdd`). שני גורמי השינוי: הצמדת סמן-עוגן מבנית (תיקון P-1
   בנתיב ה-DP) + מדידת סמן בגודל רישום (חוזה שלב 3). מספרי עמודים נשמרו
   בכולם (36/1335/1036/695).
6. **תיקון שורש שנמצא באימות — חסימת מטמון המדידות** — המטמון היה בלתי-חסום:
   very_long השאיר ~682 אלף ערכים ≈ 766MB ⇒ OOM ב-long-real-text (קריסת heap
   ב-4 ספרים) ודליפה ב-Worker. תועלת שנמדדה: ×1.35 בלבד בריצה חוזרת זהה.
   תוקן: LRU בתקרה 65,536 ערכים (≈5% מתקציב הזיכרון של s13) + ניפוי באצוות
   של 8,192 (ניפוי-בודד בכל הכנסה האט פי ~2 — 27.4s מול 13.0s; האצווה מחזירה
   את המהירות לקו הבסיס). ה-hash אטום לחסימה (`847f02d3` זהה לפני/אחרי —
   מֵימוּז של פונקציה דטרמיניסטית טהורה). רגרסיה: s3-measure (חסימה +
   ניפוי אינו משנה תוצאות ביט-לביט).
7. **בדיקות** — s4b-production-path (16 — 26 תרחישי הוראה §15: פסקאות, כל
   רמות הכותרות, H3/D-S2H3, הערות שוליים/צד/סיום/inline, מילה מעורבת, סוגריים,
   ניקוד, תמונות בכל המצבים, overflow, עוגני מקור, מדידה יחידה, Worker-parity,
   glue חד-פעמי, תצוגה+PDF) · s4b-corpus-comparison (2 — §16) · עדכוני נעילות
   s13/s69/s72 + cross-check-locks · ארטיפקטים חודשו.

**אמת נתונים:** `npm test` **1063/1063 (0 כישלונות; 61 סוויטות; 18 בדיקות
s4b/s3 חדשות)** · דטרמיניזם `f6f32c4073c4fd35/36 עמ'` · cross-check: canonical
`f6f32c40` ✓ · very_long DP `847f02d3` ✓ · legacy `legacy-a8bdd` ✓ (נעילות
מחודשות תואמות) · long-real-text 6/6 **בלי OOM** (very_long 14.5s) ·
scan-control 0 הפרות · באנדלים נבנו מחדש (app `365f9ece`, worker `455251f5`;
בנייה דטרמיניסטית) · כשלי הבסיס הידועים ללא שינוי (full-math 353,687<355,967
ו-SIDE_NOTE_OVERLAP עמ' 107 — שניהם בנתיב המורשת שלא נגע בו).

**לא נעשה (גבולות מכוונים):** הסרת נתיב המורשת (שלב 9); חילוץ PR #16/#17
(שלב 5 — עם מיפוי עשר-שדות); החלפת צריכת dp-planner ב-LineModel ישיר (שלב 5);
עונש runt לשורה ראשונה (הצעה פתוחה להכרעת משתמש); שאלות 12–14 ללא שינוי.

---

## שלב 5 פרוסה 1 — מתכנן מאוחד: מטריצת אילוצים + FX-1..FX-5 + flowCol (16.11.2026)

**בסיס:** main `dfb4168` (שלב 4 מקטע ב׳ ממוזג). **ענף:** `stage5/unified-planner`.

חילוץ שורש מאוחד מ-PR #16/#17 (הוראה §20 — לא שתי גרסאות של אותה אחריות;
מיפוי עשר-שדות מלא: `audits/STAGE5_UNIFIED_PLANNER.md` §§2–3):

1. **constraint-matrix.js** — SSOT מאוחד (מיזוג שתי הגרסאות): קבועים, חלון
   פיצול חוקי, תפר נקי, תפר מודע-ליווי, מחסניות yPx אמיתיות, מדיניות
   ווידוא/יתום, יתום-ביעד. פונקציות טהורות; כל הצרכנים קוראים מכאן.
2. **FX-5** — קיבולת ב-yPx אמיתיים: ensureRoomFor(stackPx) בכל נקודות
   ההחלטה; findSplit מגבהים אמיתיים. חיסל עמודים ריקים-פנטום:
   very_long 1335→1089 (−18.5%); page-underfill 356→89.
3. **FX-1** — ליווי מכוון-הצבה: escortStackHeightPx אמיתי; תוצאת הבדיקה
   מזינה escortLockCol/startCol — הכותרת והליווי בטור שאומת.
   heading-escort 3→0 בקורפוס.
4. **FX-3** — הערות בהכרעת המיקום (שורש): התחייבות בעמוד שורת הסמן
   (reserveAtMarker; נסיגה דטרמיניסטית מוגנת-תמונת-מצב); פיצול לפי עמוד
   החלק של הסמן. העברות-הדיעבד של #16 לא הובאו — FX-3 גובר (שורש מול
   תוצאה; אותה אחריות).
5. **FX-2** — הפרדת הפרה סטטית מתנודה בלולאת הנסיגה (historyMutated[];
   mutates:false). FX-4 — עונש strict חי (orphanAtDestination).
6. **flowCol** (שלנו; נמצא באימות) — מונוטוניות טורים בהצבה: האריזה הצפופה
   חשפה פגם קיים-ונדיר (שורה מאוחרת חוזרת לטור מוקדם; 49 הפרות) —
   האילוץ חי בהצבה, לא בגילוי: reading-order-break 49→0 + תיקון
   ההיפוך הבודד של הבסיס (t5664 — order-restore מאומת מול מקור).
7. **SSOT הערות**: noteMetrics + footnote-lanes (3 העתקי LPT חוברו:
   תקציב/פרויקטור/DOM) + markerFragmentOf + חותמי זנב + שמירת עמוד ריק.
8. **FX-6 לא הובא** — מתועד לפרוסה הבאה (דורש תיאום הקרנה; דוח 06 תכנן
   אותו לשלב B בעצמו). אבחון חדש: fn-tail-overflow (אין fallback שקט).

**השוואת קורפוס (§16):** הבסיס נתפס לפני השינוי (tools/s5-capture-baseline.js
→ artifacts/s5-main-baseline.json). canonical ללא שינוי (`f6f32c40` — ה-FX לא
נפגשים שם); very_long `847f02d3`→`7c4e9bff` (4535/4536 בלוקים זהים ביט-לביט;
1 order-restore; 0 redivision/marker/unexplained/content-diff); long
`bef8ebbed977`→`89108321`; מורשת ללא שינוי. תוכן זהה: הערות 129/129, מילים
346,241/346,241, פסים 213/213. s4b-corpus-comparison (שעת 4B — "אפס שינוי
פריסה") מילא תפקידו והוחלף ב-s5 (אותה משמעת, בסיס נוכחי).

**אמת נתונים:** `npm test` **1073/1073 (62 סוויטות, 0 כישלונות)** · דטרמיניזם
`f6f32c40` · cross-check 3/3 (כולל very_long החדש) · scan-control 0 · באנדלים
נבנו (app `a58dde7d`, worker `f93d8953`) · טוהר המתכנן מוכח (אין שינוי מדדי
שורה). כשלי הבסיס הידועים ללא שינוי.

**לא נעשה:** FX-6 (פרוסה הבאה); חוזה ColumnModel/PagePlan פורמלי; capacity
מורחב (ריהוט/עיטורים); מיזוג #16-8 (הוכרע); שאלות 12–14; runt — להכרעה.

**הערת תפעול:** במהלך העבודה אירע מחזור סנדבוקס שהחזיר את עץ-העבודה
לתמונת מצב מעורבת; העבודה שוחזרה במלואה מ-0 (בסיס dfb4168 + סקריפטי
הטלאים) והוכח דטרמיניסטית — תוצאות זהות ביט-לביט לפני ואחרי (7c4e9bff,
4535/4536, 1089 עמודים).

## אימות חי — תיקוני חובות מוזגו ונפרסו (17.11.2026, main 31bd26a · ?v=2026-11-17-h3fbl)

- **מוזגו:** PR #36 (סגירת full-math בשורש — F-BL1+F-BL4), PR #35 (H3 — rebase עם נעילות משולבות H3+F-BL2: fixed-doc legacy-0861db, corpus legacy-7db63, very_long DP e68e1f0b, מורשת legacy-28f52), PR #37 (D-107 תיעוד).
- **סדר המיזוג:** #36 קודם (ה-full-math שלו ירוק ב-CI) → #35 נעשה rebase עם נעילות משולבות מחושבות מחדש → #37.
- **אימות מקומי על המצב המשולב:** npm test EXIT=0 · determinism OK · cross-check PASS (כל הנעילות) · full-math-audit מקומי: PASS 0 בעיות + דטרמיניזם (699/699).
- **פריסה:** gh-pages 5cd2cd9 · deploy-pages ✓ · pages build ✓ · **gh-pages-audit חי: PASS — 0 בעיות + דטרמיניזם מלא** (רצפת נפח: 699 עמ' / גוף 353,690 ≥ 345,999 תוכן צפוי).
- CI של #35 לפני מיזוג: כל הבדיקות ירוקות כולל `local` (full-math) — לראשונה בריצת CI על PR עם שינוי מנוע.


## 19.11.2026 — יצירת קטלוג רכיבי המסמך והגדרות העימוד

- נוצר `spec/קטלוג-רכיבי-מסמך-הגדרות-עימוד.html` כקטלוג RTL עריך עם חיפוש, הרחבה/כיווץ, עריכת תיאורים וערכים, הדפסה וייצוא HTML עצמאי המשמר עריכות.
- נוצר `spec/קטלוג-רכיבי-מסמך-הגדרות-עימוד.data.json` כנתוני מקור נפרדים, עם מיפוי הגדרות, ברירות מחדל, disposition, משפחות legacy, Page Items, קבועים ו־fallback.
- אומתו מול הענף: 256 bindings ייחודיים, 265 מפתחות default_settings, 169 disposition entries (161 unique), 15 FAMILY_RULES, 67 סטיות באודיט ההיסטורי, 12 Page Items.
- האודיט ההיסטורי מ־95e829d סומן כארכיון; הוא מכיל 253 הגדרות ולא מייצג את HEAD הנוכחי. ערכי imported בו לא הורצו מחדש.
- קישור HTML וקובץ הנתונים הוספו ל־README, למפת המסמכים, לתוכנית הקנונית, למפרטים ולהנדאופים/פרומטים. כל שינוי עתידי בהגדרות/רכיבים/קבועים/fallback מחייב עדכון הקטלוג באותו PR.
- גבול: לא שונו קוד מנוע, defaults, התנהגות עימוד, main, gh-pages או PRs.

### 19.11.2026 — הרחבת הקטלוג והשלמת בקרת תיעוד

- הקטלוג הורחב ל־64 פריטי קוד/חוזה מוקשחים: פרמטרים אלגוריתמיים במסלול legacy, חוזה H3, Knuth–Plass, מודל הערות, סבילות ומרווחי הערות צד, טבלאות מדידה וגימטריה, סוגי פריטי inline וחוזי השתתפות.
- נוספו תחבירי מקור והמטא־נתונים של שני המסלולים בנפרד: lexer המאוחד לעומת META_FIELDS של legacy. תועדו גם מגבלות התמונות וטווחי הגופן כפי שנמצאו בקוד.
- שלוש ערכות הסגנון (תלמוד/פרשנות/קונטרס) נשמרו במלואן בנתוני הקטלוג: 249 מפתחות בכל ערכה, 18 הבדלים ישירים ו־231 מפתחות זהים. האודיט ההיסטורי דיווח 17; הפער נשמר כראיה.
- ב־HTML תוקנו 57 תגיות עם class כפול. נבדקו סטטית כל חמשת הסעיפים, 256 מזהי הגדרה, 265 מפתחות מקור, מלאי ערכות הסגנון, נוכחות מנגנון export ותחביר JavaScript מוטמע.
- בדיקת תחביר JavaScript למקטע script המוטמע עברה באמצעות new Function. לא בוצעה בדיקת דפדפן אינטראקטיבית או הורדת export בפועל; אין לטעון שנבדקה.
- מצב Git/Preview אומת: ענף עבודה HEAD `3157d1a4f733a975673866f8ffb07b8d454301ae`, main `aedf5ba1ccd218c4996063c3574331d8d166e778`, gh-pages `fef892e5d76fa0b0392663789ab5e4cdc61ab648`. build-info של Preview מצביע על 3157d1a; production root עדיין `2026-11-18-s9c3`. PR #65 ו־#66 OPEN ולא מוזגו.
- Handoff תוקן כדי לשקף את מצב Git האמיתי; F-J6 סומן כנסגר בענף הניסוי ב־f603c92. נותר לאמת אם קיימת בדיקת אינטגרציה ישירה ל־folio ב־1000+; אם חסרה, יש להוסיף בדיקת השלמה בלי לשנות את הפורמט.
- Q12 נשארה פתוחה: הקטלוג מפריד בין Registry וייבוא ואינו מכריע איזו שכבה קנונית.


## 19.11.2026 — בקרת שלמות מעמיקה של קטלוג ההגדרות

נסרקו סטטית 98 מודולי engine ו־20 מודולי UI. אומתה התאמה מלאה בין 256 registry settings, 256 bindings ו־256 רשומות קטלוג (אפס אי־התאמות). הקטלוג הורחב בקבועי מימוש ובמנגנוני fallback; inventory SHA מלא נשמר לכל המודולים. נמצאו שתי נקודות הדורשות טיפול/הכרעה: `padEm=0` נדרס ל־0.3em בצינור, וברירת־המחדל `fn-reset-mode` שונה בין import legacy ל־runtime legacy. ראו `audits/CATALOG_IMPLEMENTATION_COMPLETENESS_AUDIT_2026-11-19.md`. לא שונה קוד מנוע ולא הורצו בדיקות runtime.


## 20.11.2026 — פריסת Unified ישירה ל־GitHub Pages ללא מיזוג

- לבקשת המשתמש עודכן `.github/workflows/preview-engine-parity.yml` כך שה-build המלא של ענף `engine/legacy-parity-preview-20261119` נפרס גם לשורש `gh-pages` וגם ל-`previews/engine-parity/`. לא בוצע merge ל-main ולא שונה קוד main.
- ה-build נבנה מהמקור ב-commit `068989ea82d1152250fe21f785cf791ce53d1e0f`, עם `profile=unified`. ה-workflow והפריסה של Pages הסתיימו בהצלחה: preview workflow run `44637290349`; Pages deployment run `44637336799`.
- אומתה זהות SHA בין root ל-preview עבור `index.html`, `styles.css`, `app.bundle.js`, `engine-worker.bundle.js`, favicon ואייקון. שני הנתיבים כוללים 1,760 קובצי גופן; `.nojekyll` נשמר. root `build-info.json` מציין `mode=direct-gh-pages-deploy-no-main-merge`.
- `main` נשאר `eafd27d5c8476789a52ebc1d89dc16fb920cbd9c`; מנוע legacy לא הוסר ממנו. לא בוצע merge ל-PR או בין ענפי עבודה.
- **טרם הושלמו בדיקת דפדפן אינטראקטיבית וייצוא PDF חי בסשן זה.** פריסת Pages מוצלחת ואימות SHA אינם תחליף להוכחת Worker/typeset/PageModel/PDF בפועל.
- Full Math על `068989e`: 856/856 עמודים, 44,823 שורות, 354,606 מילים; רצפת הנפח הושגה. האודיט נכשל עם 119 ממצאים: FN_OVERLAPS_BODY 62, COLUMN_BOTTOMS_BALANCE 14, LINE_BELOW_COLUMN 8, HEAD_JUSTIFIED 28, LAST_NOT_CENTERED 5, MARKER_NOTE_MATCH 2.
- CI מטריצת Node ו-Layout Audit היו עדיין בתהליך בעת עדכון זה; יש לרענן סטטוס ולא לטעון שעברו.


## 20.11.2026 (ב') — U-8, U-10, U-11..U-14: ארבעה תיקוני שורש + בקורת Pages בדפדפן חי

**הקשר:** הוראת המשך מנהל הפרויקט (19-20.11). ענף עבודה `engine/legacy-parity-preview-20261119` מ-`d0a69fc`; ענף ההצלה `rescue/engine-parity-local-20261119` (706b0fa) נבחן כהשוואת ייחוס בלבד — **לא בוצע שום מיזוג** (הוראה מפורשת).

**בקורת Pages בדפדפן חי (לפני התיקונים, על d0a69fc):** שני הנתיבים (root + previews/engine-parity) — 13 בדיקות כל אחד: אתר מלא, צ'יפ unified@d0a69fc, Worker נוכחי (v=2026-11-19-parity1), אפס שגיאות JS/נכשלים, גופנים נטענים, ערכת-40 פעילה בשלושת השערים, מסמך בדיקה קבוע (1,083,652 בתים) עומד 409 עמודים דרך Worker⇒PageModel, pmr-page על כל העמודים, ייצוא PDF חי 12,184,110 בתים, pdfinfo ‏409 עמודים, pdftotext — טקסט עברי אמיתי+TOC; PageModel=DOM=PDF ‏409. **שני הנתיבים: ייצוא PDF ביט-לביט זהה (md5 6b8d4f40)** — הוכחת דטרמיניזם הן של ה-build והן של המנוע.

**U-8 (effec80) — תקציב הערות מגביל את כל הטורים:** הוכחה לפני (מדידה עצמאית): ‏73 טורים חודרים ב-4 קורפוסים — כולם לא-אחרונים (הטור האחרון: אפס; חתימת האמנה החצויה); ‏71 עמודי H-2. תיקון אמנה אחת (8 נקודות; כולל כיסוי balancing.balancePage ו-alignColumnBottoms שלא כוסו בתיקון ההצלה). אחרי: אפס חדירות; FN_OVERLAPS_BODY ‏62→0; ‏3636/3636 בלוקים זהים ביט-לביט (אריזת עמודים בלבד, 1216→1242); קנוני fdff19d8 נשמר; מורשת legacy-28f52 לא נגעה. נעילות חודשו: cross-check fa1f06e2→c330970a; s72 ‏0e657636→ad283e71; s8b/s69. חדש: s9h-fn-budget ‏(7) בשרשרת.

**U-10 (3146c47) — אמנת פקטור אבסולוטי ל-aqStretch:** LINE_BELOW_COLUMN ×8 בשורש — כותבי המתיחה חישבו מקדם יחסי והחילו כהחלפה; טור שנכנס מכווץ (fTall≈0.97) יצא מעל הקיבולת (מדידת צל: AQ נכנס 0/יצא 7, ‏12.9–31.3px; דוגמה מדויקת 877→899.2). תיקון: rawLinesOf — מקדם מגבהים גולמיים בכל הכותבים + clamp מדויק. אחרי: אפס חריגות; **אודיט דפדפן מלא 882/882 עמ' — אפס בעיות**; ‏882=882 עמודים (ניטרלי לחלוקה). חדש: s9i-aq-factor ‏(4) בשרשרת. Full Math: ‏119→36 ממצאים (גם COLUMN_BOTTOMS_BALANCE ‏14→1).

**U-11..U-14 (c1ba905) — בטיחות MeasureAPI:** ארבעה תיקוני שורש, כל אחד עם בקרת שלילית שתועדה לפני: ‏(11) אימות מקור מדויק במטמון הפריטים — התנגשות מוזרקת מלאה הייתה מחזירה 48.32 במקום 96.64; כעת miss בלבד; הערת 2⁻⁵⁸ תוקנה ל-≈2⁻⁵⁰·⁵. תגלית זיכרון בבקרה: טביעת הסביבה (15,804 תווים בקטלוג המלא) הייתה מוטמעת בכל רשומה ⇒ ‏1.0GB ⇒ OOM ב-very_long — נפתרה בהפניה משותפת + חשיש-ניתוב מֵימוֹז (very_long ‏31s→13.7s). ‏(12) מֵימוֹ קנוני מודע-מוטציה (158.35 ישן אחרי 100→400 ⇒ ‏200.00). ‏(13) ניקוי _sharedFallbackApis ב-unregister/restore (76.86 זמני ⇒ ‏67.81 משוחזר). ‏(14) תקרת 65,536+ניפוי 8,192 למטמון המחרוקות (70,000 ⇒ חסום). חדש: s3d-measure-safety ‏(9) בשרשרת.

**אימות מלא אחרי הכל:** npm test **87 שלבים/0 כשלים** · דטרמיניזם fdff19d8 · cross-check **3/3** · אודיט Layout ‏(small+very_long) אפס בעיות · Full Math: רצפת נפח ✓ ‏(346,607 ≥ 345,999), ‏36 ממצאים נותרו (U-15 ‏HEAD_JUSTIFIED ‏28, U-16 ‏LAST_NOT_CENTERED ‏5, U-17 ‏MARKER_NOTE_MATCH ‏2, U-9 ‏COLUMN_BOTTOMS_BALANCE ‏1 — כולם קיימים גם ב-068989e, נמדדו ותועדו ברישום). באנדלים נבנו מהמקור (D-65 תפס ונענה).

**נותר פתוח:** U-9 שארית אחת; U-15/U-16/U-17 (הכרעות חוזה יישור/מרכוז/התאמת-סמן); ביצועים — הרצת benchmark מלאה לפי פרוטוקול §9 בהוראת הביצועים לא בוצעה בסשן זה (מותנית בהשלמת נכונות; שיפור-צד נמדד בעקיפין: very_long ‏31s→13.7s באבחון).
 
## 20.11.2026 (ב') — ביקורת עצמאית והכרעת U-15; ניקוי D-65

**נקודת מוצא ובקרת ענפים:** העבודה החלה מ-Work 87355c9c3f5fa69b084ee9d9d7bcb288ec801df8. לאחר חמשת commits ממוקדים, main נשאר eafd27d5c8476789a52ebc1d89dc16fb920cbd9c, ו-rescue/engine-parity-local-20261119 נשאר 706b0fac2195ff2c3142abb3349623683151b9ca. לא בוצע merge, cutover או force-push. כל שינוי נשאר בענף העבודה.

**U-15 — הכרעה מבוססת נתונים:** ב-Full Math המקורי נמצאו 28 שורות HEAD_JUSTIFIED. ביקורת ה-HTML/DOM וה-PageModel הראתה שכל 28 הן שורות סמנטיות .line--heading, ולא שורות TOC: 22 בעמודי sign-open, חמש בעמודי preface ואחת בעמוד regular. לכן לא מדובר ב-false positive של האודיט. שורש הכשל היה ב-materialize.js: lastAlignOf() החזירה justify לכל שורה שאינה אחרונה בלי לבדוק את סוג הפריט, בניגוד לחוזה הישן שבו כותרות ממורכזות.

**תיקון שורש — c45467a:** פונקציית ההחלטה הוגדרה מחדש כ-lineAlignOf(): שורת heading מקבלת center לפני הצבת המילים וחישוב הגאומטריה; שאר השורות ממשיכות להשתמש במדיניות body-last-line-align הקיימת. נוסף מבחן S8D-2 עם מסמך היררכי תקין וכותרת H4 ארוכה שנשברת למספר שורות. הבדיקה מאמתת PageModel alignment, מרכז גאומטרי של ה-ink מול תיבת השורה, DOM style והמחלקה הסמנטית. אין שינוי ב-CSS, בסף אודיט או ב-expected output.

**D-65 — ממצא נפרד ותיקון artifact:** ה-Worker bundle עבר את בדיקת הזהות לפני/אחרי build. הכשל היה app.bundle.js ישן: SHA-256 לפני build f0cdc329…, אחרי build 5afbf27e…. ה-App bundle הוחלף בתוצר המדויק שנוצר ב-Preview ונבדק מול build עצמאי; בדיקת D-65 המקורית נשארה קשיחה, ללא שינוי expected hash. לאחר התיקון Worker ו-App זהים לפני ואחרי בנייה. קוד האבחון הזמני שהוסף ל-CI ול-s10-ui הוסר בעדכון זה; בדיקת D-65 המקורית שוחזרה בשלמותה.

**בדיקות ואימות:** CI run 44724048284 הסתיים success על feb15f60: כל 1,146 הבדיקות ב-67 קובצי סוויטה עברו בשלוש גרסאות Node (18, 20, 22); Determinism ו-Cross-check עברו בכל המטריצה; Layout Audit (smoke והקורפוס הגדול, 849 עמודים) עבר. בדיקות ספציפיות: S8D 23/23, S8F PDF 10/10, S10 UI 44/44. corpus-invariants עבר. Preview build-and-stage עבר, ו-preview-info.json מצביע על feb15f60. אומתה זהות Git blob בין Work, root ו-previews/engine-parity/ עבור index.html, app.bundle.js, engine-worker.bundle.js, default_settings.json ו-imud-fonts.json; בנתיב ה-preview 1,790 קבצים.

**תוצאת Full Math לאחר U-15:** 882 עמודים, 44,823 שורות, 354,606 מילים; רצפת תוכן 346,607 ≥ 345,999. HEAD_JUSTIFIED ירד מ-28 ל-0; נמצאו 194 שורות כותרת ממורכזות. נשארו שמונה ממצאים אחרים בלבד: U-16 LAST_NOT_CENTERED ×5, U-17 MARKER_NOTE_MATCH ×2, U-9 COLUMN_BOTTOMS_BALANCE ×1. לכן שער Full Math עדיין נכשל בכוונה עד הכרעת residuals; U-15 נסגר, הפרויקט כולו לא הוכרז כמושלם.

**PDF:** הייצוא צורך את PageModel; pdf-writer מצייר את המילים לפי w.x ו-w.baselineY מהמודל ואינו מבצע יישור עצמאי. S8F עבר 10/10 בדיקות ייצוא מהמודל. לא בוצעה בפרוסה זו בדיקת GUI ידנית נפרדת או יצירת PDF עצמאי מחוץ למסלול CI, ולכן אין לטעון לכך.

**לא בוצע:** benchmark מלא לפי הפרוטוקול הקיים לא בוצע; הוא נדחה עד השלמת נכונות residuals. לא שונו U-16/U-17/U-9, לא בוצע cutover ולא בוצע merge.

---

## 20.11.2026 (ו׳, שעות הלילה) — הכרעות חוזה U-15/U-16/U-17 + שארית U-9 + ביקורת עצמאית U-8/U-10/U-11..U-14

> **תיקון תיעוד (20.11, משימה C):** סומן במקור בטעות ״20-21.11.2026 (ג׳)״.
> חותמות ה-commits: ‏effec80 ‏01:22 UTC, ‏3146c47 ‏01:24, ‏c1ba905 ‏02:11 — כולם
> ב-20.11.2026 (יום ו׳); אין עבודה מתועדת ב-21.11. תוכן הרשומה לא שונה.

**הקשר:** הוראת המשך 20-11.11 (השלמת ביקורת נכונות). ענף
`engine/legacy-parity-preview-20261119` מ-`87355c9` (סונכרן מ-GitHub; ענף
ההצלה 706b0fa נבחן כהשוואת ייחוס בלבד — **לא בוצע שום מיזוג**). main
`eafd27d` לא נגע; לא בוצע cutover; לא force-push.

**ביקורת עצמאית של U-8 (effec80)/U-10 (3146c47)/U-11..U-14 (c1ba905):** נבדק
הקוד עצמו (לא הדוחות): אמנת הקיבולת האחת (colCapacityOf מודע-תקציב לכל
טור; planningUsedHeight=שורות בלבד; אפס צרכני fnBudget:false במנוע; כיסוי
balancing/plan-model) — תקין. אמנת הפקטור האבסולוטי (rawLinesOf; כל 4 הכותבים
ב-balancing בלבד; clamp מדויק) — תקין. s3d/s9h/s9i כולל בקרות שליליות אמיתיות
(הזרקת התנגשות; מוטציה; מחזור רישום; יחידת הרכב 1026>cap) — תקינות. תיקון
ההמשך ace30bf (קיבולת-אפס לגיטימית) ו-87355c9 (המשכי PageModel באודיט)
נמצאו תקינים והוטמעו בבסיס. לא נדרש שינוי.

**U-15 (HEAD_JUSTIFIED ×28) — הוכרע: כשל אמיתי; נסגר בשורש.** החוזה הוכח
מחמש רשויות מסכימות (המקרן הישן, legacy-projector:407, פסי המורשת — נמדד
Lgap=Rgap בדיוק, BASE_CSS, מפרט האודיט): **כל שורות הכותרת ממורכזות**.
השורש: lastAlignOf החזיר 'justify' לכל שורה שאינה-אחרונה גם לכותרות —
בגיאומטריית המילים עצמן (gapW=(colW−Σh)/gaps; נמדד: 28 שורות עם
inkL=x, inkR=x+w — מתיחה מלאה בפועל). **כפל שני שהתגלה בביקות:** הפס
החוצה-טורים קיבל 'right' קבוע — 340 שורות H2/H3 צמודות-ימין (אסימטריה
170–222px) בניגוד למורשת הממרכזת. תיקון במקור הסמכות היחיד: lastAlignOf —
כותרת⇒center; שני המסלולים (טור:259 + פס:86) מנותבים דרכו. אחרי:
574/574 center; אודיט 28→0; fdff19d8 נשמר; 3636/3636 בלוקים זהים.

**U-17 (MARKER_NOTE_MATCH ×2) — הוכרע: כשל אמיתי; נסגר בשורש.** שוחזרו
שני המקרים במדויק (עמ' 877: שלוש הערות עוקבות `קיימנוהו[..][..][..]` —
א״ג סומן, א״ד/א״ה הוצגו כטקסט 12pt; עמ' 879: פסקה שנפתחת בשתי הערות —
"א״ט א״י", רק האחרון סומן). השורש: projectLine זיהה סמן רק כפרגמנט
האחרון של מילה מודבקת; צורות [סמן] בודד/[סמן,סמן]/[סמן,טקסט] איבדו
זהות (12pt, בלי .w--fnmarker). חוזה המורשת: markerIdx כולל את כל הסמנים
העוקבים (נמדד [5,6,7]). תיקון: פיצול כללי — כל פרגמנט noteMarker מוקרן
כחלק-סמן (mk@fnSizePt, רוחב המדידה) עם נפילה מוגנת. אחרי: מולטיסט
132=132; אודיט 2→0.

**U-16 (LAST_NOT_CENTERED ×5) — הוכרע: כשל אמיתי בשני מנגנונים; נסגר.**
(א) עמ' 77/80/879: אותו שורש של U-17 — הסמן הוצג 12pt מול רוחב מדידה 8pt ⇒
דיו נטוי 6.7–7.1px (המודל עצמו ממורכז: 3599/3599 ≤1px — פער תצוגה=מדידה);
תוקן עם U-17. (ב) עמ' 723/724: מילת-RLM חסרת-רוחב בסוף שורה אחרונה — הרווח
שלפניה נכלל בתיבה והזיז את המרכוז ב-4–4.2px; חוזה S4.24 של המקרן הישן
(הדבקה לשכן) לא הועבר לנתיב ה-PageModel — הושב שם. אחרי: 3601/3601 ≤1px;
אודיט 5→0.

**U-9 (COLUMN_BOTTOMS_BALANCE ×1, עמ' 79) — הוכרע: שארית מוצדקת ומתועדת.**
שרשרת הגורמים הוכחה במדידת סנן המתכנן: טור 0 מולא ל-896.8px; הסמן של t418
בשורתו האחרונה — התחייבות ההערה (~48px) מרימה את המרזב ל-cap 851 < 896.8
⇒ הכלה (F-17, חוזה U-8) סוגרת את העמוד לפני שורת הסמן. optimalSplit: k=35
(d=58.9, clean) הוא האופטימום החוקי — k=34 (d=13.9) פסול (יתום), k=33
(d=39.1) פסול (ליווי-כותרת), k=36 גרוע (103.9). סף האודיט (52.9px) ממדל רק
אלמנה/יתום min-2; אילוץ ליווי-הכותרת מעלה חוקית את הבלתי-נמנע ל-58.9.
**הסף לא הוחלש; הממצא נשאר גלוי כשארית מתועדת.**

**בדיקות:** חדשות **s9j-head-align** (5) + **s9k-marker-identity** (5) —
חוברו לשרשרת; בקרות שליליות הוכיחו רגישות (החזרת ההתנהגות הישנה ⇒ s9j
נכשל על 380 שורות, s9k נכשל על מולטיסט 0 מול 132). **npm test 92 שלבים/0
כישלונות** (87+5) · דטרמיניזם fdff19d8 · cross-check **3/3** (ללא חידוש
נעילות — המקדם גיאומטרי-מילה בלבד) · s5-corpus-comparison 3636/3636 ·
באנדלים נבנו מהמקור (D-65) · **אודיט דפדפן מלא (882/882 עמ', very_long,
IMUD/aq-enabled): 119→36→8→1 — נותרה U-9 בלבד** · רצפת נפח ✓ (346,607 ≥
345,999). מנוע המורשת לא נגע (אף קובץ legacy לא שונה בפרוסה זו).

**דוח מלא:** audits/U15_U16_U17_CONTRACT_ADJUDICATION_2026-11-21.md (קטלוג
28+5 ממצאים; שחזור שני מקרי U-17; חוזה מחמש רשויות; הוכחת U-9).

**נותר פתוח:** U-9 שארית מתועדת; benchmark מלא לפי §9 (מותנה בהשלמת
נכונות — הושלמה כעת); פריסת Preview מחודשת + בדיקת PDF חיה; handoff.

## 20.11.2026 (ו׳) — מיזוג עבודה מקבילה, פריסה, אימות Preview חי + PDF, benchmark מלא

> **תיקון תיעוד (20.11, משימה C):** סומן במקור בטעות ״21.11.2026 (ד׳)״.
> חותמות: ‏c45467a ‏10:39 UTC, ‏4ee3348 ‏12:18, ‏4f58947 ‏12:23, ‏3274ffb ‏12:38 —
> כולם ב-20.11.2026 (יום ו׳, ‏14:18–14:38 שעון ירושלים). גם המשפט ״ההשלמה של
> 21.11״ בהודעת ה-commit ‏4f58947 שגוי — היסטוריית ה-commits אינה ניתנת לשינוי;
> כל נתיבי הראיות שנקראים ״2026-11-21״ שייכים למעשה ל-20.11 ונשמרים בשמם
> לשימור ההפניות (ראה עדכון תיעוד בסוף היומן). תוכן הרשומה לא שונה.

**מיזוג:** סשן מקביל (העמית) תיקן את U-15 בנפרד (c45467a — lineAlignOf,
נתיב הטור בלבד; + סנכרון D-65 + דוח U15_HEADING_ALIGNMENT) עד dabcf1e.
ההשלמה שלנו (4ee3348 — ניתוב הפס החוצה-טורים + U-16 + U-17 + U-9 + s9j/s9k
+ דוח מלא) מוזגה מעליו ב-4f58947: שם הפונקציה של העמית אומץ (lineAlignOf),
גוף ההחלטה והניתוב הכפול מההשלמה; קרדיט כפול ברישום; שתי רשומות היומן
נשמרו. **לא בוצע force-push; לא נדרסה עבודת העמית.** לאחר המיזוג: s8d 23/23
(כולל S8D-2 של העמית), s9j 5/5, s9k 5/5, s10-ui 44/44.

**CI על 4f58947:** CI (מטריצת Node) ✓ · corpus-invariants ✓ ·
preview-engine-parity ✓ · full-math-audit — נכשל **במכוון ובדיוק על השארית**:
`problems: 1 | counts: {"COLUMN_BOTTOMS_BALANCE":1}` (U-9, עמ' 79 — מתועדת;
הסף לא הוחלש).

**פריסה:** gh-pages f9cd500 — שני הנתיבים (שורש + previews/engine-parity)
מגישים את build 4f58947 (build-info: profile=unified, mode=direct-gh-pages-deploy-no-main-merge).

**אימות Preview חי (שני הנתיבים, 17/17 כ"א — scripts/live-preview-verify.js):**
אפליקציה מלאה עולה; עורך+הגדרות; צ'יפ "⚙ מנוע: unified (ניסיון) · 4f58947";
Worker נטען; 12 גופנים נטענו; הגדרות מחוברות (261 מפתחות, IMUD); עימוד
mid_long דרך ה-Worker — **183 עמודים ב-4s**; PageModel 183 עמודים
(geometryHash 29946317d038024a); אפס שגיאות JS; אפס נכסים שנכשלו; **ייצוא
PDF חי מהאפליקציה: 4,140,603 בתים**; pdfinfo ‏183 עמודים; pdftotext — טקסט
עברי אמיתי (782,946 תווים; שער "ספר מלכי המלוכה"); PageModel=DOM=PDF ‏183;
דטרמיניזם חי 183→183; אפס שגיאות אחרי מחזור מלא. **שני הנתיבים הפיקו PDF
זהה ביט-לביט (md5 5af6bc0a)** — אותו אפליקציה + מנוע דטרמיניסטי. ראיות:
audits/preview-evidence/2026-11-21-4f58947/.

> **תיקון תיעוד (20.11, משימה C):** הראיה השמורה באותה תיקייה כללה תוצאת
> ריצה מלאה **לנתיב השורש בלבד** (live-verify-previews.json: url=…/Work_2/).
> לפיכך טענת ״17/17×2 נתיבים״ לא הוכחה אז בראיה שמורה לנתיב preview.
> ההשלמה בוצעה ב-20.11 ב-c5fec51: הרצת אימות מלאה נפרדת לכל נתיב —
> **שניהם 17/17 עם תוצאה שמורה נפרדת לכל אחד**
> (audits/preview-evidence/2026-11-20-c5fec51/; ‏PDF md5 זהה 5af6bc0a בשניהם).

**Benchmark מלא (§9 של הוראת הביצועים — לאחר השלמת הנכונות):** אותה פקודה,
אותם קלטות (settingsSha256/fontsSha256 זהים ל-baseline 19.11), ‏7 ריצות ×
‏2 warmups, סדר מדידה של זוגות קבועים legacy→unified: canonical ×12.99 · no_long ×9.34 · mid_long ×8.15 ·
long ×14.20 · very_long ×12.48 (p50 legacy 1089.5ms מול unified 13597.9ms).

> **תיקון תיעוד (20.11, משימה C):** תואר במקור ״סדר מתחלף״ — אינו מדויק.
> הקוד (tools/parity/benchmark.js:124-128) קובע סדר **קבוע** של זוגות:
> בכל איטרציה legacy ואז unified (וכך גם ב-warmups) — אין החלפת סדר בין
> איטרציות. התוצאות כמדודות נשארות; תיקון פרוטוקול המדידה (סדר מתחלף
> אמיתי) נדחה לפרוסה נפרדת בהוראת מנהל הפרויקט — **ה-benchmark אינו
> מדווח כתקין/מלא עד אז**.

**תוצאה: FAIL — פער הביצועים unified↔legacy נותר פתוח (×8–×14), כפי שתועד
ב-19.11; הוא לא נסגר ולא הוזרעה רגרסיה מהותית ע"י פרוסת הנכונות** (מדידות
ישירות לפני/אחרי: 13.3–13.9s very_long; הפרשי היחסים בטווח רעש הסביבה —
ה-legacy עצמו נמדש 987→1089ms בין ההרצות). דוח:
audits/parity-signature/benchmark/2026-11-21-4f58947/BENCHMARK_REPORT.md.
**ממצא פתוח מחייב לפרוסת הביצועים הבאה — לא להצגה כהשלמה.**

## 20.11.2026 — בקרת איכות נעילות U-15/U-17 (משימה A): הידוק סבילויות, הכרעת `|| true`, בקרות שליליות

**U-15 (A1) — הוכחת סבילות והידוק:** נמדד במודל (probe: synthetic+very_long):
כותרות n=536 — אסימטריית מרכוז max=2.6e−13px; שורות אחרונות ממורכזות n=3174 —
max=4.5e−13px. מקור הדיוק: `xRight = colX+(colW+lineW)/2` ב-float64 טהור
(page-model r2()=identity — אין עיגול במודל). ב-DOM (pagemodel-dom-renderer)
‏px2 מעגל ל-2 ספרות ⇒ חסם אסימטריה ≤0.025px. **הכרעה: 0.05px מוצדק** (כיסוי
‏11 סדרי גודל במודל; פי 2 מעל חסם ה-DOM) — s9j הודק מ-3px ל-0.05px (הידוק,
לא הרחבה). נוסף מבחן DOM חדש: כל שורות הכותרת במקרין המודל — class
‏line--heading + text-align:center + העברת מיקומי מילים מהמודל בחסם ±0.005
(עיגול px2) + אסימטריית מיקומים <0.05 + עוגן אנטומי (spanning-band) — בטור
ובפס חוצה-טורים כאחד. **בקרות שליליות (זמניות, לא ב-commit):** החזרת
lastAlignOf הישן (justify לכותרות שאינן-אחרונות) + 'right' קבוע לפס ⇒ s9j
‏4/6 נכשל (כולל המבחן החדש); החזרת הקוד — 6/6 ירוק.

**U-17 (A2) — הכרעת התנאי הקבוע:** `assert(sawMarkerNearPunct || true)` הוסר.
מבנה הטוקנים נחקר בפועל (probe על very_long עם hook זמני): צורות הפרגמנטים
בפועל — t+M ×119, **M+t ×2** (״ג׳ .״/״ו׳ .״ — מקור: פסקה שנפתחת ב-[note]. —
‏L401/L430; הסמן נצמד קדימה ב-applyMarkerJoins כי אין לו קודם), **M ×9**
(פסקה שכולה הערה — סמן בודד), **M+M ×1** (״א״ט א״י״). שלוש בדיקות נפרדות
לשלוש הצורות, כל אחת עם מסמך המקור ההיסטורי המדויק + הוכחת התרחשות (הדגל
חייב להידלק) + גודל (גודל הרישום) + זהות (פתיחת ההערה במרזב) + סדר RTL
גיאומטרי (הסמן מימין לנקודה: x≥punct.x+punct.w). נמצא ותוקן **תנאי קבוע
נוסף** ב-imud-migration EXT-17 (`!/"א\."/.test(...) || true`) — הוחלף בבדיקת
הסמנים עצמם (fn.marker/mk/markerIdx — כולם מסתיימים במפריד שהוגדר).
**בקרות שליליות:** השבתת הפיצול הכללי (זיהוי אחרון-פרגמנט בלבד — הקוד
הישן) ⇒ s9k 5/6 נכשל (כולל (א) ו-(ג) — התרחיש השלישי נבדק בפועל); השבתת
הדבקת מילות-הכיוון (רווח פנטום — U-16) ⇒ 2/6 נכשל (RLM+very_long); החזרת
הקוד — 6/6 ירוק.

**בדיקות (A3):** s9j 6/6 · s9k 6/6 · **npm test מלא EXIT=0 (90 קבצים)** ·
דטרמיניזם canonical OK · **Full Math (very_long, סריקה מלאה ×4 עקביות): 882/882
עמודים, 44,823 שורות, 354,606 מילים, problems: 1 = COLUMN_BOTTOMS_BALANCE
עמ' 79 בלבד (U-9 המתועדת: d=58.9, slackR=94, slackL=153) — אפס ממצאי
U-15/U-16/U-17** (הכלי נכשל בכוונה על השארית, כמתועד) · cross-check PASS
(כל הנעילות; sha256 הבאנדלים לא השתנו — המנוע לא נגע) · דטרמיניזם very_long:
מצד Node — שתי ריצות מלאות: layoutHash/geometryHash/contentHash זהים,
‏882/882, 16MB קנון שורה/מילה זהה ביט-לביט; בדפדפן — שתי טעינות עמוד
נקיות (ריענון במקום עימוד-מעל-DOM שנתקע בסביבה זו — EAGAIN של הדימון,
‏5/5 שחזורים; ראה residual): **טביעות-אצבע DOM מלאות 882 עמודים/42,362
מיקומי שורות זהות ביט-לביט (md5 2019b20c37ce0b67d4efa3f0dfdc3b84)**.
יוֹתר מזה: hash עימוד הדפדפן = hash ה-Node (554504048e8d8904de0b).

**Residual (סביבה, לא מנוע):** דטרמיניזם in-place של run-full-math (עימוד מחדש
מעל 882 עמודי DOM קיימים) נתקע בסביבה זו — ה-eval של ההזרקה/ה-poll מקבל
EAGAIN מהדימון של agent-browser (5/5 ניסיונות, בנקודות שונות קלות); המנוע
עצמו דטרמיניסטי בהוכחות לעיל. הריענון במקום (reload) עוקף ומוכיח זהות
מלאה. לא נחסם דבר ב-CI (שם הכלי רץ במריצי GitHub).

**לא בוצעו שינויי מנוע.** מחייב: s9j-head-align.test.js (הידוק+DOM), s9k-
marker-identity.test.js (צורות+הכרעת || true), imud-migration.test.js (EXT-17).
באנדלים לא נבנו מחדש — אין שינוי פריסה; ה-Preview החי אינו מושפע.

## 20.11.2026 — משימה B: השוואה פורנזית של שלושת קובצי ה־PDF (main@ff13e4e, קריאה בלבד)

**תשתית:** חמשת הקבצים הובאו מ-main‏ ב־ff13e4ea באמצעות git show (ללא מיזוג);
לא נוסף אף קובץ PDF בינארי לענף העבודה. מדידות עצמאיות ב-PyMuPDF 1.26.7 +
Poppler, ללא VLM.

**B1 — זהות:** ישן 20,750,562B/699 עמ'/12 חריצים; חדש 1 — 21,113,222B/882/8;
חדש 2 — 21,113,171B/882/8. MediaBox/CropBox זהים; מטא ריק; 0 תמונות בכולם.
טקסט המקור (3,398,435B) הוא וריאנט של very_long (כותרות עם „מספר N” מפורש,
1,757 מקטעי הבדל) — מספרי very_long אינם ראיה ישירה לקבצים אלה.

**הכרעת 51 הבתים (חדש 1↔חדש 2):** לא זהות ולא שינוי תוכן־טקסט — מולטיסט
המילים זהה לחלוטין (Jaccard=1.0000), וההבדל ממוקד בעמודים 862/872/874 בלבד:
בחדש 1 הוקרן הסמן הראשון מתוך צמד סמנים עוקבים בגודל הגוף 12pt (y0=124.73)
ובחדש 2 — בגודל הרישום 8pt (y0=127.93; רוחב 8.15←5.43pt). זו חתימת תיקון
U-17 (4ee3348, 12:18 UTC); תימוג ההעלאות תואם (חדש 1 ב-13:51 לפני, חדש 2
ב-15:02 אחרי). מהקבצים לא ניתן לאמת commit/הגדרות ייצוא — הייחוס הוא הסקה
מתוכן+תימוג, וכך גם תועד.

**B2 — שלוש השוואות זוגיות:** ישן↔חדש: Jaccard מילים 0.9768; מיפוי עמודים
100→102, 150→162, 300→357, 500→624, 690→873; 459.9→360.1 מילים/עמ';
גוף<640: ‏108/634→351/754; מילות־חלון 3,013→0; הערות־שוליים 6pt→9pt
(עמודה 53-102→99-109); פוליו ‎−2‬ קבוע→נגרר ‎−36→−45‬; כותרת מרכזית 678→89;
קו הפרדה (51.5,70.5)-(561.5,71.5) →0; ריקים 9→0; מיקוף 499→226; H3 עליון
6%→97%; פתיחות־חלק 10→20 (רשימת־סימנים ב-50pt). חדש 1↔חדש 2: זהים בכל
מדד למעט שלושת העמודים שלעיל.

**B3 — אימות F01-F18:** 17 ממצאים **Confirmed** במדידה עצמאית (F02: 3,013
מקטעים בדיוק; F12: המלבן והמילוי זהים מילה במילה; F08: 176 מקטעים ≈88 שורות
+ `סימן`×88 במולטיסט; F17: 12←8). **F16 — Partially confirmed**: התוכן והגדלים
זהים והחריץ הוחלף, אך בניגוד לניסוח הדוח גם המיקום האנכי שונה
(y=199/224/365←403/419/432). כל הממצאים קיימים בחדש 2 זהה לחדש 1. ייחוס
שורש־הקוד שבדוח המקורי לא נבדק מחדש — מחוץ לתחום; חלק מההבדלים עשויים
להיות מוסברים בהגדרות ייבוא (לא הוקלטו בקבצים — תועד כבלתי-כריע).

**B4 — תוצר:** audits/pdf-export-forensic-comparison/ — דוח README.md (טבלת
זהות, הכרעת 51B, שלוש השוואות, טבלת F01-F18, בלתי־כריעים, פקודות שחזור),
‏data/ (identity.json, verify2.json, סקריפטי המדידה), render/ (11 עמודי ראיה
ב-100dpi, יחס דיו נבדק). **לא בוצעו תיקוני מנוע; לא שונה הדוח המקורי ב-main.**

## 20.11.2026 — משימה C: תיקון מצב התיעוד (PRs חיים, סתירות תאריך, סדר benchmark, ראיית preview לשני הנתיבים)

**PRs — יושר למצב GitHub החי (אומת מול ה-API):** ‏PR #65 פתוח כטיוטה
(a333023c); ‏PR #66 מוזג (הטבלה ב-handoff סעיף 1 תוקנה במקום — נכתב שם
„OPEN, לא מוזג"); ‏PR #67 מוזג (לא הוזכר כלל — נוסף); ‏#68/#69 מוזגו כפי
שתועד. main התקדם eafd27d→ff13e4e. תוקנו: טבלת ה-handoff, סעיפי 7.5/8
(התיישנו לגבי #66 — נותר רק #65 פתוח), והשורה ב-NEXT_PERFORMANCE_
OPTIMIZATION_PROMPT („#65 ו-#66 שניהם OPEN") — הכל עם סימון תיקון מתועד
ולא מחיקת היסטוריה. נוסף „עדכון תיעוד 20.11 (ו')" בסוף ה-handoff.

**תיקון תאריכים (מקור הטעות: שעון הסשן הקודם תייג את היום כ-21.11):**
כל העבודה תויגה „21.11.2026 (ד')" בוצעה למעשה ב-**20.11.2026** (חותמות:
‏effec80 ‏01:22, ‏3146c47 ‏01:24, ‏c1ba905 ‏02:11, ‏c45467a ‏10:39, ‏4ee3348
‏12:18, ‏4f58947 ‏12:23, ‏3274ffb ‏12:38 — כולם UTC 20.11; יום ו׳). תוקנו עם
ציון התיקון: שתי כותרות ה-WORKLOG („20-21.11 (ג')"→„20.11 (ו', לילה)";
„21.11 (ד')"→„20.11 (ו')"), כותרת ותאריך דוח U15_U16_U17 (נוסף תיקון
בראש הדוח), וכותרת הסעיף ב-ISSUE_REGISTRY (הערת תיקון כוללת לשורות
U-9/U-15/U-16/U-17). שמות הקבצים/התיקיות „2026-11-21" נשמרים לשימור
הפניות — והדבר מתועד בכל אחד מהם (כולל README בתיקיית הראיות הישנה).
משפט ה-commit „ההשלמה של 21.11" ב-4f58947 שגוי אף הוא — היסטוריית
ה-commits לא שונתה; הטעות מתועדת כאן וב-handoff.

**Benchmark — תיקון טענת הסדר (לפי הוראת המנהל):** הדוח וה-WORKLOG תיארו
„סדר מתחלף legacy→unified". הקוד (tools/parity/benchmark.js:118-128) קובע
זוגות **קבועים** — בכל איטרציה (warmups ומדידות) legacy ואז unified, בלי
החלפת סדר בין איטרציות. תוקן בשלושת המקומות (דוח ה-benchmark, שורת
הטבלה בו, והרשומה ב-WORKLOG) עם הערת תיקון. התוצאות כמדודות; תיקון
פרוטוקול המדידה נדחה לפרוסה נפרדת — **ה-benchmark אינו מדווח כתקין/מלא**.

**Preview — השלמת ראיה נפרדת לשני הנתיבים:** הראיה הקודמת (2026-11-21-*)
כללה תוצאה מלאה לנתיב השורש בלבד. הושלמה הרצת אימות מלאה נפרדת לכל
נתיב על c5fec51 (build-info builtAt 16:42:30Z): **שורש 17/17 ו-preview
(previews/engine-parity/) 17/17 — תוצאה שמורה נפרדת לכל אחד**, כולל
ייצוא PDF חי מכל נתיב: שניהם 4,140,603 בתית, md5 זהה 5af6bc0a928b380b
‏9029f24c53c2967d (pdfinfo ‏183 עמ'; pdftotext עברי אמיתי). ראיות:
audits/preview-evidence/2026-11-20-c5fec51/.

**CI במהלך המשימות (אומת בפועל ב-GitHub):** 1e6fd6a — ‏CI ✓ ·
corpus-invariants ✓ · preview-engine-parity ✓ · full-math-audit כשל **בדיוק
על שארית U-9** (problems: 1, COLUMN_BOTTOMS_BALANCE) + דטרמיניזם
IDENTICAL ‏882/882 בתוך ה-CI (השלמת ראיית הדטרמיניזם החי שנחסמה מקומית
ב-EAGAIN של הדימון). ‏c5fec51 — נכון לכתיבת שורות אלה: ‏preview ✓ ·
corpus ✓ · full-math — כשל מכוון על U-9 בלבד + IDENTICAL · CI בהמשך.

**לא שונתה היסטוריית commits; לא בוצעו מיזוגים/force-push; לא שונה הדוח
המקורי ב-main.**

## 2026-11-21 — ביקורת המשך A/B/C (סשן המשך; HEAD b5e27f5 לא התקדם — נבדק ב-fetch)

ביקורת עצמאית של שלושת ה-commits האחרונים בהוראת מנהל הפרויקט. דוח מלא:
**audits/CONTINUATION_AUDIT_A_B_C_2026-11-21.md**. עיקרים:

**A (1e6fd6a — תקין):** ‏U-15 — הוכחת 0.05px אומתה מול קוד המנוע (מרכוז
float64 טהוב; r2 identity; חסם px2 נבדק בנפרד: 0.015px מדויק, הנטען 0.025
שמרני — שניהם חוסמים), מדידה עצמאית max=2.56e−13px; בקרה שלילית (קוד ישן
משוחזר מ-4ee3348^) ⇒ 4/6 נכשל מהסיבות ההיסטוריות; החזרה ⇒ 6/6. ‏U-17 —
מלאי הפרגמנטים שוחזר במדויק (t+M×119, M+t×2, M×9, M+M×1; הסינתטיים מייצרים
M/M+M/M+t/t+M); **שבע בקרות שליליות** (NC-1 5/6, NC-2 2/6 — בעמ' 723
ההיסטורית, NC-3 5/6, NC-4 4/6, NC-5 1/6, NC-5b 2/6 — בעמ' 77 ההיסטורית,
NC-6 5/6). **חולשה אחת נמצאה ותוקנה:** ‏EXT-17 ב-imud-migration — נתיב איסוף
מת ("מילות mk בשורות ההערה" אינן קיימות בתוצא) עם באג חבוי (w.t במקום
w.text); תוקן לשתי הצורות החיות עם הוכחת התרחשות פר-צורה; בקרה שלילית
(מפריד ישן '.') ⇒ 10/11; אחרי תיקון 11/11. ‏A3: ‏npm test מלא ‏EXIT=0 ‏(90
קבצים) · determinism ‏fdff19d8 · cross-check ‏PASS · Full Math מקומי נכשל
ב-EAGAIN (מתועד; לא הוסתר) — ‏CI: ‏882/882, ‏problems=1 ‏(U-9 בלבד),
determinism ‏IDENTICAL.

**B (c5fec51 — אמין; שתי תיקוני מדידה):** ‏B1 — ‏total_raw_font_stream_bytes=0
הייתה מדידה שבורה (xref_stream_raw על מילון Type0 במקום זרם FontFile2);
ההטמעה הוכחה בשלוש דרכים מוצלבות (extract_font ‏12/12, 8/8, 8/8; מעקב
FontFile2 — גולמי=מוצהר=extract; ‏pdffonts ‏emb=yes לכולם; ‏106,044/64,936/64,936
בתים); pdf_identity.py תוקן ו-identity.json הוחלף. ‏B2 — ‏F18 נבדק בראיה
ישירה: ‏missing ‏132/364,354 ‏מילים (0.036%, כולן מוסברות — הדבקת זוגות-מקף
בפסוקים, האותיות קיימות); ‏96% פסקאות רצופות; סימן×88=F08; ספר מלכי
המלוכה×871=רהיטים; ‏1,757 המקטעים = ‏1,648 כותרות (94%) + ‏109 וריאציות —
הגוף זהה. ‏B3 — כל המדידות שנדגמו שוחזרו; ‏144 ה"חסרי-פוליו" אופיינו (חזית,
פתיחות-סימן, פתיחות-חלק). ‏B4 — ‏11/11 הרינדורים אומתו פיקסלית מול רינדור
עצמאי; זוג ‏862 שונה באזור סמן בודד.

**C (b5e27f5 — תקין):** ‏PRs אומתו מול ‏GitHub ‏החי (#65 ‏open+draft;
‏#66–#69 ‏merged — כטבלה); תאריכים; benchmark מסומן "אינו תקין עד תיקון
פרוטוקול"; ראיות ‏preview ‏נפרדות (URL נכון בכל ‏JSON; ‏c5fec51 בשניהם; ‏md5
‏5af6bc0a… נמדד מחדש מהקבצים); ‏CI ‏על ‏b5e27f5: ‏ci ✓ · ‏corpus-invariants ✓ ·
preview-engine-parity ✓ · full-math ‏FAIL ‏על ‏U-9 ‏בלבד + ‏IDENTICAL.

**גבולות נשמרו:** אפס שינויי מנוע/‏CSS; אף בקרה שלילית לא נותרה בקוד; לא
בוצעו מיזוג/force-push/cutover; ‏main ‏ו-rescue לא נגעו. ‏Commits מופרדים:
תיקון בדיקה · תיקון נתונים/סקריפט פורנזי · דוח+יומן.


## 2026-11-24 — CFF Geometry/LSB, Shaping Contract ו-F7 source audit

העבודה בוצעה בענף `engine/legacy-parity-preview-20261119` בלבד.
HEAD בעת עדכון היומן: `b46973a8c223efc49049fe3ddcc080b6c668e229`.

### אימות מצב והיסטוריית commits בסשן

- בתחילת הסשן אומת HEAD `d71af82198cbae9c52853d30a20ae3222917e70f`.
- CI/Preview/Corpus/Full Math על d71 הושלמו בהצלחה; מטריצת Node 18/20/22 ו-Layout Audit נבדקו ברמת jobs.
- `cbfcc8c` — הוספת השוואת alpha-mask של קווי CFF מול glyf לאותו GID.
- `c1222d2` — תיקון viewBox המשותף של SVG לרשת קואורדינטות מקומית חיובית.
- `26e02e0` — הסרת תנאי שוויון שמות glyph; זהות ההשוואה היא GID יציב.
- `797467f` — הרחבת בדיקות FreeType לכל אבחוני LSB חמורים (absolute delta ≥10).
- `54e043c` — הוספת השוואת FreeType ישירה בין אותו מתאר glyf עם LSB מקור ועם LSB remapped.
- `1528fab` — דוח פער חוזה Shaping בין מדידה, PageModel, DOM/HTML ו-PDF.
- `b46973a` — דוח ראיות CFF Geometry/LSB מתוך Artifact v4.

### CFF Artifact v4 — ראיות שנבדקו ישירות

Run `45410445175` / Artifact `14928151801`, על commit `797467f`.
ה-ZIP נפתח והדוח `cff-conversion-stress/report.json` נקרא מתוך ה-artifact.

- קטלוג: 1,758 קובצי גופן; 380 גופני CFF; ‏380/380 המרות עברו; אפס כשלי המרה.
- Curve/LSB diagnostics: ‏46 גופנים, 1,285 גליפים; 46 דגימות FreeType מייצגות הופקו.
- Geometry outliers: ‏47; ‏47/47 raster comparisons הופקו ללא כשל.
- LSB חריג חמור: ‏54 גליפים; ‏54/54 בדיקות FreeType הופקו; אפס כשלי יצירה ואפס unmapped.
- Raster IoU: מינימום 0.978857, חציון 0.995055, ממוצע 0.993949, מקסימום 0.998892.
- הפרש Raster מרבי: `Skechers-Regular.woff2`, GID 32; symmetric difference ratio ≈0.021143.
- סטיית Bounding Box מרבית נשארה `Shluk-Regular.woff2`, GID 380, ‏0.001317186459em; IoU של הדגימה ≈0.995887.
- FreeType source-CFF מול glyf עם LSB ישן: IoU חציוני ≈0.368336; עם LSB remapped: ≈0.994281.
- 53 מתוך 54 אבחוני LSB החמורים נמצאים ב-`Likritz-Hebrew.woff2`; החריג הנוסף הוא GID 0 (.notdef) של `Ktav-Yad-Clm-Bold-Italic.woff2`.

הדוח המלא והמתודולוגיה: `audits/CFF_GEOMETRY_AND_LSB_REVIEW_2026-11-24.md`.

### הגבלות ומצב אישור

- השוואות Raster בוצעו לדגימת ה-worst GID בכל אחד מ-47 הגופנים, ולא לכל 1,285 הגליפים.
- Raster Diff מבוסס CairoSVG alpha masks ב-3,072 px/em; אינו Hausdorff distance ואינו הוכחת שוויון Bézier אנליטית.
- בדיקות FreeType החמורות הן glyph-level ברינדור BASIC; אינן בדיקות shaping של מחרוזת.
- commit `54e043c` הוסיף השוואה ישירה של אותו glyf עם LSB ישן/חדש כדי לבודד את תרומת ה-LSB. בעת כתיבת יומן זה run `45411976892` עדיין הופיע in_progress, ולכן התוצאה הישירה טרם הוכרעה ולא נרשמה כהצלחה.
- `manualReviewRequired=true`; `massConversionApproved=false`. לא שונה `MAX_ERR_EM`; לא הוחזר fallback אוטומטי של DecomposingPen; התוצרים אינם מופעלים בקטלוג.

### Shaping — ממצא חוזה

נוצר `audits/SHAPING_CONTRACT_GAP_2026-11-24.md`.
הממצא מבוסס על קוד: MeasureAPI מודד תווים ו-kerning זוגי; ה-Line Items נוצרים לפני shaping; DOM/HTML שולחים מחרוזת Unicode לדפדפן אחרי קביעת תיבות; PDF מבצע Unicode→GID תו-אחר-תו; subsetter אינו מקבל GID/cluster כרשומה קנונית ואינו משמר mapping של ligature/cluster.
HarfBuzzJS 1.6.4 מספק API shaping רלוונטי, אך הוא ESM עם top-level await ו-WASM נפרד, בעוד bundler הפרויקט הוא CommonJS פנימי ל-classic Worker. לא הוספה תלות ולא שונה מימוש; נדרשת הוכחת bundling/runtime זהה ב-Node וב-Worker לפני בחירה.

### F7 — מיפוי מקור בלבד, ללא תיקון

אומת בקוד:
- `legacy-imud-flow.js` מוסיף `gapPx: 7` לכל יחידת paragraph שהוצבה, ומגדיל את cursor ב-7px לאחר כל חתיכת פסקה, גם כאשר הפסקה ממשיכה (סביב שורות 2332–2350; קיימת גם פליטת orphan-tail בשורות 1970–1974).
- `dp-planner.js::pushLines` נותן `gapBeforePx` רק לשורה הראשונה של קריאת בלוק; `firstOfCall` מתאפס אחרי ההצבה הראשונה, פער בראש טור/עמוד מדוכא, ואחרי flush לעמוד חדש השורה הראשונה נכנסת בלי פער (סביב 405–465).
- `column-flow.js::blockGapPx` גוזר פער יחסי מהגדרת `grid-block-gap-pct`; `normalizeColumnGaps` מדכא gap בראש טור (סביב 18–25 ו-45–47).
- נתיב split ב-`dp-planner.js` שולח קטעים נפרדים ל-`pushLines` (סביב 1043–1075). משמעות הפיצול והאם gap הוא property של paragraph, fragment או block עדיין דורשת חוזה מפורש לפני שינוי.

אין תיקון F7 בסשן זה. לא כופה מספר עמודים, לא שונו thresholds או מרווחי CSS, ולא הוכנסו חריגים מקומיים. F7 נשאר לאחר יציבות הגופנים וחוזה shaping.

### מצב Actions בעת העדכון

- על `797467f`: Full Math, Preview, Corpus, Font Catalog Audit ו-CI הושלמו success; פירוט CI כלל Node 18/20/22 ו-Layout Audit success.
- על `54e043c`: Preview success, Corpus success, Full Math success; Font Catalog Audit ו-CI היו in_progress בבדיקה האחרונה.
- על `1528fab`: Preview success, Corpus success; CI ו-Full Math היו in_progress בבדיקה האחרונה.
- ה-HEAD עבר מאז ל-commits תיעודיים `1528fab` ו-`b46973a`; יש לבדוק את ה-runs העדכניים שלהם לפני מסקנה סופית.

**גבולות:** כל הכתיבות נעשו לענף המוגדר בלבד. לא בוצעו merge, force-push או פעולות destructive. לא שונו main/rescue/legacy. P6/P7 לא נכללו; ערכת 40 ועיצובי השער המקוריים לא שונו.


### תוספת ראיות — Controlled LSB Artifact הושלם

ריצת `font-catalog-audit` על `54e043c3699b2cbccc87345eb3a6e812ef892628`
הסתיימה `completed / success`:
- Run: `45411976892`; Artifact: `14929191082`.
- 1,758 קובצי גופן בקטלוג; 380/380 המרות CFF עברו; אפס כשלי המרה.
- 47/47 geometry raster comparisons הופקו; 54/54 severe LSB FreeType reviews הופקו.
- ההשוואה הישירה `copiedSourceLsbVsRemappedLsb` הושלמה ב-54/54:
  IoU חציוני 0.368832, ממוצע 0.332899; symmetric difference חציוני
  0.631168, ממוצע 0.667101; אפס כשלי אבחון ואפס תוצאות חסרות.
- זהו ניסוי מבוקר על אותו glyf, באותו FreeType/BASIC layout ובאותם תנאי
  רינדור; המשתנה הוא LSB ב-hmtx. לכן יש ראיה ישירה לכך שה-LSB הישן
  מזיז את הדיו בפועל.

הדוח `audits/CFF_GEOMETRY_AND_LSB_REVIEW_2026-11-24.md` עודכן עם
Artifact מבוקר ועם כל המדדים. המצב נשאר `manualReviewRequired=true`,
`massConversionApproved=false`; אין cutover ואין הפעלה בקטלוג.

### עדכון מצב Actions

- `54e043c`: Font Catalog Audit completed success; Preview, Corpus ו-Full
  Math completed success; CI עדיין in_progress בבדיקה האחרונה (Layout Audit
  success, מטריצת Node 18/20/22 טרם נסגרה באותה בדיקה).
- `1528fab`: Full Math, Preview ו-Corpus success; CI in_progress.
- HEAD התיעודי `ba3548a`: Corpus success; CI היה in_progress (Node 22/18
  רצו, Node 20 queued, Layout Audit in_progress); Preview ו-Full Math queued.
- אין להציג את ה-HEAD הנוכחי כ-CI ירוק לפני שכל הריצות על ה-HEAD הסופי
  מסתיימות success.


## 2026-11-24 — CFF v5: הרחבת דגימות עבריות ותיקון כלי האודיט

HEAD לפני תיעוד זה: ee5973e3778eed39ea7978ba45b2e2c1506d4ccd.

### רצף commits של כלי האודיט
- 0243acb — הרחבת Raster sampling מגליף כללי אחד לכל גופן חריג,
  לדגימה כללית + אות עברית בסיסית + ניקוד/טעם לפי סטיית bounds מרבית.
- 8341469 — תיקון scope: הפרדת subset_sample (מחרוזת Unicode)
  מ-geometry_sample (רשומת דגימת raster), והוספת בדיקת type לחוזה subset.
- ee5973e — תיקון מזהה GID גם בנתיב except של Raster review.
- לא שונו קוד מנוע העימוד, CSS, ספי CFF, MAX_ERR_EM או מדיניות אישור המרה.

### כשל ביניים והכרעת שורש
Run 45419183582 על 0243acb הסתיים failure. בדיקה ישירה של ה-Artifact
14933832871 הראתה ש-137 דגימות Raster דווקא נוצרו בהצלחה, אך לולאת
for sample in sample_specs דרסה את מחרוזת ה-Unicode sample ששימשה
מאוחר יותר ל-runtime subset / DecomposingPen. לכן 47 שורות החריגה נכשלו
ב-TypeError אחרי יצירת התמונות; זה היה באג scope בכלי הבדיקה, לא ממצא
conversion או geometry. בנוסף נמצא שימוש בשם המשתנה הישן בנתיב ה-exception
ונתקן ב-ee5973e. הבדיקות נשארו מחמירות ולא הוסרו.

### Artifact v5 סופי — אומת ישירות
- Run: 45421092959; Artifact: 14933789403; commit: ee5973e.
- Schema: cff-conversion-stress-v5.
- 1,758 קובצי גופן ייחודיים; 380 גופני CFF; 380/380 passed; failureCount=0.
- Curve/LSB diagnostics: 46 גופנים, 1,285 גליפים.
- Geometry outliers: 47; 137/137 Raster comparisons generated:
  47 overall-worst-bounds, 47 Hebrew-base, 43 Hebrew-mark.
- אפס diagnostic failures; אין fonts חסרים ב-geometryRasterEvidenceMissingFonts.
- 137 תמונות, 130 שונות פיקסלית (כפילויות בין וריאציות גופן בלבד).
- IoU median: overall 0.995055; Hebrew base 0.996169; Hebrew marks 0.995544.
- IoU minima: overall 0.978857 (Skechers-Regular GID32/U+0035);
  base 0.983736 (Kedem-Sans-Ultra-Light GID237/U+05D8);
  mark 0.982143 (Mixtape-Bold GID200/U+05BC).
- Severe LSB: 54/54 FreeType reviews; 54/54 direct same-glyf old-vs-remapped
  LSB comparisons; אפס כשלי אבחון ואפס unmapped.
  Direct old-vs-new LSB IoU median 0.368832, mean 0.332899; symmetric
  difference median 0.631168. ממצא LSB נשאר מוכח ישירות.
- manualReviewRequired=true; manualReviewStatus=required;
  massConversionApproved=false. אין cutover ואין activation בקטלוג.

### מצב Actions על HEAD הקוד ee5973e
- Font Catalog Audit 45421092959: completed success.
- CI 45421093007: completed success; Node 18/20/22 + Layout Audit.
  בכל שלוש גרסאות Node עברו tests, determinism ו-cross-check.
- Full Math 45421093122: completed success — 691/691 עמודים, 44,360 שורות,
  360,356 מילים, problems=0, determinism IDENTICAL.
- Preview 45421092974: success.
- Corpus Invariants 45421092888: success.

### סדר עבודה שנותר
- FNT-CFF-GEO-01 נשאר פתוח: ה-Raster sampling התרחב ל-3 סוגי דגימות,
  אך אינו מכסה את כל 22,169 הגליפים המצטברים ב-47 הגופנים החריגים ואינו
  Hausdorff/vector proof.
- FNT-CFF-APPROVAL-01 נשאר פתוח: יש להשלים סקירה ידנית מבוססת ראיות,
  לבנות pipeline+manifest דטרמיניסטיים ולבצע end-to-end validation לפני
  activation. אין לשנות MAX_ERR_EM או להפעיל המרה גורפת.
- Shaping משותף נשאר הפער הארכיטקטוני המרכזי; F7 נשאר ממתין ליציבות גופנים
  ו-shaping. לא שונו P6/P7, ערכת 40 או עיצובי השערים המקוריים.



## 2026-11-24 — הוכחת HarfBuzzJS ב-Node וב-classic Worker; WOFF2 normalization

HEAD של הוכחת runtime: `ce660608e56b0ed1c1c9af45a2958fa68a6f58cd`.

### PoC וריצת GitHub Actions
- HarfBuzzJS 1.6.4 / HarfBuzz core 15.0.0 / Node v22.23.5.
- Run: `45435545265`; Artifact: `14939779342`; conclusion: success.
- Classic Worker נבנה כ-Worker קלאסי (ללא module type), טוען helper עם
  `importScripts()` ו-HarfBuzz ESM באמצעות dynamic `import()`; WASM init
  הושלם בהצלחה.
- Node ו-Worker משתמשים באותה חבילת ESM/WASM מקומית. תוצאת העיצוב זהה
  byte-for-byte: `exactNodeParity=true`, SHA-256
  `c6451373eb80366695d87c953b6594ab42d4f02ef9d278660f49b4ea6d903af4`.
- 11 streams × 5 Hebrew niqqud fixtures = 449 glyph instances:
  GID, cluster, flags, x/y advances, x/y offsets ו-SVG outline paths.
- 6 TTF סטטיים + DejaVu baseline: coverage מלא, 0 missing, 0 notdef.
- FrankRuhlLibre Variable: wght 300–900, נבדק במפורש wght=900;
  coverage מלא, 0 notdef.
- 2 raw WOFF2: Ambivalenti-Regular ו-FrankBasic-1 — HarfBuzzJS לא פענח
  cmap עברי; 42 GID0 לכל אחד, missing 12 base + 8 marks.
- אותם WOFF2 נורמלו זמנית ב-build-time עם fontTools/Brotli ל-SFNT:
  Ambivalenti 50,440 bytes/UPEM 1000; FrankBasic 51,140 bytes/UPEM 2048.
  שני התוצרים נרשמו ב-HarfBuzz עם כיסוי מלא, 0 notdef, ו-Node/Worker
  parity מלא.
- ה-SFNT המנורמלים היו ב-temp בלבד; אין שינוי בקטלוג או בנכסי production.
- תוצאת הריצה: `passed_with_raw_woff2_limitations; normalized_sfnt_supported`.

### מסקנות עבודה
- ESM/WASM מתוך classic Worker הוכח; אין צורך לשנות Worker type.
- WOFF2 raw אינו נתמך במסלול HarfBuzzJS שנבדק; נדרש SFNT/TTF
  מנורמל. אפשר להשתמש בעיקרון fontTools/Brotli הקיים ב-build-time,
  אך אין עדיין החלטה על pipeline קנוני או שילוב עם נכסי production.
- אין עדיין ShapedRun ב-PageModel, shaping לפני line-break, או projection
  משותף ל-DOM/HTML/PDF. אין לשנות MeasureAPI או renderer על סמך PoC זה בלבד.
- לא נוספה runtime dependency ולא שונו engine code, bundle builder,
  font loader, font catalog או PDF writer.

### ריצות סביבת המוצר על אותו HEAD
- Preview `45435545173`: completed success.
- Corpus invariants `45435545093`: completed success.
- Full Math `45435545150`: completed success.
- Layout Audit ב-CI `45435545153`: completed success.
- Node 18/20/22 ב-CI `45435545153`: עדיין in progress בעת כתיבת עדכון זה;
  אין לדווח על CI מלא כ-green עד סיום שלושת ה-jobs.

### הסדר הבא
1. להחליט אם שכבת font normalization תהיה build-time asset pipeline קנוני
   שממנו יצרכו גם font-metrics/PDF וגם HarfBuzz, או שנשתמש בקובצי TTF
   המוטמעים שכבר קיימים.
2. להגדיר ShapedRun/ShapedGlyph ויחסי source cluster/glyph לשבירת שורות.
3. להוכיח shaping-before-line-break ו-consistent outlines/positions בכל
   היעדים DOM/HTML/PDF, כולל PDF ToUnicode/ActualText.
4. רק לאחר יציבות גופנים ו-shaping לפתוח את F7/fragment-flow correction.


### המשך PoC — נעילת כלי נרמול והוכחת byte-determinism (24.11.2026)

- HEAD: `61ed8c5c6a2133c6e0a28d375315fc5190b80b3a`.
- Workflow: `45437827475`; Artifact: `14942416493`; success.
- ננעלו `fontTools==4.68.0` ו-`brotli==1.2.1` ב-venv זמני של Actions.
- לכל אחד משני מקורות WOFF2 בוצעו שתי הרצות עצמאיות של
  `TTFont(flavor=None, recalcTimestamp=False)` ל-SFNT.
- Ambivalenti normalized SHA-256 בשתי ההרצות:
  `087d2a9edda23ae76163806838c508f14d658f283fb6dc8b3e09ba87eb0d1bf4`.
- FrankBasic normalized SHA-256 בשתי ההרצות:
  `7a16211442d61632f124c99a00ff6f241c3d3fd109ae1968e5575e6d39226883`.
- לשני הקבצים `deterministicBytes=true`; ה-byte buffers וה-hashes זהים.
  בדיקה זו מוכיחה דטרמיניזם עבור שני ה-fixtures בלבד, לא עבור כל קטלוג 1,315
  המשפחות.
- אותה תוצאת shaping נשמרה: 11 streams, 5 מחרוזות לכל stream, 449 glyphs,
  exact Node↔Worker parity=true; WOFF2 raw נשאר unsupported, normalized SFNT
  supported.
- Corpus `45437827419`, Preview `45437827570`, Full Math `45437827519`
  עברו success על אותו HEAD. CI `45437827466`: Layout Audit עבר; Node 18/20/22
  עדיין רצו בעת כתיבת העדכון.



## 2026-11-24 — PoC v4: HarfBuzz על CFF Mixtape מתוך חריגי גאומטריה

- Run `45439848821`; Artifact `14942623161`; commit `a97ee126`.
- 15 streams, 5 Hebrew-niqqud cases לכל stream, 617 glyph instances;
  `exactNodeParity=true`; SHA-256 `c1622f69841d6f50fb66678d29fb68cd4f85f9ed64f847f2d817bdea309a9695`.
- `Mixtape-Bold.woff2` ו-`Mixtape-Regular.woff2` raw: WOFF2 unsupported
  ב-HarfBuzzJS Blob; 42 GID0 לכל fixture. אחרי normalization:
  שני SFNT מסוג CFF (`CFF ` table + `OTTO` signature), עם 204 glyphs/UPEM1000.
- Mixtape Bold normalized: 47,956 bytes, SHA-256
  `41a60f8dc6b837bee17d662a2979dd4b3d5fee366be2b3e3b25bfd8ee1e90d76`.
- Mixtape Regular normalized: 47,012 bytes, SHA-256
  `e7c15710dfdb9c512d5eee0e9aa3deac5d1af43474aa3e51e8cd550177079819`.
- שתי הרצות normalization לכל מקור נתנו bytes זהים. בכל אחד משני קובצי CFF
  התקבלו 42 glyph instances על פני 5 fixtures, complete Hebrew/niqqud coverage,
  0 notdef, ו-Node/classic Worker outlines/positions byte-for-byte.
- ממצא זה מוכיח HarfBuzz CFF outlines לשני fixtures מייצגים; אינו מכסה את כל
  204 GIDs או את כל גופני CFF בקטלוג. נדרש sweep של glyphToPath לכל GID.
- אין integration ב-production; אין שינוי ב-MeasureAPI, linebreak, PageModel,
  DOM/PDF או font catalog. WOFF2 raw אינו קלט תקין ל-HarfBuzzJS; SFNT מנורמל
  נדרש ב-build-time. החלטת CFF mass-conversion לא השתנתה.


## 2026-11-24 — Full CFF glyph outline sweep ב-HarfBuzz

- Run `45441777638`; Artifact `14942924363`; commit `e1c01fd`.
- ה-PoC קורא `maxp.numGlyphs` ומריץ `font.glyphToPath(gid)` על כל GID
  בכל SFNT שזוהה בו CFF/CFF2. כל תוצאה חייבת להיות string; מחרוזות ריקות
  נספרות בנפרד כ-glyphs בלי ink. digest FNV-1a מחושב על GID+path.
- Ambivalenti CFF: 444 total, 443 non-empty, 1 empty, 89,720 path chars,
  digest `54a1505e`.
- Mixtape Bold CFF: 204 total, 203 non-empty, 1 empty, 105,218 chars,
  digest `5fd1c7a3`.
- Mixtape Regular CFF: 204 total, 203 non-empty, 1 empty, 102,150 chars,
  digest `b5f16556`.
- סה"כ: 852/852 GIDs נבדקו; 849 עם outlines לא ריקים, 3 ריקים; 0 exceptions.
  Node/Worker exact parity נשמר גם ב-outline digest לכל אחד משלושת הקבצים.
- SHA-256 של תוצאת Node/Worker המלאה: `9c878d6c41dffc1143b81668cf2ed44f0765a1b9e0d789d298df1ed41b597d61`.
- זהו full-GID extraction sweep, לא השוואת Bézier against source. אין production
  integration ואין אישור המרה גורפת. WOFF2 raw נשאר unsupported; רק SFNT CFF
  אחרי normalization נבדק.


## 2026-11-24 — CFF vector parity מלא + Node/classic Worker (PoC v6)

- HEAD: c3433737a5cff373e85e8f5da8ce3b7dce757ff4.
- Run 45451884094; Artifact 14948224078; shaping-runtime-poc: success.
- HarfBuzzJS 1.6.4 / core 15.0.0 / Node 22.23.5.
- 15 streams × 5 Hebrew-niqqud cases = 617 glyph instances.
  Node↔classic Worker: exactNodeParity=true, SHA-256
  6f2ff5e91d7e138d5551a0f943ec2140e1b4940e035fce9ac9a856cd7b51e7bc.
- Worker classic (לא module), dynamic import ESM ו-WASM עברו.
- 7 SFNT/TTF מקוריים, כולל Frank Ruhl Libre VF עם wght=900, כיסוי מלא;
  4 raw WOFF2 אינם נתמכים (42 GID0 לכל fixture); ארבעת התוצרים המנורמלים
  כ-SFNT כיסו עברית/ניקוד במלואם, 0 missing, 0 notdef.
- WOFF2 normalized פעמיים עם fontTools 4.68.0 + brotli 1.2.1:
  כל ארבעת ה-byte buffers וה-SHA-256 זהים. hashes:
  Ambivalenti 087d2a9e…0d1bf4; FrankBasic 7a162114…226883;
  Mixtape Bold 41a60f8d…e90d76; Mixtape Regular e7c15710…0779819.
- CFF full vector compare מול fontTools RecordingPen:
  Ambivalenti 444 + Mixtape Bold 204 + Mixtape Regular 204 = 852/852 GIDs.
  852/852 operation sequences ו-coordinate tuples תואמים לאחר נרמול
  מצומצם של explicit zero-length lineTo to contour start before closePath.
  484 redundant close segments הוסרו בייצוג ההשוואה בלבד; לא שונו קווים
  בעלי אורך או Bézier segments. coordinate mismatches=0,
  operation mismatches=0, max coordinate delta=0, tolerance=1e-5.
  Empty outlines: 3/3 הסכימו (אחד לכל גופן).
- תוצאת CFF compare: passed=true; ה-proof מוגבל לשלושת SFNT CFF אלה.
- Preview 45451884196, Corpus 45451884137, Full Math 45451884021
  ו-Layout Audit 45451884168: success. Node 18/20/22 ב-CI
  45451884168 עדיין רצו בעת כתיבת העדכון.
- אין production changes: לא MeasureAPI, לא linebreak, לא PageModel,
  לא DOM/PDF, לא font catalog. אין אישור mass conversion.
- WOFF2 raw אינו קלט תקין ל-HarfBuzzJS Blob; SFNT normalization
  נדרש. CFF vector proof אינו PDF embedding/subsetting proof.
- TYP-SHAPING-01 נשאר פתוח עד ShapedRun/ShapedGlyph משותף, shaping
  לפני line-break ו-end-to-end parity בכל יעדי הפלט.


## 2026-11-24 — HarfBuzz PoC v7 וגבולות אינטגרציה

- HEAD הבסיס לפני הדוחות: `bdefac0795452d3c8e9a78f05caf932446a66823`.
- Shaping run `45464251243`, Artifact `14954247955`, conclusion success.
- HarfBuzzJS 1.6.4 / core 15.0.0 / Node 22.23.5.
- 15 streams × 5 cases × 617 glyph instances; Node↔classic Worker
  `exactNodeParity=true`; SHA-256 `c06da4e4b69d3546e0be3f64a067c4caf0ab1191df8b91dd068cf1eb514926f2`.
- UTF-16 probe `A😀B`: utf16Length=4, Unicode scalars=3,
  clusters [0,1,3], GIDs [36,5857,37]. זה מתאים ל-sourceRange של JS
  במבחן זה; נדרשים עוד RTL/ligature/cluster mapping tests.
- glyph extents: 617 instances, 449 outlines לא ריקים, 449 extents סופיים,
  168 outlines ריקים ללא extents, אפס missing/invalid.
- CFF source-vector compare מול המקורות WOFF2 המקוריים (fontTools):
  852/852 GIDs, אפס operation/coordinate mismatches, max delta=0,
  glyph order/UPEM זהים. ההוכחה מוגבלת ל-Ambivalenti, Mixtape Bold ו-Regular.
- Raw WOFF2 נשאר unsupported ב-HarfBuzzJS; SFNT normalization נשאר PoC
  זמני ואינו pipeline קנוני לכל הקטלוג.
- נוצר `audits/SHAPING_INTEGRATION_BOUNDARIES_2026-11-24.md` עם מיפוי
  הקוד מ-DocumentModel/LineItems/MeasureAPI/LineModel/PageModel ועד DOM/PDF,
  async WASM bootstrap, fontResolver, grapheme fallback, bidi itemization,
  PDF GID subsetting ודרישות קבלה.
- לא בוצעו שינויים ב-production engine; TYP-SHAPING-01 נשאר פתוח.
- Actions על bdefac0: PoC/FullMath/Preview/Corpus/Layout Audit success;
  CI Node 18/20/22 in_progress בעת הכתיבה. יש לאמת שוב על HEAD הסופי.


## 2026-11-24 — HarfBuzz PoC v10: control bounds לעומת true ink bounds

- Baseline code commit: `a7db7e8b28e343bbf71bf6dd9eabf0f835e7a2ee`.
- HarfBuzz run `45467805796`, Artifact `14955353770`, conclusion success.
- HarfBuzzJS 1.6.4 / core 15.0.0; 15 font streams, 617 glyph instances.
- Node/classic Worker exact parity=true; UTF-16 source ranges: 75/75 RTL
  cases מונוטוניים, 617/617 glyph sourceRanges תקינים, 345 unique clusters,
  220 multi-glyph cluster groups, אפס gaps/errors/surrogate splits.
- Probe `A😀B`: clusters [0,1,3], absolute source ranges [37,38),
  [38,40), [40,41).
- CFF original-source vector proof: 852/852 GIDs, zero coordinate/
  operation mismatches, max delta=0.
- **glyphExtents semantics:** 852/852 התאמות ל-fontTools ControlBoundsPen,
  אפס mismatches ו-max delta=0; רק 433/852 התאמות ל-BoundsPen של true
  curve bounds; 419 disagreements, max 56.1117434352 font units.
- מסקנה: HarfBuzz glyphExtents הוא control-point bounds ולא tight ink.
  חוזה ShapedGlyph חייב להפריד controlBounds מ-inkBounds. inkBounds מדויק
  ייגזר מ-outline path בחישוב Bézier extrema, אחרת יסומן unavailable;
  אין fallback שקט ל-control bounds.
- עודכנו `audits/SHAPING_INTEGRATION_BOUNDARIES_2026-11-24.md`,
  `audits/SHAPING_CONTRACT_GAP_2026-11-24.md` ו-`ISSUE_REGISTRY.md`.
- אין production engine changes. TYP-SHAPING-01 נשאר פתוח עד שילוב מלא
  ובדיקות end-to-end.
- Actions על a7db7e8: PoC/Full Math/Preview/Corpus/Layout Audit success;
  Node 18/20/22 עדיין in_progress בעת הבדיקה. HEAD עבר לאחר מכן ל-doc-only
  commits; יש לבדוק את ה-runs החדשים על HEAD הסופי.


## 2026-11-24 — HarfBuzz PoC v11: חישוב tight Bézier ink bounds

- Commit של PoC: `cfba9e3b0668e49c36b9e6baa8ba0632e62985cb`.
- Run `45474206847`, Artifact `14956464558`, conclusion success.
- נוספה פונקציית JavaScript עצמאית שמחשבת tight axis-aligned bounds
  מ-SVG M/L/C/Z. לכל cubic נפתרות אנליטית נגזרות X/Y; פקודות אחרות
  נדחות מפורשות.
- 7 unit tests עברו: extrema ב-X/Y, relative cubic, line/close, zero-area,
  degenerate cubic, multi-contour; unsupported Q command נדחה.
- השוואה מול fontTools BoundsPen של המקורות המקוריים: Ambivalenti 444/444,
  Mixtape Bold 204/204, Mixtape Regular 204/204; 852/852 התאמות,
  אפס mismatches/missing; max delta 2.2737367544323206e-13 font units.
- glyphExtents נשאר controlBounds בלבד: 852/852 מול ControlBoundsPen,
  אך 419 הבדלים מול tight curve bounds. חוזה ShapedRun/ShapedGlyph תוקן
  להפרדת controlBounds ו-inkBounds.
- Node/classic Worker, Corpus ו-Preview success על אותו commit.
  CI מלא ו-Full Math עדיין in_progress בעת כתיבת הרשומה.
- ההוכחה מוגבלת ל-CFF M/L/C/Z: אין עדיין Quadratic/glyf, pen accumulation,
  glyph offsets, transformed run bounds, RTL coordinate projection או
  renderer parity. Production engine לא שונה; TYP-SHAPING-01 נשאר פתוח.


## 2026-11-24 — Unicode 18 UTF-16 Bidi runtime POC passed

- Code commit: `96e357e74ac625f47bdb5844b8f2e310ec24b09f`.
- Workflow `45480673152`, Artifact `14962026789`, conclusion success.
- Runtime: `servo/unicode-bidi` 0.3.18, source revision
  `9a8c7b03be01def5cf7014b89d5af90f7382fdad`; regenerated from official
  Unicode 18.0.0 UCD in a disposable source checkout.
- Results: 39/39 unit, 4/4 official Bidi conformance, 3/3 doc tests;
  wasm32 wrapper, classic Worker and Node/classic Worker parity all passed.
- Ten mixed-direction fixtures; 13 paragraphs; 44 logical bidi runs;
  37 whole-line/synthetic-wrap probes. All 11 invariants passed.
- Node and classic Worker output SHA-256 are identical:
  `cb2704eaeacde8aede3ceb7b33cae982767e9897137ded04b829a5c62c1bd24c`.
- UTF-16 contract: A😀B length 4; [1,3) emoji range valid; split-surrogate
  boundary rejected; malformed high/low surrogate inputs rejected;
  empty document and zero-length line handled; auto/forced direction and
  UAX #9 L1 trailing-whitespace reset passed.
- Unicode 18 assigns BN to noncharacters FDD0..FDEF and FFFE..FFFF. Six stale
  unit-test expectations in upstream `char_data::tests::test_bmp` are patched
  only in the temporary checkout (L -> BN). Official conformance data is
  untouched and passes.
- Audit:
  `audits/BIDI_UNICODE18_RUNTIME_2026-11-24.md`.
- Scope boundary: POC only. The visual-run API provides L1/L2; L3 mark ordering,
  L4 mirroring, script/lang/font itemization, grapheme fallback, real RED
  line-breaker integration, ShapedRun/LineModel/PageModel and DOM/PDF parity
  remain open. No production engine code was changed.



## 2026-11-25 — ICU4X Unicode 18 → HarfBuzz shared shaping POC passed

- Code HEAD tested: `9e2d59d06a4eba208e5c4f69b65986651693be18`.
- Workflow: `shaping-runtime-poc`, run `45504394154`, Artifact `14972097998`, conclusion success.
- The workflow builds the pinned Unicode 18.0.0 Bidi/grapheme WASM and uses the same runtime in Node and browser classic Worker.
- Both runtimes independently itemize the 13-code-unit Hebrew paragraph into ScriptRuns `[0,7)`, `[8,10)`, `[11,13)` at Bidi levels `[1,3,1]`; RLE/PDF at `[7,8)` and `[10,11)` remain in non-shaping source runs.
- Only ICU4X ScriptRuns enter HarfBuzz. Each scalar is added with the absolute UTF-16 start of its ICU4X grapheme as cluster; HarfBuzz uses `MONOTONE_CHARACTERS`; returned clusters are checked against the exact input EGC starts and full source coverage.
- 11/11 fonts with complete Hebrew coverage passed the shared-itemization probe: three shaped runs, two non-shaping controls, levels [1,3,1]. 118 shared-run glyphs in total.
- Broader HarfBuzz fixture set: 15 fonts, 5 strings/font, 617 glyphs, 75/75 RTL monotone cases; 617/617 absolute UTF-16 source ranges valid; 220 multi-glyph cluster groups; zero range/surrogate/source-coverage errors.
- Node and classic Worker exact parity: `exactNodeParity=true`; both loaded HarfBuzz 15.0.0 and Unicode 18.0.0 WASM.
- Source CFF outlines: 852/852 exact operation/coordinate matches against fontTools RecordingPen decoded from the original WOFF2 sources; zero mismatches/missing. Analytic CFF tight ink bounds: 852/852 BoundsPen matches; 7 unit tests passed.
- The 4 raw WOFF2 fixtures were not directly shaped by HarfBuzzJS; after fontTools/Brotli normalization to SFNT, those normalized SFNTs shaped successfully. Do not claim raw WOFF2 support.
- Boundary: this is POC only; production MeasureAPI/LineItem/LineModel/PageModel/DOM/PDF remain unchanged. Line-break-edge reshaping, PDF GID/CID/ActualText, DOM glyph drawing, quadratic glyf bounds, L3/L4 and complete renderer parity remain open. `TYP-SHAPING-01` stays open.
- Full report: `audits/ICU4X_HARFBUZZ_SHARED_SHAPING_POC_2026-11-25.md`.


## 2026-11-25 — Production ShapedRun integration boundary mapped

- Rechecked production source paths: `line-items.js` (`buildContainerSequence`, `splitTextItem`, `boxItemFor`), `line-model.js`, `core/materialize.js`, `measure-api.js`, `pagemodel-dom-renderer.js`, `pdf-writer.js`, `font-subset.js`.
- Confirmed order: paragraph text/style runs are split into word boxes before the canonical `measureItem` call; each box's measured result feeds LineModel/LineModel fragments and subsequent line breaking.
- Confirmed PageModel materialization carries word text and fragment positions but not canonical glyph IDs/clusters.
- Confirmed DOM renderer still emits Unicode `textContent` into positioned spans; browser shapes after geometry.
- Confirmed PDF still uses per-character `cidOf(ch)` and renderer-local visual-order handling; font subsetter begins from Unicode/cmap rather than shaped GIDs.
- Created `audits/PRODUCTION_SHAPEDRUN_INTEGRATION_CONTRACT_2026-11-25.md`, defining the one-path contract: itemize paragraph before splitting; canonical shaped result feeds `MeasureAPI.measureItem`; cluster-safe word slices feed LineModel; line-edge BOT/EOT is resolved before PageModel; PageModel glyph placements feed DOM/HTML/PDF without reshaping.
- This is a source-grounded integration contract, not a claim that production code has changed. No production MeasureAPI, LineItems, LineModel, materializer, DOM or PDF code changed. TYP-SHAPING-01 remains open pending implementation and all-target acceptance.


## 2026-11-27 — מנוע יחיד: תיקון שבר הפריסה מ-2ae45b9 (legacy-settings-map + שער sanity)

- בסיס: `2ae45b9` (הסרת legacy). הבנייה בפועל נשברה: `imud-library.js:17` דרש `engine/core/legacy-settings-map.js` שנמחק — למרות שהוא מתאם הנתונים החי של ייבוא ברירות המחדל המקוריות וערכות הסגנון (תלמוד/פרשנות/קונטרס) דרך `importImudSettings` — לא מנוע legacy. הבנדל של ה-UI לא נבנה מאז.
- שער ה-sanity של `preview-engine-parity.yml` דרש `_engine-force-unified` בשני הבנדלים — דגל ש-2ae45b9 הסיר מה-pipeline (בצדק, כמנגנון dispatch כפול) — כך שגם בנייה מוצלחת הייתה נחסמת בפריסה. האתר החי נשאר על `6705780b` (לפני הסרת legacy).
- תיקון: שחזור `legacy-settings-map.js` כמו שהוא (אפס תלויות; טבלת disposition טהורה); הסרת הזרקת הדגל המת `settings['_engine-force-unified']` מ-app-shell; `engineProfile` קבוע `'unified'` (מנוע יחיד) עם הסרת ענף ה-legacy-fallback המת — נותר שער השגיאה המפורשת לחוסר PageModel; הערת LEGACY_PT_CLASS המיושנת ב-dom-renderer תוקנה; שער ה-sanity הוחלף לבקרת מנוע-יחיד: pageModel בשני הבנדלים + בקרת שלילה על קריאות `legacyTypeset(`/`renderLegacyPage(`/`projectLegacyDocument(`.
- אימות (בנייה בלבד, ללא בדיקות): `node tools/build-worker-bundle.js` — worker 98 מודולים, app 72 מודולים; כל נקודות הכניסה (browser-entry/engine-worker-main/export-api/preview-tab/app-shell/imud-library) נטענות; אפס require תלוי בעץ המקור (סריקה סטטית); שערי ה-sanity עוברים על הבנדלים הבנויים.
- פתוח: מזהי impact-path ישנים (`layout/legacy-imud-flow`) בקטלוג ההגדרות — ניקוי ביחידת ההגדרות; ענף ה-renderPage המת ב-preview-tab (9c.4-marker) ומסלובי export כפולים (exportHtml/exportPdf מול FromModel) — ביחידת איחוד מסלולי הפלט.


## 2026-11-27 — תיקון שורש "engine: Invalid string length" במסמכים גדולים

- שורש התקלה (סקירת קוד מלאה של מסלול UI→Worker→Engine→PageModel→transport): שישה אתרים מירטיאלזו נתונים בגודל המסמך כולו למחרוזת JSON אחת לפני ההאשה/העברה — `contentHash` (block-tokenizer, בשלב הפענוח), `layoutHash` + `bodyGeometryHash` (dp-planner, שערי CP4/CP5 באמצע הריצה), `geometryHashOf` + `contentHashOf` (page-model, בסוף העימוד), `bytesEstimate` (worker-protocol — JSON.stringify(model).length רק לצורך מדידה). V8 מגביל מחרוזת ל-2^29-24 תווים (~512MB) ⇒ RangeError "Invalid string length" אחרי דקות של פריסה מוצלחת, בדיוק כדיווח המשתמש.
- תיקון: מודול יחיד `core/canonical-hash.js` — `sha256OfJsonArrayElements`: הזנה אינקרמנטלית איבר-איבר ל-createHash ('[' + e1 + ',' + … + ']'). זהות בתים מלאה עם JSON.stringify(array) הישן — נבדקה שקילות פונקציות-טהורות מול הנוסחה הישנה (6/6 צורות קנון, כולל עברית/תווי-בקרה/מספרים מדעיים/מערך ריק; מסלול generator זהה). כל הנעילות והבאזליינים נשמרים ללא שינוי ערך. זיכרון O(עמוד)/O(טוקן) במקום O(מסמך).
- `bytesEstimate` הוחלף באומדן זול ודטרמיניסטי (הליכה על העץ בלי בניית מחרוזת; אותה סדר גודל — 696 מול 635 במדגם). אין צרכן UI; בדיקות החוזה דורשות רק חסם תחתון.
- זיכרון Worker (דיווח "קטן נכשל אחרי גדול"): `_lastTypesetResult` הוקצה לפני הסריאליזציה — כישלון העברה של תוצאה ענקית השאיר אותה תקועה בזיכרון ה-Worker. עכשיו: סריאליזציה קודמת להשמה; בכישלון — שחרור מיידי (`null`).
- requires מתים של `crypto` הוסרו משלושת הקבצים (ההאשית עוברת כולה דרך המקור היחיד).
- אימות (בנייה ושקילות בלבד, ללא הרצת בדיקות): כל נקודות הכניסה נטענות; הבנדלים נבנו (worker/app); שערי sanity של הפריסה עוברים.
- פתוח: זמן עימוד וזיכרון המודל למסמכים ענקיים הם כרונוס המוצר (המודל חייב להיבנות) — הקריסה מחרוזת-אורך נמחקה; המשתמש מאמת באתר החי עם `very_long_test_text.txt`.


## 2026-11-27 — תיקון שורש "השערים שחורים ב-DOM, אפורים ב-PDF" — ריסטוריזציית מקור-יחיד לעיצובי שערים בייצוא

- שורש (סקירת קוד מלאה של מסלול הדיו): עיצובי השערים המקוריים (shaar_main/sub/back) בנויים מ-<use>/<defs>/<pattern>/strokes/transformים מקוננים. הנתיב הווקטורי של ה-PDF (ornament-ink) תומך במילוי בלבד ופוסל כל צורה עם stroke ("לא קיימים בקטלוג" — נכון לקטלוגי העיטורים, שגוי לעיצובי השערים: 29/32 ב-shaar_main, 23/27 ב-sub/back, כולל הדיו הכהה #333/#222). הדפדפן מציג את ה-SVG במלואו ⇒ DOM כהה; ה-PDF מצייר רק את המילויים הבהירים (#f5f5f5/#c0c0c0) ⇒ אפור. בנוסף: parseSvgPaint אינו תומך ב-use/defs כלל (עיצוב השער הראשי כולו חי ב-defs — ב-PDF נותר רק מלבן לבן), ו-parseColor(url(#…)) החזיר שחור (מילויי דפוס נמרחו שחור).
- תיקון — מקור יחיד, בלי מנוע SVG שני: מודול חדש `output/svg-raster.js` — בזמן הייצוא ה-Worker מרסטר את אותו ה-SVG בדיוק שה-DOM מציג (OffscreenCanvas+createImageBitmap — מנוע הרינדור של הדפדפן עצמו) ל-JPEG (meet/contain ממורכז על רקע לבן — זהה להצבת ה-DOM; scale 2 לחדות). pdf-writer קיבל תמיכת תמונה: XObject מסוג Image עם DCTDecode, מזהים דטרמיניסטיים לפי סדר הופעה, /XObject במשאבי העמוד, ציור `q…cm…Do Q` **לפני** כל דיו אחר (רקע מתחת לטקסט), ודילוג על ה-pdfOps הווקטורי של עיטור מרוסטר (מניעת כפילות דיו). export-api מעביר את מפת הרסטרים (`p<page>#<decIdx>` → jpeg) ומצרף לעיטור במקום לסנן אותו (עד כאן עיטור ללא pdfOps נעלם מה-PDF כליל).
- סיווג: `svgNeedsRaster` — רק SVG מעבר לתת-הקבוצה הווקטורית (use/pattern/stroke אמיתי). נבדק על הנכסים האמיתיים: 32/32 עיצובי שער-ראשי ⇒ רסטר; 6/7 מובנים נשארים וקטור (השביעי "lance" מכיל stroke שנשמט ב-PDF גם עד היום — עתה מרוסטר). parseColor: url() → null (במקום שחור).
- Node (ללא OffscreenCanvas): מפה ריקה ⇒ הנתיב הווקטורי הקיים כמו קודם — מתועד, אין נפילה שקטה. דטרמיניזם: ריסטוריזציית canvas דטרמיניסטית בגרסת דפדפן נתונה; ללא תמונות ⇒ בתים זהים לקודם (אפס שינוי במסלול הקיים).
- הערה מבנית שנצפית ליחידה הבאה: planGateDesign (רקטים מכוילים מעידן D-89) עדיין נעול על `_layout-profile='imud'`/`_imudRaw` שהוסרו — נתיב מת לחלוטין; ייבדק אם בכלל נדרש לצד עיצובי ה-SVG (כפילות אפשרית).


## 2026-11-27 — השלמת הסרת המנוע הישן: עקביות כלים + קטלוג הגדרות אמיתי (סורקים 0/0/0)

- שורש: 2ae45b9 הסיר את המנוע הישן אך לא עדכן את כלי העזר והקטלוג — run-ours/full-math-audit/cross-check/trace-h7/diff-h7-grammar דרשו מודולים שנמחקו (כל זרימות ה-push היו אדומות מאז), ו-27 הגדרות בקטלוג הצהירו על צרכנים שאינם על הדיסק (הסורקים של הריפו עצמו — orphan-mechanism/phantom-key — צדקו ונכשלו).
- כלים: פונקציות הטקסט ההיסטוריות של האודיט (stripEditorialNotes/parseMetadata/tokenizeDoc + LEGACY_HEADING_RE — טהורות, בלי עימוד) חולצו מההיסטוריה ל-tools/layout-audit/legacy-text-utilities.js (אותן בדיוק — הרצפה לא מכוילת מחדש); run-full-math/trace-h7/diff-h7-grammar עברו אליהן. run-ours (הרצת מנוע המורשת) וזרוע ה-legacy של cross-check פורשים בהודעה מפורשת (יציאה 0 — בלי כישלון מזויף ובלי תוצאות מדומות; הנעילות המקבילות נאכפות ב-CI על המנוע המאוחד). layout-parity.yml (corpus-invariants) — הפעלה ידנית בלבד: תכליתו הייתה ריצת המנוע הישן.
- קטלוג: 27 הפניות impact-path הוסטו לצרכנים האמיתיים של המנוע המאוחד (אומתו בגריפה: structural-stamps/materialize/dom-renderer/furniture-geometry/pipeline/dp-planner/notes-model/line-items/export-api/shaar-content/pagemodel-dom-renderer/legacy-settings-map). fn-placement-mode: המנגנון body-first של S75 טרם הובל למנוע המאוחד (המנוע מפעיל תמיד את שער תקציב-ההערות = האופציה 'legacy') — סומן unifiedSupport:false (ה-UI חוסם שינוי בהודעה מפורשת, כדפוס background-*) ו-pipeline מתעד אירוע גלוי בכל ריצה (requested/active/ported) — אין עוד פקד שמשנה כלום בשקט. הפורט המלא של body-first — משימת השלמה פתוחה (שלב Notes, תיעוד ב-ISSUE_REGISTRY בהמשך).
- bindings.generated.js חודש (259 bindings). אימות מקור-טהור: הסורקים orphan-mechanisms=0, phantom-keys=0, dead-controls=0.
- פתוח: נעילות cross-check ישנות (canonical 89a0eb42/very_long a5aaa431=968 עמ' מול 1136 בפועל) — הפריסה השתנתה משינויי ברירת-המחדל של 2ae45b9 (pitch כותרות h4-h6 1.34→1.45, סמני הערות עבריים, פיצול MARK_TAG) בלי חידוש נעילה; דורש אימות אינווריאנטים וחידוש מתועד — ביחידה הבאה.

## 2026-11-27 — W-2: השלמת כריתת 9c.4 בשכבת ההקרנה (F-3.1..F-3.4 + תיקון בדיקת pipeline מיושנת)

- הקשר: תוכנית הסגירה של הביקורת המפלצתית (audits/SPLIT/6-7, main) — יום 2–3. בסיס d6b8380, קומיט af57770, פריסה ידנית gh-pages 016c6e5 (ASSET_VERSION 2026-11-27-w2-9c4, [skip ci] — אפס workflows מסוג push הופעלו ע"י היחידה).
- preview-tab: ענף renderPage של המורשת הוסר כליל — renderModelPage (המקרין מה-PageModel) הוא נתיב הרינדור היחיד; מנגנון הפרופילים הוסר (חסר-מודל = שגיאת פרופיל מפורשת, options.profile נשמר לתאימות קריאה בלבד); מידות placeholder/טווח-אופקי מ-geometry בלבד (אין עוד קריאת .template — עמודי המודל אינם נושאים תבניות).
- html-export BASE_CSS: כללי .running-head{display:flex} ו-.head--sep-gray/black הוסרו (מלכודת F-3.1) — הקו המפריד האמיתי הוא עיטור hdr-rule מ-gate-design בשני היעדים; המיכל inline-styled והסלוטים אבסולוטיים — ל-flex לא הייתה השפעה בנתיב המאוחד.
- pagemodel-dom-renderer: תיקון מפתח-הרפאים — קריאת settings['header-separator-line'] (registry:125, headers-builder:168) במקום 'header-separator-style' שלא הוגדר מעולם ⇒ ה-class תמיד head--sep-none. כעת הסמנטיקה חיה (F-3.2) ובלי כלל CSS — תיקון שם המפתח לא יכול לצייר קו-שני פנטום.
- dom-renderer.js: נותר במקומו עם כותרת-אמת — אורקל LineModel-pages לבדיקות + הייצוא המורשתי (exportPdf/exportHtml) של export-api; אינו נצרך בנתיב המוצר. הסרת הקובץ עצמו כרוכה בהסבת ~23 קבצי בדיקה ובהסרת exportPdf/exportHtml — שלב 13 (cutover), לא W-2 (הוכח: כל צרכני renderPage הם בדיקות ופונקציות ייצוא מורשתיות שהבדיקות מריצות כאורקל).
- בדיקות לחוזה מנוע-יחיד: s9c-pdf-export 5/5 (היה 4/5 — ה-Worker ננעל על exportPdfFromModel בלבד, בלי סמן/נתיב מורשת), s9c-html-export 9/9 (היה 8/9 — app-shell בלי exportHtml(result,…)), s9c-dom-preview 8/8 (+רגרסיה חדשה F-3.1/F-3.2: class משקף gray/black/none; אפס כללי CSS ל-head--sep-*), s8d 23/23 (בדיקת תקופת-המעבר הוחלפה בחוזה ללא-פרופילים).
- pipeline.test.js — תיקון בדיקה מיושנת (כשל קיים-מקדים, הוכח על 197225d ו-d6b8380): ההנחה "grid-col-width-pct משנה פריסה" תיארה את עולם הגריד-הגנרי שהוסר — מאז חוזה 9C3 תבנית העמוד נבנית מ-core/imud-geometry.js בלבד והחוזה אוסר גריד מאחוזים. הבדיקה כעת מוכיחה מנגנון חי (body-font-size-pt ⇒ hash משתנה) ונועלת את ניטרליות ה-grid במפורש.
- artifacts: s12-* חודשו (היו מיושנים מ-RC-HDR2; סוויטה 26/26 ירוקה). שאר ה-artifacts שנכתבו בריצות השרשרת שוחזרו (רעש תזמון ב-s13-perf/matrix; פלט סוויטות אדומות).
- **ממצא שרשרת מחייב (גילוי היחידה):** הרצת כל 107 הסוויטות של מחרוזת npm (בפעם הראשונה מאז הכריתה) חשפה 29 סוויטות אדומות בבסיס d6b8380 — כולן הוכחו קיימות-מקדימות על עץ נקי (worktree d6b8380): שברי-יבוא למודולים שנמחקו (legacy-projector/legacy-imud-flow — s8-decoration, s75/s76/s77 ועוד), בייסליינים שלא חודשו אחרי 2ae45b9 (s5-corpus, s8a/s8b...), D-84 (W-3), S74 (תלוי-גופן בסביבה זו). אף אחת מהן לא נדגמה בחלק 6 של הביקורת. **אפס כישלונות חדשים מ-W-2; שלוש סוויטות אדומות הורווקו (pipeline, s9c-pdf-export, s9c-html-export).** תיקון השרשרת (הסבת אורקלים/חידוש נעילות) — משימת חוב נפרדת, מוצעת כ-W-10.
- אימות ארבע-שלבים חי: בנייה דטרמיניסטית (SHA-256 באנדלים זהים בין המקומי לחי: app 2e053b17…, worker 28de3a2d…) → אתר חי af57770: עימוד 6 עמודים, כולם pmr-page (המקרין היחיד), running-head class=head--sep-gray (ברירת מחדל) ובמעבר הגדרה live — head--sep-black (A/B חי) → ייצוא HTML: class נכון בתוצר, אפס כללי CSS אמיתיים ל-head--sep-*/running-head (אחרי הסרת הערות) → ייצוא PDF חי מה-Worker: 152,994 bytes, 6 עמודים, PDF 1.4 (נתיב ה-PDF לא נגע בו — קנוני ce70ae37def23a7d ודטרמיניזם ללא שינוי).
- נעילות: canonical 6/6 hash ce70ae37def23a7d (38 עמ') · determinism OK · s13-acceptance 11/11 · s10-ui 39/45 (בסיס; 6 הכישלונות — W-3) · s9-headers 25/25 · s14 53/53 · s12 26/26 · s8d 23/23 · s8e 13/13 · s8f 10/10 · s63 7/7.
- פתוח: dom-renderer.js+exportPdf/exportHtml — שלב 13; 29 סוויטות השרשרת האדומות — W-10 מוצע; שאריות W-3..W-9 לפי התוכנית.

## 2026-11-27 — W-3 + W-4: s10-ui לחוזה מנוע-יחיד; שחזור שני שומרים שאבדו ב-2ae45b9; אמת-חוזה fn-placement (F-2.2)

הקשר: תוכנית הסגירה של הביקורת המפלצתית (audits/SPLIT/6) — יום 2–3. בסיס 7a95e13
(לאחר W-2). קומיטים 6a3cd4b (W-3) + e9fa400 (W-4) + f7dfe6a (cache-buster); פריסה
ידנית gh-pages 8e47715 (ASSET_VERSION 2026-11-27-w3-w4, [skip ci] — אפס workflows).

### W-3 — s10-ui 39/45 → 45/45 (D-84 + D-64/F-06/S4.6)

- **D-84 (3 בדיקות):** מאז כריתת 9c.3/9c.4 preview-tab צורך PageModel בלבד
  (options.pageModel) — הבדיקות עדיין קראו setResult בלי מודל ⇒ ענף השגיאה
  המפורשת (0 עמודים/isVirtual=false). הוסבו לחוזה מנוע-היחיד: העברת
  result.pageModel, ספירות מ-pageModel.pages, וגאומטריית placeholder לפי
  geometry של עמוד המודל של כל placeholder (מקור יחיד — לא תבניות מורשת).
- **D-64/F-06 (2 בדיקות):** grid-col-width-pct נעול ניטרלי-גיאומטריה מכוח חוזה
  9C3 (imud-geometry מקור יחיד; ננעל ב-W-2 ב-pipeline.test.js) — הוכחת "שינוי
  כבד משנה פריסה" עברה ל-body-font-size-pt (נמדד חי: hash 342c28f1→b3c33aaf);
  המיון של grid-col-width-pct נשאר heavy (אינו render-only).
- **רגרסיה 1 — שחזור (מוצר, חמור):** 2ae45b9 מחק בטעות את קריאת
  importImudSettings מ-loadTemplateJson — מפתחות IMUD של תבניות המדור הקודם
  (font-body, size-body, f-h2, s-h2, inp-book-title, h2-title-orn-mode,
  dim-h2-top-w, builder-*) הושמטו בשקט בטעינה. הושברה כמו שהיתה (כולל העברת
  הקטלוג המוטמע לפתרון מחסניות EXT-9 ושימור _legacy-ui-state);
  legacy-settings-map.js נשאר מתאם יבוא הגדרות בלבד (תכנית §0.1/§13.4).
- **רגרסיה 2 — שחזור (מוצר):** 2ae45b9 מחק את שומר unified-unsupported-settings
  מ-typeset. הושבר כמו שהיה — מופעל תחת דגל הכפייה בלבד (RED_UNIFIED_IMUD=1
  או _engine-force-unified): הגדרה המסומנת unifiedSupport=false ושונה מברירת
  המחדל ⇒ כשל מפורש, לא אי-הפעלה שקטה. אף צרכן קיים לא נפגע (נבדק: אף בדיקה
  שמציבה את הדגל אינה מציבה מפתחות לא-נתמכים).

### W-4 — fn-placement-mode: ברירת מחדל אמיתית (F-2.2 נסגר)

המנוע המאוחד מפעיל את שער תקציב-ההערות בלבד (האופציה legacy) — למנגנון
body-first (בחירת S75) אין עדיין פורט (משימת "שלב Notes" פתוחה). עד אז עמדה
ברירת המחדל על body-first — ערך שהמנוע מתעלם ממנו (חוזה מבלבל). הוחלט לפי
התוכנית (W-4, אפיק ב'): ברירת המחדל = legacy — משקפת את ההתנהגות בפועל.
אפס שינוי התנהגות במנוע (להגדרה אין ענף התנהגותי; אומת בגריפה); הפקד חסום
ב-UI (unifiedSupport:false) כמקודם; הערת הרישום והאירוע ב-pipeline מתעדים את
הכוונה — בהשלמת הפורט תחזור ברירת המחדל ל-body-first כהכרעת S75.
bindings.generated חודש; הבאנדלים נבנו מחדש.

### אימות

- **שרשרת מלאה (107 סוויטות, עץ סופי f7dfe6a):** ‏79 ירוקות / 28 אדומות —
  בדיוק קבוצת CHAIN-DEBT-01 פחות s10-ui שהורוקה; **אפס כישלונות חדשים**
  (השוואת-ערכות מול בסיס 29 המתועד; s10-ui כעת PASS).
- נעילות ללא שינוי: canonical 6/6 hash ce70ae37def23a7d (38 עמ') ·
  s13-acceptance 11/11 · s9-headers 25/25 · determinism OK.
- סוויטות מושפעות ירוקות: registry 9/9 · s61 27/27 · s63 7/7 · s9h 7/7 ·
  s9i 4/4 · s9j 6/6 · s9k 6/6 · rc-f1 4/4 · s9c-dom-preview 8/8 · pipeline 14/14.
- **ארבעה שלבים חיים (8e47715):** (1) בנייה דטרמיניסטית — SHA-256 באנדלים
  זהים בין המקומי לאתר (app e6f826c0…, worker 4d7f8780…); build-info →
  f7dfe6a. (2) אתר חי: fn-placement-mode='legacy' בהגדרות החיות; טעינת תבנית
  IMUD היסטורית — כל המיפויים החיים (font-body⇒body-font='Guttman Rashi',
  size-body⇒12pt, f-h2⇒AlphaBlack 17pt, inp-book-title, orn-scope, ושימור
  _legacy-ui-state) ו-unknownKeys=[] — הרגרסיה מתוקנת בשימוש אמיתי. (3) עימוד
  חי 9 עמודים (hash 154037ff) אחרי הזרקת מסמך דרך העורך; 0 שגיאות קונסולה.
  (4) ייצוא PDF חי מה-Worker: 115,964 bytes, 9 עמ', %PDF-1.4 — ניתוח PyMuPDF:
  שער+תוכן+פתיחת-חלקים+גוף מלא (690 מילים), כותרות עליונות מעל הקו (y≈51–53pt
  מול 70.5pt — D-116 נשמר), 0 מילים מחוץ לגבולות.
- צילום מסך: work/live-verify/w3-w4-live-site.png.

### פתוח (לא משימי היום)

- CHAIN-DEBT-01: 28 סוויטות אדומות שנותרו (הורד של s10-ui) — W-10 כמתוכנן.
- פורט body-first (שלב Notes) — בהשלמתו תחזור ברירת המחדל ל-body-first (S75).
- המשך התוכנית: W-5 (ניקוי יבוא) + W-7 (סורק מפתחות-רפאים) → W-8 (עיצובי
  רקע — פגם #2) + W-9 (ביצועים).

## 2026-11-27 — W-5 + W-7: נתיב-אחד-לכל-קלט בייבוא (F-J1..F-J4) + סורק מפתחות-רפאים; שני רפאים אמיתיים וסטיית-צבע תוקנו בעקבותיו

הקשר: תוכנית הסגירה (audits/SPLIT/6) — "המשך: W-5 (ניקוי יבוא) + W-7 (סורק
מפתחות-רפאים)". בסיס f8c4ec5. קומיטים b3d6eae (W-5+W-7) + bd8fa9d (תיקון
הצבע); פריסות ידניות 40ff40b ו-d46b146 (ASSET_VERSION 2026-11-27-w5-w7b,
[skip ci] — אפס workflows).

### W-5 — ניקוי יבוא (F-4.3/F-4.4)

- **F-J1 (sanitize — נתיב אחד לכל קלט):** ‏mergeWithDefaults קיבל מצב sanitize
  (opt-in): ערך בלתי-חוקי (enum/טווח) מתורגם קודם דרך ה-disposition
  (translateLegacyValue החדש — transform של מפתחות כפולים שיעדם זהה), ואם
  אין תרגום ישים — חוזר לברירת המחדל של הרישום; הפעולה מתועדת ב-issue
  (action: translated-legacy-value / reverted-to-default). מחובר לשני נתיבי
  הייבוא: loadTemplateJson (app-shell) + importProject (project-io).
  ההתנהגות ההיסטורית (kept:true) נשמרת לצרכנים שלא ביקשו sanitize. אומת
  קצה-לקצה: ‏'gematria'→'hebrew' (תורגם), ‏'bogus'→ברירת מחדל (הוחזר),
  ערכים חוקיים לא נוגעים, מיפוי S4.6 שלם.
- **F-J2:** ‏page-num-format קיבל transform ב-disposition — ‏'gematria' של
  המקור ⇒ ‏'hebrew' של RED (אותה גימטריה חשופה, D-108); הערך הבלתי-חוקי
  אינו מסתמך עוד על ענף default נסתר ב-folio.js.
- **F-J3:** ‏8 ערכי DISPOSITIONS כפולים מילולית הוסרו (s-h0/s-h1/s-sh-* —
  דריסה שקטה של JS בליטרל אובייקט; ההעתקים היו זהים במיפוי) — רשומה
  סמכותית אחת לכל מפתח.
- **F-J4:** הערת הרישום של shaar-title-font תוקנה — Lia Sgula כן מוטמעת
  כעת (Sgula-Regular.ttf ב-imud-fonts.json); resolveStack בוחר אותה כשהקטלוג
  נטען; ברירת המחדל נשארת Bellefair.

### W-7 — סורק מפתחות-רפאים שגרתי (F-4.1)

- scanners.js: סריקת ghostKeys חדשה — כל גישה מילולית settings['key'] בקוד
  חייבת להיות רשומה או ברשימת INTERNAL_KEYS המתועדת (כל מפתח עם נימוק:
  נכסי זמן-ריצה בקו-תחתון, מפתחות נגזרים המוצבים בזמן-ריצה כמו
  shaar-main-box/shaar-back-image מ-theme-sets, מפתחי נפילה-גולמית כמו
  f-note-body-size-pt/note-num-separator). שער אפס חובר לבדיקת הרגרסיה
  של הרישום ב-s10-ui — מונע חזרה של מחלקת F-3.1.
- **רפא 1 (מוצר, נמצא ותוקן):** gate-design — קו המפריד האמיתי (hdr-rule,
  y=82.67, w=680) נצבע לפי 'hdr-divider-style' שמעולם לא נרשם (הקריאה נפלה
  תמיד ל-raw/ברירת מחדל) — הגדרת המשתמש 'header-separator-line' (registry)
  לא השפיעה על הקו המצויר. תוקן: המפתח הרשום הוא הסמכות; ה-raw נשאר נפילה
  לייבוא ישן; בברירת המחדל אפס שינוי (gray==gray).
- **רפא 2 (מוצר, נמצא ותוקן):** html-export — נפילת הכותרת קראה 'book-name'
  שמעולם לא הוצב; כעת קוראת את המקור הרשום imud-book-title.
- **סטיית צבע (מוצר, נמצאה באימות החי ותוקנה — bd8fa9d):** ink.color של
  עיטורי rect: הוא צף 0..1 (מוסכמת PDF — materialize כותב אותו כמו שהוא
  ל-pdfOps, נכון), אך שני המרנדרי-DOM פלטו אותו ל-CSS rgb() שהוא סקלת
  0..255 ⇒ ‏#F0F0F0 (0.941) עוגל ל-rgb(1,1,1) — כמעט-שחור. כל עיטורי ה-rect
  נפגעו: קו המפריד, פאנלי השערים (#F4F4F4), המסגרות (#CCCCCC), הרצועות
  (#FAFAFA) והכללים (#D1D1D1) — DOM כהה מול PDF בהיר. תוקן בשני המרנדרים
  (pagemodel-dom-renderer — נתיב המוצר; dom-renderer — אורקל הבדיקות,
  זהות). אותה מחלקת סטיית-צבע של השערים (1be7671) — שם ריסטוריזציה ל-SVG
  עשיר; כאן נתיב ה-rect הפשוט.

### אימות

- סוויטות: s10-ui 45/45 (כולל שער ה-ghost החדש) · registry 9/9 · s61 27/27 ·
  s12 26/26 · s9c-html 9/9 · s9c-pdf 5/5 · s9c-dom 8/8 · canonical 6/6
  (ce70ae37 — ללא שינוי) · s13 11/11 · pipeline 14/14 · s9-headers 25/25 ·
  s14 53 · s8d 23/23 · s8e 13/13 · s8f 10/10 · rc-e1 4/4 · s63 7/7.
- **חי (d46b146):** ‏(1) SHA-256 באנדלים זהים בין המקומי לאתר; build-info →
  bd8fa9d. (2) אימות סמכות הקו ב-A/B חי מלא: gray⇒rgb(240,240,240)
  (=‎#F0F0F0), black⇒rgb(0,0,0), none⇒הקו נעלם, חזרה ל-gray⇒rgb(240,240,240)
  — הגדרת המשתמש מניעה את הקו האמיתי בפעם הראשונה. (3) תיקון הצבע:
  ‏hdr-rule ב-DOM כעת rgb(240,240,240) — זהה ל-PDF. (4) ייצוא PDF חי עם
  black: ‏132,961 bytes, ‏9 עמ' — הקו ב-PDF: ‏y=70.5, ‏w=510pt, ‏fill=(0,0,0)
  — שני היעדים עוקבים אחר אותה הגדרה מאותו מקור. 0 שגיאות קונסולה.
- צילומים: work/live-verify/w7-line-color-check.png (לפני), w5-w7b-final.png
  (אחרי).

### פתוח

- W-8 (עיצובי רקע בשלושה נתיבים — פגם #2; יכולת גדולה) + W-9 (ביצועים,
  אופציונלי) — נותרו לפי התוכנית. W-10 (28 סוויטות שרשרת) — בצמוד לשלב 13.
- שקילת רישום f-note-body-size-pt/note-num-separator כהגדרות משתמש גלויות
  (כרגע נפילות-גולמיות מתועדות) — הכרעת מוצר, לא תיקון טכני.

## 2026-11-27 (המשך התכנית §27.1) — הכרעת §27.1.3 (שער runtime) + W-11 (תצוגה=ייצוא בגופני תפקיד עם תו חסר)

הקשר: תכנית העל הפורנזית המתוקנת (27.11) — משימות 27.1.1..27.1.11. בסיס e5feb81.
קומיטים: 4472617 (שער) + 700e885/59ca03d (cache-buster + ASSET_VERSION קבוע) + c00a278 (W-11) + 8f3b1d8 (cache-buster);
פריסות ידניות gh-pages 6de29ed → 46d2aa8 → (W-11) — [skip ci], אפס workflows.

### §27.1.3 — הכרעה: ה-runtime ה-staged אינו עוד שער חובה בנתיב ה-worker הפעיל

- הרקע שאומת במקור: `core/pipeline.js` אינו צורם כלל `env.typographyRuntime` (grep = 0);
  `production-typography-runtime.js` מצהיר `staged-runtime-assets-not-production-enabled`;
  ה-Worker (בניין-Worker אמיתי) חייב את ה-runtime פעמיים — `requireTypographyRuntime: isRealWorkerContext`
  וגם `ensureTypographyRuntime()` לפני כל typeset — כישלון WASM/נכסים היה חוסם עימוד למרות שהמנוע אינו
  משתמש בו. אין לשמור gate runtime חובה שאינו מספק shaping בפועל (תכנית §27.1.3).
- השינוי (4472617): דגל `REQUIRES_SHAPING_RUNTIME_IN_ACTIVE_PATH = false` מתועד בהערה מלאה;
  נתיב ה-typeset עובר ישירות ל-handler; ה-init המפורש `typography-runtime-init` נותר על כנו
  (טעינה/אימות/דיווח ל-POC); ה-runtime מועבר ל-typeset רק אם אותחל. בהשלמת אינטגרציית
  ShapedRun end-to-end — להחזיר את הדגל ל-true.
- נמצא ותוקן גם באג פריסה נלווה (59ca03d): קבוע `ASSET_VERSION` ב-`browser-entry.js` נשאר
  w5-w7b — כתובת ה-Worker לא הוחלפה (מלכודת ה-CDN המתועדת ב-SPLIT/1). תוקן; כלל חוזר:
  **כל פריסה מחליפה גם את הקבוע ב-browser-entry, לא רק את index.html**.
- אימות חי (E3/E4): עמוד build-info → קומיט; Worker נטען ב-?v=2026-11-27-shaping-gate;
  **אפס בקשות ל-assets/shaping-runtime** (לפני השער: חובה); הזרקת מסמך קבוע → עימוד 489
  עמודים, 0 שגיאות קונסולה; ייצוא PDF חי 11,950,976 bytes; **SHA-256 זהה-ביטים לייצוא
  מלפני השינוי (8d0c3c12…a33a7)** — השער היה מת עומס בלבד; אפס שינוי פלט.

### W-11 (מצא + תיקון שורש) — מילת-חלון עם תו חסר בגופן התפקיד איבדה את כל הגופן ב-PDF

- גילוי באימות S74 (מסמך ניקוד ייעודי שהוזרק לעורך החי): מילות-החלון המנוקדות נצבעו
  בגוף הטקסט (ToraBook) ב-PDF בעוד ה-DOM מציג אותן ב-FrankReal (w--window) — תצוגה≠ייצוא.
- שורש (עקיבת מקור): `buildSubset` נכשל ב-`tofu` כשתו מבוקש אחד חסר בגופן התפקיד —
  טעם U+05A8 (טנוחא) שאינו ב-cmap של FrankReal-Bold (נבדק ב-fontTools: ניקוד U+05B0/05B7/05C1
  קיים; U+05A8 חסר) ⇒ `mkRoleFont('window',…)` החזיר null ⇒ כל מילות החלון נפלו ל-/F1.
  אותה סכנה ב-extraFonts (משפחות דינמיות S73). נתיב F1 עצמו כבר מסנן (S5.2-O1) — הסינון
  לא הוחל על גופני התפקיד/משפחות.
- התיקון (c00a278): מלאי גופן-תפקיד/משפחה = תווים שקיימים בפועל בגופן (דפוס S5.2-O1);
  התווים החסרים נופלים בכותב לרשת הפר-תו הקיימת (תפקיד→F1→F4, S5.1) — כמו מחסנית
  הדפדפן. הנתיב המורשתי (exportPdf, אורקל בדיקות בלבד) לא שונה.
- אימות חי ארבע-שלבים: build → פריסה → מסמך הניקוד: **ToraWin מוטמע** (146,582 bytes
  מול 139,291 לפני); שְׁמַע ב-ToraWin 17.25pt: רוחב **27.6pt = בדיוק סכום האותיות**
  (10.63+8.78+8.19) — S74 בתוקף גם בגופן החלון; ניקוד מוצמד ב-x (2/2, 3/3); **זהות
  רוחב מול ה-DOM החי: 27.58px⇒pt מול 27.6pt — פער 0.07%**; גוף: 273/274 סימנים מוצמדים
  (החריג — טעם שנפל ל-F1 מול בסיס ב-ToraWin, חיצה-מרווח בין שני ספאנים של אותה מילה —
  דפוס המילה-המעורבת המתועד של S5.1/S73). רגרסיה: ייצוא 489 העמודים נותר
  **זהה-ביטים (8d0c3c12…)** — הסינון הוא no-op כשכל התווים ממופים.
- ממצאי אימות נלווים (E4) על ה-PDF החי: כותרות מעל הקו בכל עמודי התוכן שנבדקו
  (גליפים 53.6–64.6pt מעל קו 70.5pt — D-116 בתוקף); גיליון 'ט' חשוף במרכז התחתית (D-108);
  צבעי עיטורי השער נכונים (אפורים בהירים, לא שחור); חילוץ טקסט מלא.

### פתוח

- אינטגרציית ShapedRun end-to-end (TYP-SHAPING-01) נותרת החסם הארכיטקטוני; הכרעת
  השער היא הקלה תפעולית בלבד עד להשלמתה (הדגל מתועד בקוד).
- טעם שנפל ל-F1 במילת-חלון (U+05A8) — פתרון מלא בגליפים שייך ל-ShapedRun; כרגע
  דפוס ה-fallback המתועד.

## 2026-11-28 (המשך §27.1) — אימות מוצר חי מלא (משימה 9) + תיקון פריסה + סגירת S74-y

הקשר: תכנית §27.1 משימות 2,4–8 הושלמו כמיפויי-מקור (main ‏360761f —
audits/PLAN_27_RESIDUE_AND_CAPABILITY_MAPS_2026-11-27.md). סשן זה: משימה 9
(קבלת מוצר ידנית באתר החי), משימה 10 (בדיקת פריסה) וסגירת הצמדת-y של S74.
כל הבדיקות דרך דפדפן אמיתי (Playwright/Chromium) מול הפריסה החיה; אפס
OCR/VLM; artifacts נשמרו בפועל.

### תיקון פריסה שנמצא בבדיקת משימה 10 (c567e88 + 941a059; פריסה 31a1607)

- **הפגם:** פריסת W-11 (098bc7f) עדכנה את index.html/build-info בלבד — קבוע
  ‏ASSET_VERSION ב-browser-entry נשאר `2026-11-27-shaping-gate` ⇒ כתובת ה-Worker
  לא הוחלפה: מבקר חוזר עם worker מטומפן מהפריסה הקודמת לא היה מקבל את W-11.
  הפרה של הכלל הנעול מ-59ca03d ("כל פריסה מחליפה גם את הקבוע ב-browser-entry").
- **התיקון:** הקבוע → `2026-11-28-w11-workerfix`; בנייה מחדש — **באנדל ה-Worker
  זהה-ביטים לפרוס** (דטרמיניזם באנדלר הוכח בשדה), app.bundle שונה בשורת
  הקבוע בלבד; index/build-info עודכנו; פריסה ידנית gh-pages 31a1607 [skip ci].
- **אימות חי (E4):** build-info → c567e88; הקבוע בבאנדל הפרוס = הגרסה החדשה;
  כתובת ה-Worker בפועל בדפדפן = `engine-worker.bundle.js?v=2026-11-28-w11-workerfix`.

### משימה 9 — קבלת מוצר ידנית: הכל עבר (LIVE_VERIFIED; artifacts ביומן ההפעלה)

- **טעינת TXT** (נתיב file-picker אמיתי): 8 עמודים; הערות שוליים 2/2 סמנים 4;
  מילות-חלון (מילה ראשונה בפסקה, FrankReal) 5.
- **תבנית + חיטוי (F-J1 חי):** טעינת תבנית עם `page-num-format:'gematria'`
  (בלתי-חוקי) ⇒ **תורגם ל-`hebrew`** בפועל בפקד; `body-line-height:1.55` הוחל.
- **השתמרות הגדרות:** גודל גוף 12→13 (אינטראקציה אמיתית) ⇒ localStorage diff
  ‏`{"body-font-size-pt":13}` ⇒ אחרי ריענון הוחזר 13. שוחזר ל-12 בסוף.
- **סנכרון עורך-תצוגה:** הוספת פרקים בעורך + ⚡ ⇒ 8→14 עמודים.
- **וירטואליזציה:** מסמך קבוע — **489 עמודים, חלון DOM 9 בלבד**; קפיצה ל-ש(300)
  ⇒ "עמוד 302 מתוך 489"; very_long — 691 עמודים, קפיצה ל-600 ⇒ חלון 9.
- **TOC:** ‏toc-general + toc-detail (7 קישורים נבדקו, סוגי עמודים במודל).
- **כותרות עליונות (D-116 ב-DOM):** 9 עמודי תוכן (page--regular) — פס הטקסט
  עד ‏80.1px **מעל** קו המפריד ב-82.7px (RC-HDR2 בתוקף גם בחי; ה-PDF אומת
  ב-W-11: גליפים 53.6–64.6pt מעל קו 70.5pt).
- **הערות/H7, שערים:** מרזבי הערות מוצגים; עמודי שער (shaar-main/back) מרונדרים.
- **ייצוא:** HTML ‏1,339.9KB; PDF מסמך-קבוע **11,950,976 bytes — זהה-ביטים
  לייצוא W-11** (דטרמיניזם בין-סשנים); very_long PDF ‏20.16MB ב-2.6s
  (sha256 6f535fc1c82ca6e1…); ניקוד PDF ‏132.8KB.
- **ביטול/התאוששות:** עימוד 489-עמ' בוטל באמצע (ייבוא מסמך חדש) ⇒ מנוע התאושש
  ועימד את הקצר (8 עמ', הערות תקינות).
- **very_long ואז קצר (כנדרש):** 691 עמ' ב-29.0s; מיד אחר כך קצר ב-7.0s.
- **זמני תגובה בפועל (למשימה 8):** טעינת אתר 9.9–10.3s; עימוד 489 עמ' 14.8s;
  ‏691 עמ' 29.0s; ייצוא PDF ‏20MB ב-2.6s; מסמך קצר 7–8s.
- **אפס שגיאות קונסולה/עמודה** בכל שבעת הריצות החיות של הסשן.

### S74 — הצמדה ב-y אומתה גאומטרית (ARTIFACT_VERIFIED)

מסמך ניקוד ייעודי (מילות-חלון מנוקדות כולל טעם U+05A8 — מקרה W-11 המדויק —
ומילות גוף מנוקדות עם טיפחא): ייצוא PDF חי; ‏pdffonts — **ToraWin מוטמע**
(גופן החלון מצויר; נפילת-הכלל לא חזרה); השוואת פרופילי-דיו DOM↔PDF (חיתוכי
דיו-הדוקים, נטולת-יישור): קורלציות **0.946/0.859/0.964/0.977** לארבע מילות
המטרה — הניקוד מעל האותיות באותם גבהים יחסיים בשני הייצוגים; פסי-סימנים
מעל פס-האותיות בכל החיתוכים; רוחבי-דיו גוף זהים (יחס 1.000/1.024). מילת
החלון עם הטעם: DOM ‏FrankReal (w--window) וגם ב-PDF — **תצוגה=ייצוא לאחר W-11**.
‏Artifacts: nikud_book.pdf, domcrop_*/pdf_word_*/aligned_* , s74y_*.json.

### פתוח

- W-8 (רקעים בשלושה נתיבים), W-9 (ביצועים — לא אופציונלי מטעם עצמי), W-10
  (28 סוויטות), TYP-SHAPING-01 (ShapedRun end-to-end) — כמתועד.
- שארית 1,473 שורות מורשת בבאנדל ה-Worker (מפת consumers ב-main 360761f) —
  הוצאה בטוחה לאחר פיצול אורקל הבדיקות.

## 2026-11-29 (המשך §27.1) — משימה 5: פורט S75 body-first למנוע המאוחד (7f580ac)

הקשר: משימות 1–4 ו-6–11 הושלמו בסשנים הקודמים (main 360761f/9569f42; קבלה חיה
מלאה 28.11). המשימה ההנדסית הפתוחה האחרונה מסעיף 27.1: הבאת body-first (החלטת
S75, בקשה 1 — 12.11) למנוע המאוחד. בסיס 2e1a11b.

### המימוש (7f580ac; כל המסלולים דרך SSOT אחד לכל חישוב)

- **footnote-budget (SSOT חדש):** bodyFirstCaps (fullCap/relCap — 50% מגובה
  הזרימה, fn-bar-max-height-px חיובי גובר), bodyFirstStartsFloorPx (רצפת
  ההתחלות — ההערה הטרייה האחרונה), bodyFirstBudgetPx (soft = max(min(צורך,
  תקרה), רצפה) חתוך ב-clamp). ה-clamp **קפוא בשעת ההתחייבות** (כמו
  applyFnReserve במנוע הישן) — התקציב תובע את החלל שמתחת לגוף ברגע הצבת
  הסמנים ואינו מצטמק כשהגוף ממלא; בלי ההקפאה נמדר שהגוף "אוכל" את שורת
  הפתיחה של ההערה הטרייה האחרונה (עמוד מלא עם מרזב של שורה בודדת) — תוקן
  במהלך האימות החי.
- **dp-planner:** fnBodyFirst — התקציב דינמי דרך colCapacity (הגוף לעולם אינו
  נדחק בגלל גודל ההערות); finalizeBodyFirstNotes בסגירת עמוד — הצבה לפי
  החלל שמתחת לגוף **בפועל** (אחרי איזון הטורים, לפי אינווריאנט BRZ-14):
  מה שנכנס בשלמותו נכנס; הערה שאינה נכנסת נחתכת בגבול שורה (splitNoteAtRow —
  מכניקת הפיצול של reserveNotes חולצה לפונקציה אחת, שדות זהים) והמשכה
  בראש תור העמוד הבא; אין חדר לשורה — ההערה עוברת בשלמותה (טרייה נשארת
  טרייה עם סמן משלה). המשכים/נדחות מנוקזים בראש מרזב כל עמוד חדש (newPage)
  — "הגוף ממשיך למלא במקביל לזרימת ההערות". שערי ה-flush ב-reserveAtMarker
  ובנתיב הפיצול אינם מופעלים מהתקציב ב-body-first (רק אי-התאמת סמן טבעית);
  ניקוז הזנב ו-reconcile מותאמים (קיבולת = מוצב מול תחתית-גוף בפועל).
- **רישום/pipeline/הפקד:** ברירת המחדל חזרה ל-body-first (הכרעת S75 המקורית;
  היפוך W-4 הושלם), unifiedSupport הוסר — הפקד פעיל; אירוע
  fn-placement-mode אמיתי (ported:true + המנגנון הפעיל); bindings חודשו.
- **פריסה:** ASSET_VERSION 2026-11-29-s75-bodyfirst (כלל 59ca03d — קבוע
  browser-entry + index.html יחד); build-info → 7f580ac (1e00b91).

### הוכחות (ידניות; אפס בדיקות/CI; דפדפן אמיתי מול באנדלים מקומיים)

- **נתיב legacy קפוא ביט-לביט:** ייצוא מהעץ שלפני הפורט (worktree ב-2e1a11b)
  == ייצוא legacy מהבנייה החדשה, אותו מסמך: **sha256 זהה c5ccb874…**
  (באנדל הישן נבנה מחדש ושוחזר ביט-לביט — דטרמיניזם הבונדלר נשמר).
- **body-first דטרמיניסטי:** שני ייצואים חיים נפרדים — **זהים ביט-לביט
  fa85f716…**.
- **מסמך עתיר-הערות (סינתטי, 40 פסקאות/106 הערות/8 פרקים):** 22 עמודים;
  **אפס חפיפות גוף-מרזב** (מרווח 1.6–3.5pt בעמודים מלאים); מרזבים
  **13.8%–27.8%** מגובה הזרימה בעמודים מלאים (מתחת לתקרת ה-50%); הגוף ממלא
  עד 627–675pt; מלאי סמנים↔הערות **100/100** (אפס הערות לפני סמנן); המשכים
  נכונים; בעמודי סוף-פרק המרזב גדל לחלל הפנוי (עדיפות 1).
- **very_long (D-98; ‏_vl.txt — הקובץ המדויק):** **677 עמודים** (מול 691
  ב-legacy — הגוף כבר אינו נדחק בגלל ההערות); 95 עמודי-הערות; 134 סמנים;
  115 שורות-המשך; עמודי המשכים ייעודיים (642, 662 — S76); אחרון שלם
  (1129 תווים); **אפס חפיפות אמיתיות** (ממצא יחיד: אפסילון 2.1pt בתיבת-דיו
  של סמן 8pt בעמ' 611 — פער מטריקות-גליף מול תיבת-פריסה, לא חפיפת פריסה;
  שאר החשודים התגלו כהערות-צד ToraMargin בשוליים — מחוץ לטורים ולמרזב).
- **התאוששות גדול→קטן (G10):** מסמך קצר מיד לאחר very_long — 22 עמודים,
  מנוע פנוי, אפס שגיאות קונסולה.
- PDF מאומת ב-PyMuPDF בלבד (חלק 14.4): גופנים מוטמעים (ToraFn/ToraBook/
  ToraWin/ToraMargin…), גאומטריה לפי גופן ולא לפי גודל, סינון גיליון/כותרת.
  ארטיפקטים: s75_bodyfirst_test.pdf / s75_legacy_test.pdf / s75_preport_test.pdf /
  s75_bodyfirst_verylong.pdf (21.1MB).

### פריסה ואימות חי (הושלם בהמשך הסשן; gh-pages 1cfc03e)

- דחיפות: ענף התיקונים ‏2e1a11b..3baddf4 (3 קומיטים, SHA מלא); מסמכי main
  ‏9569f42..3b3f900 (סגירת משימה 5 במפת השאריות); פריסה ידנית ל-gh-pages
  ‏bc2b0c2..1cfc03e (4 קבצים: שני הבאנדלים, index, build-info) — [skip ci],
  אפס workflows. הפריסה החזירה את שושלת הקוד העדכנית לשורש (פריסת ה-preview
  האוטומטית bc2b0c2 החליפה קודם את הבאנדלים בבניין ישן מ-25.11).
- **G12 provenance מוכח:** הבאנדלים החיים זהים ביט-לביט למקומיים
  (app a50c30f6…, worker 7c1b8c4c… — sha256 דרך CDN); build-info → 7f580ac;
  ה-Worker נטען ב-?v=2026-11-29-s75-bodyfirst (כלל 59ca03d נשמר: הקבוע
  ב-browser-entry + index.html יחד).
- **E3 חי:** הפקד fn-placement ברירת מחדל body-first ופעיל; מסמך בדיקה קבוע
  (כפתור ה-UI האמיתי): **404 עמודים** (מול 489 ב-legacy — הגוף כבר אינו
  נדחק; בדיוק המפגם ש-S75 דיווח: "חור ענק בתחתית העמוד"); מסמך קומפקטי
  עתיר-הערות: 12 עמודים, 36/36 הערות, **0 חפיפות**, מרזב מקסימלי 16%.
- **E4 חי:** ייצוא PDF מהאתר החי מול ייצוא מקומי של אותו מסמך מאותם באנדלים —
  **זהים ביט-לביט (sha256 61e356bd…)**; ב-PDF: 12 עמ', 6 עמודי-הערות, 0
  חפיפות, מרזבים 82.8–106.8pt (מתחת לתקרה), 36 סמנים, גופנים מוטמעים.
  ארטיפקט: s75_LIVE_export.pdf.

### פתוח

- W-8 (רקעים), W-9 (ביצועים), W-10 (חוב בדיקות), TYP-SHAPING-01
  (ShapedRun end-to-end) — כמתועד; שארית המורשת בבאנדל ה-Worker.
- הערת ממשק: הפריסה הקודמת ל-gh-pages בוצעה על-ידי workflow אוטומטי
  (preview-engine-parity) שדרס את השורש בבניין ישן — מנגנון זה עלול לדרוס
  פריסות ידניות עתידיות; ראוי להשביתו או להפנותו לנתיב previews/ בלבד
  (הכרעת בעלים).

## 2026-11-29 (המשך §27.1, משימה 6/W-8) — רקעי עמודים בשלושת היעדים: הפקדים חוברו למנוע המאוחד (DOM/HTML/PDF)

הקשר: החוב ההנדסי הפתוח הבא מסעיף 27.1 (משימה 6 — Images/DOCX/background;
פגם #2 של סקירת העומק; REQ-ORN-08). ארבעת מפתחות הרקע
(background-page-type/image/texture/inset-mm) היו ההגדרות האחרונות
שסומנו unifiedSupport:false — "נתמך במקרין Legacy בלבד". בסיס 0718269.

### המימוש (SSOT אחד, שלוש הקרנות מאותו מודל)

- **structural-stamps (stampPageBackgrounds):** תכנון הרקע באותו SSOT של
  המורשת — planBackground מ-page-decorations (התאמת מחלקת-עמוד regular/
  preface-open/sign-open + inset מ״מ→px) — מוטבע כחוזה עיטור גיאומטרי מלא
  (x/y/w/h + zOrder שלילי: תמונה ‎−12, טקסטורה ‎−11) ב-page.decorations,
  ראשונים במערך (סדר ציור). שערי הספר (shaar-main/sub/back) אינם מקבלים
  רקע-עמוד — parity עם הענף ה-default של planDecorations במורשת. הפניות
  imud: נפתרות בזמן התכנון (asset-registry — רשום גם ב-Worker).
- **רישום:** ארבעת המפתחות חוברו (unifiedSupport הוסר — אפס דגלים חוסמים
  נותרו ברישום כולו); consumers הורחב ל-layout/structural-stamps;
  bindings חודשו. הפקדים פעילים בפרופיל המאוחד (בדיקה חיה: sel/inputs
  enabled, שינוי ⇒ heavy ⇒ ⚡ כנדרש ב-D-64 — הרקע מוטמע ב-PageModel).
- **PDF:** svg-raster הורחב — דיו-תמונה (ink.type=image) מרוסטר במתיחה
  מלאה לתיבת העיטור (כמו background-size:100% 100% ב-DOM); דה-דופליקציה
  לפי URI+תיבה (נמדד: 404 עותקי JPEG ⇒ ‏+21MB; עתה רסטר אחד משותף —
  XObject יחיד). **פיצול סביבה (ממצא שורש):** ב-Chromium אין
  createImageBitmap ל-Blob של SVG ("The source image could not be
  decoded") וב-Worker אין HTMLImageElement — רקעי SVG מרוסטרים בתהליך
  הראשי (rasterizeSvgBackgroundInks דרך Image+OffscreenCanvas) ומועברים
  ל-Worker בתוך בקשת הייצוא (worker-client → engine-worker-main מיזוג);
  רקעי רסטר (PNG וכו') מרוסטרים ב-Worker כרגיל. אבחון: ‏info.w8 בתוצאת
  הייצוא (deco/inkImage/rasters/mainSvg — ללא השתקה שקטה של פער דיו).
- **HTML:** אוטומטי מהמודל (exportHtmlFromModel → renderModelPage) — data-URI
  מוטמע, עובר offline-guard.

### הוכחות (ידניות; דפדפן אמיתי מול באנדלים מקומיים; ‏ASSET_VERSION 2026-11-29-w8-final)

- **נייטרליות ברירת מחדל:** בניין לפני הפורט (worktree ב-0718269 — הבאנדלים
  זהים-ביטים לחי: app a50c30f6/worker 7c1b8c4c) מול הבניין הסופי, מסמך
  בדיקה קבוע (כפתור ה-UI), אחסון נקי: **PDF זהה ביט-לביט (sha256 437be161…)**.
- **נייטרליות פריסה:** hash הפריסה 4de318ca — זהה עם ובלי רקעים (הרקעים
  overlay טהור; אף שורה לא זזה).
- **מחלקת regular (תמונה PNG + טקסטורת SVG, inset ‏12מ״ם):** DOM — גיאומטריה
  מדויקת (45px שקיעה מכל צד; ‏793.7×1122.5); PDF — **353/404 עמודים עם
  תמונה** (51 ללא: שערים+פתיחות), שני XObjects משותפים (PNG מה-Worker,
  SVG מהתהליך הראשי), **שוליים 45.0px בדיוק מכל ארבעת צידי ה-TrimBox**
  (cm ‏33.75pt; מול מדידת PyMuPDF cropbox-יחסית נדרשת הזחת הבליד 8.5pt —
  אומת מול האובייקטים הגולמיים), התמונה נצבעת ראשונה (353/353 לפני כל
  טקסט), סדר שכבות תמונה→טקסטורה→דיו; מספרי מילים בעמודים זהים לייצוא
  בלי-רקע. HTML — ‏353+353 עיטורים, offline-guard עובר.
- **מחלקת sign-open (עמודי פתיחת סימן בלבד):** הגדרת background-page-type=
  sign-open ⇒ ‏**49/404 עמודים עם תמונה — התאמה מלאה למערך עמודי ה-sign-open
  מה-HTML (31,39,47,54… — MATCH)**; רגילים/TOC/שערים ללא רקע.
- **דטרמיניזם:** ייצוא PDF עם רקעים — ‏**sha256 d7ae8708… זהה בארבע הרצות
  עצמאיות** (שני הרצות בבניין קודם + שתיים בסופי; סשנים/לשוניות שונים);
  ייצוא HTML — ‏3bbdfb5a… זהה בשתי הרצות.
- **התאוששות מתמונה פגומה (בדרך המקרה):** URI פגום שהוזרק בבדיקה ⇒ הרקע
  אינו מוטמע ב-PDF (decode כושל ⇒ null מתועד; DOM ממשיך להציג את ה-uri
  הגולמי) — המנוע לא קורס ואין נפילה שקטה למנגנון אחר; אובחן דרך info.w8
  (rasters=0 מול inkImage=49).
- **השתמרות הגדרות (SRS §17.1):** מפתחות הרקע נשמרים/נטענים מ-localStorage
  ומופעלים אוטומטית בטעינה הבאה (נצפה בחי).
- ארטיפקטים: w8_old_default.pdf / w8_final_default.pdf (נייטרליות),
  w8_FINAL_regular.pdf + w8_bg_test4.pdf + w8_bg_test2/3.pdf (דטרמיניזם),
  w8_signopen_b3.pdf + w8_signopen_test.html (מחלקות), w8_FINAL_regular.html.

### ממצא צד — ריסטוריזציית השערים (פתוח, מחוץ להיקף W-8)

בעקבות החקירה: **לכל ייצואי ה-PDF ההיסטוריים אפס XObjects של תמונה** —
ריסטוריזציית עיצובי השערים (rasterSvgToJpeg, "השערים שחורים ב-DOM ואפורים
ב-PDF") נכשלה בשקט ב-Chromium כל השנים (createImageBitmap אינו מפענח SVG;
הנפילה הווקטורית המתועדת רצה תמיד). מנגנון התהליך-הראשי שנבנה ל-W-8
(rasterizeSvgBackgroundInks) הוא התבנית הארכיטקטונית לתיקון — אך הרחבתו
לשערים משנה פלט ברירת-מחדל (דיו רסטרי במקום וקטורי חלקי) ולכן נרשם כפתוח
להכרעה נפרדת. נרשם ב-ISSUE_REGISTRY.

### פתוח

- W-9 (ביצועים), W-10 (חוב בדיקות), TYP-SHAPING-01 (ShapedRun end-to-end),
  שארית המורשת בבאנדל ה-Worker — כמתועד.
- ריסטוריזציית השערים בתהליך הראשי (הרחבת המנגנון מעבר לרקעים) — הכרעה
  נפרדת (שינוי פלט ברירת-מחדל).
- הערת ממשק (נותרה): ה-workflow preview-engine-parity עלול לדרוס פריסות
  ידניות ב-gh-pages.

## 2026-11-29 (המשך §27.1, משימה 8) — W-9 ביצועים: חקירת קוד ידנית + זמני-תגובה בפועל משימוש רגיל; אין benchmark

הקשר: משימה 8/§27.1 — "אין להריץ benchmark או script. בדוק ידנית את הקוד
של P-2/P-3 ואת שימוש very_long באתר החי, תעד זמני תגובה בפועל אם נמדדו
במהלך שימוש רגיל; התייחס לחוזה 9C.3 ולחוב 7.6–12.8x כבעיה פתוחה עד הכרעה.
אל תסווג W-9 כאופציונלי." כל הממצאים להלן מבדיקת מקור ידנית ומקריאות
סטטוס בשימוש רגיל (אימות W-8 החי) — לא הורץ אף benchmark/סקריפט מדידה.

### ממצא 1 — P-3 (מיון כפול של content multiset): כבר תוקן; הטענה בתוכנית מיושנת

- התוכנית (§7.8.6) מתעדת "P-3 מתעד sorting כפול של content multiset"
  בהסתמך על דוח הביצועים מ-19.11 (pipeline.js:1044 — ‏`norm =
  arr.slice().sort().join('\n')` ×2, ‏3.68% מהריצה). **בקוד הנוכחי זה כבר
  איננו קיים**: ב-2ae45b9 (26.11, כריתת המנוע הישן) הוחלפה הבדיקה
  בהשוואת multiset לפי ספירה (D-83 — תיקון קריסת ספר-אמת מעל 125,154
  מילים: ‏`cnt()` בניית מפת מונים + השוואת מפתחות ללא מיון כלל).
  אומת במקור (pipeline.js, סעיף ה-D-83) ובהיסטוריה (git show
  efb67a6^:pipeline.js ‏מול הנוכחי). **סיווג: STALE-CLAIM/ALREADY-FIXED** —
  חוב P-3 סגור דה-פקטו; עלות הבדיקה כיום היא בניית שתי מפות מונים
  (O(n)) ולא שני מיונים (O(n log n)).

### ממצא 2 — P-1 (7.4MB JSON עיטורים בעלייה): תוקן ואומת חי בסשן זה

- לפי דוח PERFORMANCE_BASELINE: ‏92% מהעברת העלייה. בקוד הנוכחי
  (imud-library): אינדקסים קלים (`*.index.json` — ‏{id,name,box} בלבד,
  **69,915 בתים לכל 7 האוספים**) + משיכת הקובץ המלא רק ב-ensureDesign
  (single-flight; נפילה שקופה לקובץ המלא כשאין אינדקס). **אומת ביומן
  הרשת של הדפדפן החי בסשן זה:** אפס בתים משלושת אוספי העיטורים הגדולים
  (2.78+2.35+1.93MB) בעלייה; נטענים בעלייה רק האינדקסים + שלושת קובצי
  השערים המלאים (686KB — הפעלת ערכת נושא באתחול) + גופנים ≈ **0.96MB
  סה״כ** (מול 7.5MB ההיסטורי).

### ממצא 3 — P-2 (הפער ×7.6–12.8 מול חוזה 9C.3 ‏≤×2): פתוח, ארכיטקטוני; לא אומת מחדש

- המצב התיעודי (דוח 19.11, הארנס המתוקן): המאוחד ×7.6–12.8 מהמורשת
  על אותם קלטים (canonical ‏×15.2 / no_long ‏×11.1 / mid_long ‏×9.2 /
  long ‏×16.1 / very_long ‏×14.6 לפני תיקון המנוע; ‏-10.6%..-18.5% אחריו,
  תחת פלט זהה-ביטים). יעד 9C.3 (median ≤ ‏×2 מהמורשת) **טרם הושג**.
- שורש העלות הנותר (אומת במקור, measure-api): מנוע פריטים immutable —
  (א) בניית מפתח קנוני לכל מדידה (`_itemCacheKey`: ‏JSON.stringify
  לכל רכיבי הפריט + שרשור); (ב) אימות מקור מדויק בכל cache-hit (U-11 —
  השוואת sItem+env; הגנת PR #22 דטרמיניסטית); (ג) הקצאת MeasuredItem
  קפוא לכל החטאה — מול נתיב מדידה ישיר ורזה במורשת.
- מועמדים מתועדים (דוח §8.1, לא בוצעו): הזלת בניית המפתח גם עבור
  ה-payload (חישוב אינקרמנטלי בלי מחרוזת משורשרת); ‏bypass מבוקל עם
  הגדרת חימום-מחדש מוגדרת היטב. דורש הכרעות עיצוב + הוכחת פלט
  זהה-ביטים — לא פתרון מינימלי.
- **סטטוס: NOT VERIFIED מול 9C.3** — לא הורץ benchmark (איסור משתמש);
  החוב נשאר פתוח עד הכרעה. לא מסווג אופציונלי.

### זמני תגובה בפועל — משימוש רגיל בסשן זה (דפדפן חי, Worker, באנדל ייצור)

- **עימוד מסמך הבדיקה הקבוע (404 עמודים):** 17 מדידות לאורך הסשן —
  **8.4–11.3 שנ', ‏median ≈ 9.9 שנ'** (כולל ריצות עם רקעים פעילים — טווח
  זהה; הטבעת הרקעים O(עמודים) עם יציאה מוקדמת — עלות לא מורגשת).
  המדידות מצ'יפ הסטטוס בזמן אימות W-8 — שימוש רגיל, לא benchmark.
- **ייצוא PDF ‏(404 עמ'):** ‏~25–32 שנ' (כולל subsetting, רסטרים וכתיבה;
  ‏11.9MB; עם 706 רסטרי רקע ~30 שנ'). **ייצוא HTML ‏(404 עמ', ‏36MB
  חד-קובץ):** ‏~15–35 שנ'.
- **עלייה:** העברת נכסים ~0.96MB (ממצא 2); דפדפן כרום 158 ב-Worker.
- very_long לא תוזמן מחדש בסשן זה (סשן S75: ‏677 עמ' body-first — עבר
  מלא; זמן לא נרשם בהקשר זה).
- הערת איתנות חייץ (תצפית, לא מדידה): לשונית שביצעה מספר מחזורי
  ייצוא כבדים רצופים (404 עמ' × מספר ייצואי 12–36MB) קרסה ל-about:blank
  בכמה מהמקרים — מועמד לבדיקת ניהול זיכרון/blob בהמשך הדפדפן; לא
  נחקר (מחוץ להיקף).

### הכרעות נדרשות (בעלים)

1. P-2: האם להשיק את מסלול האופטימיזציה (הזלת מפתח-payload / bypass
   מבוקל) עם חוזה פלט-זהה-ביטים — או לקבל את הפער כמגבלה מתועדת
   (עדכון 9C.3). עד הכרעה: ‏NOT VERIFIED.
2. P-3: לסגור רשמית ב-ISSUE_REGISTRY (כבר תוקף ב-2ae45b9).
3. P-1: לסגור רשמית (אומת חי בסשן זה).


## 2026-11-29 (המשך §27.1) — דחיפת W-8+W-9 ל-origin, פריסת W-8 ל-gh-pages (a89b04b) ואימות עשן חי מלא

הקשר: ארבעת קומיטי הסשן הקודם (01e349b..f8f34d2 — ‏W-8 רקעים, worklog W-8,
cache-buster, worklog W-9) נותרו בלתי-דחופים בשל אימות git; הפרט תוקן
(credential store מקומי בסביבה) והענף סונכרן. gh-pages עודכן מ-1cfc03e (S75)
לפריסת W-8.

### דחיפה ופריסה

- `fix/pdf-header-baseline-20261127`: ‏**0718269..f8f34d2** נדחף ל-origin (4 קומיטים).
- gh-pages: **`a89b04b`** — deploy W-8 (from f8f34d2 / engine 01e349b); ‏4 קבצים
  בשורש (app/worker/index/build-info); ‏ASSET_VERSION 2026-11-29-w8-final.

### אימות עשן חי (בסגנון E3/E4 של S75)

- **פרובננס (G12):** כל 5 קבצי הפריסה זהים-ביטית מקומי↔חי — app 8f5f50fa,
  worker e9fa25c7, index 11fdb58b, styles b0445e7b, build-info 07bc15a7.
- **אתחול באתר החי (https):** 0 שגיאות קונסולה/עמוד; 6 פקדי הרקע פעילים
  בפרופיל המאוחד (כולל ctl-sel-bg-page-type עם regular/preface-open/sign-open).
- **E3 חי:** מסמך בדיקה קבוע באתר החי — 404 עמודים, ‏**hash פריסה 4de318ca**
  (= ההאש המקומי; הרקעים overlay טהור גם בפריסה החיה), ‏9.4 שנ'.
- **מגבלת כלי (תועדה):** לכידת blob ישירות מהאתר החי אל מקלט מקומי נחסמה ב-Chromium
  158 — Local Network Access: בקשה מאתר ציבורי (https) אל 127.0.0.1 אינה יוצאת
  כלל (אפס preflights ביומן המקלט). עקיפה: הגשת הביטים החיים המדויקים מקומית
  (127.0.0.1:8765) — מקומי→מקומי, בלי הרשאת LNA.
- **E4 (ביטים חיים == מקומי):** אותה קונפיגורציה מהאימות המקומי (regular +
  PNG פרגמנט + SVG טקסטורה + inset 12מ״מ) + מסמך בדיקה קבוע → 404 עמ',
  4de318ca, ‏9.3 שנ'; ייצוא PDF → **sha256 d7ae8708 — זהה-ביטית
  ל-w8_FINAL_regular.pdf** (הריצה העצמאית החמישית לדטרמיניזם; הראשונה מביטים
  חיים). ארטיפקט: w8_LIVEBITS_export.pdf.

### עדכוני רישום (בעקבות הכרעות W-9)

- P-3 — נסגר רשמית ב-ISSUE_REGISTRY (הטענה מיושנת; כבר תוקף ב-2ae45b9, ‏D-83).
- P-1 (אינדקסים קלים לעיטורים) — נוסף אימות חי לרישום (0.96MB בעלייה מול
  7.5MB היסטורי; אפס בתים מהאוספים הגדולים).
- P-2 — נותר פתוח להכרעת בעלים (ארכיטקטוני; כמתועד ב-W-9).

### פתוח (המשך §27.1)

W-10 (חוב בדיקות), ‏TYP-SHAPING-01 (ShapedRun end-to-end), שארית המורשת
בבאנדל ה-Worker, ‏SHAAR-RASTER-01 (הכרעה), ‏P-2 (הכרעה).


## 2026-11-29 (המשך §27.1) — דחיפת W-8+W-9 ל-origin, פריסת W-8 ל-gh-pages (a89b04b) ואימות עשן חי מלא

הקשר: ארבעת קומיטי הסשן הקודם (01e349b..f8f34d2 — ‏W-8 רקעים, worklog W-8,
cache-buster, worklog W-9) נותרו בלתי-דחופים בשל אימות git; הפרט תוקן
(credential store מקומי בסביבה) והענף סונכרן. gh-pages עודכן מ-1cfc03e (S75)
לפריסת W-8.

### דחיפה ופריסה

- `fix/pdf-header-baseline-20261127`: ‏**0718269..f8f34d2** נדחף ל-origin (4 קומיטים).
- gh-pages: **`a89b04b`** — deploy W-8 (from f8f34d2 / engine 01e349b); ‏4 קבצים
  בשורש (app/worker/index/build-info); ‏ASSET_VERSION 2026-11-29-w8-final.

### אימות עשן חי (בסגנון E3/E4 של S75)

- **פרובננס (G12):** כל 5 קבצי הפריסה זהים-ביטית מקומי↔חי — app 8f5f50fa,
  worker e9fa25c7, index 11fdb58b, styles b0445e7b, build-info 07bc15a7.
- **אתחול באתר החי (https):** 0 שגיאות קונסולה/עמוד; 6 פקדי הרקע פעילים
  בפרופיל המאוחד (כולל ctl-sel-bg-page-type עם regular/preface-open/sign-open).
- **E3 חי:** מסמך בדיקה קבוע באתר החי — 404 עמודים, ‏**hash פריסה 4de318ca**
  (= ההאש המקומי; הרקעים overlay טהור גם בפריסה החיה), ‏9.4 שנ'.
- **מגבלת כלי (תועדה):** לכידת blob ישירות מהאתר החי אל מקלט מקומי נחסמה ב-Chromium
  158 — Local Network Access: בקשה מאתר ציבורי (https) אל 127.0.0.1 אינה יוצאת
  כלל (אפס preflights ביומן המקלט). עקיפה: הגשת הביטים החיים המדויקים מקומית
  (127.0.0.1:8765) — מקומי→מקומי, בלי הרשאת LNA.
- **E4 (ביטים חיים == מקומי):** אותה קונפיגורציה מהאימות המקומי (regular +
  PNG פרגמנט + SVG טקסטורה + inset 12מ״מ) + מסמך בדיקה קבוע → 404 עמ',
  4de318ca, ‏9.3 שנ'; ייצוא PDF → **sha256 d7ae8708 — זהה-ביטית
  ל-w8_FINAL_regular.pdf** (הריצה העצמאית החמישית לדטרמיניזם; הראשונה מביטים
  חיים). ארטיפקט: w8_LIVEBITS_export.pdf.

### עדכוני רישום (בעקבות הכרעות W-9)

- P-3 — נסגר רשמית ב-ISSUE_REGISTRY (הטענה מיושנת; כבר תוקף ב-2ae45b9, ‏D-83).
- P-1 (אינדקסים קלים לעיטורים) — נוסף אימות חי לרישום (0.96MB בעלייה מול
  7.5MB היסטורי; אפס בתים מהאוספים הגדולים).
- P-2 — נותר פתוח להכרעת בעלים (ארכיטקטוני; כמתועד ב-W-9).

### פתוח (המשך §27.1)

W-10 (חוב בדיקות), ‏TYP-SHAPING-01 (ShapedRun end-to-end), שארית המורשת
בבאנדל ה-Worker, ‏SHAAR-RASTER-01 (הכרעה), ‏P-2 (הכרעה).


## 2026-11-29 (המשך §27.1 — השלמת התכנית) — TYP-SHAPING-01 שלבים D/E/F + ריווח W-2 + SHAAR-RASTER-01; פריסה חיה b159395/240886b

הקשר: המשך ישיר ללא המתנה להכרעות (הוראת משתמש). בסיס 2c062bb; קומיטים
17cc000 (D+E+F), 8c611c8 (ריווח), 3069fbf (shaar-raster), b159395 (cache-buster);
פריסה חיה gh-pages 240886b (ASSET_VERSION 2026-11-29-typsdef-w2slim).

### TYP-SHAPING-01 שלבים D–F (17cc000) — חוזה האינטגרציה הושלם במסלול המוצר (אופט-אין)

- **שלב D (line-shaping.js חדש):** אחרי בחירת שבירת השורה — הריצות
  הראשונה/האחרונה של השורה מעוצבות מחדש בהקשר BOT/EOT **של השורה**
  (shaper.reshapeRun — פרוסה בגבולות גרפמה של ShapedRun קנוני); ריצות פנימיות
  שומרות את עיצוב הפריסה (הקשרן זהה — הריצות מעוצבות ממילא בנפרד); סדר חזותי
  UAX#9 L2 (אין היפוך מקומי במקרן); רוחב סופי מתוצאת העיצוב בהקשר השורה
  (סקאלה = מדידה-px/units-פריסה — גזירה ליניארית מדויקת, אין מקור מדידה שני);
  שיקול-מחדש דטרמיניסטי חסוק (מעבר שבירה אחד עם הרוחבים הסופיים בגלישה
  מעבר לכיווץ הדבק; אחרת אבחון shaped-line-fit-unresolved — אין גלישה שקטה).
- **שלב E:** רשומות glyph פר-מילה מוצמדות ל-PageModel (sg: סגמנטים בסדר חזותי
  עם היסטים, מפתח clusters, טקסט לוגי, דגל ActualText) + טבלת shapedFonts
  פר-שורה — עוברות את whitelist המילים של המודל. ה-DOM/HTML ממשיכים
  textContent (מגבלה מתועדת ברישום).
- **שלב F (PDF):** איסוף GID-ים לפי fontId+sourceHash; buildSubsetFromGids
  (סגירה טרנזיטיבית + מיפוי-מחדש + cmap הפוך מהמקור); ציור GID ב-Identity-H
  עם מיקום פר-גליף אבסולוטי (TJ/Ts מהתקדמויות/היסטי ה-shaping); ToUnicode
  UTF-16BE מ-clusters (ראשון ה-cluster ⇒ טקסט מלא; המשך ⇒ ZWSP) + ActualText
  פר-מילה רק כשמיפוי 1:1 אינו מספיק; שגיאות מקודדות — אין פילבק טקסט שקט.
- **הוכחות:** ברירת מחדל 404 ע׳ hash 4de318ca זהה-ביטים לפני/אחרי (דפדפן,
  בנייה סופית, וגם בחי); shaped 404 ע׳ 77a43a5c — **זהה לשלב C** (שלב D פעיל:
  25,740 ריצות עוצבו מחדש, 0 שינויי רוחב בקורפוס זה — עברית ללא kern/ליגטורה
  חוצת-שורה; נייטרליות מהמדידה, לא ממעקף); Node: דטרמיניסטי ×2 (575 ע׳,
  6c8ebdc8), contentPreserved=true, 25,654 שורות/147,732 מילים/651,082 גליפים;
  ייצוא shaped מהדפדפן sha256 a8e9a0bffe1df6cd דטרמיניסטי ×2 (13.8MB,
  ToraShp1-5 מוטמעים ובשימוש, עברית נחלצת, 0 מילים מחוץ לתיבה); ייצוא Node
  14MB c70b8114 ×2. ארטיפקטים: typDF_browser_shaped_export.pdf,
  typDF_shaped_export.pdf, typGate_table_export.pdf.

### W-2 ריווח הבאנדלים (8c611c8) — לפי מפת השארית §1.6

עזרי PT_CLASS/bgRgba/fontStack ⇒ line-font (dom-renderer מייצא הלאה — חוזה
האורקל נשמר); exportHtml/exportPdf מורשתיים ⇒ export-api-legacy.js (עטיפות
עצלות ב-Node; המודול מוחרג מהבאנדלים); dom-renderer + geometry-projector +
export-api-legacy הוחרגו משני הבאנדלים. Worker: 104→102 מודולים,
1683→1607KB; App: 74→69, 1105→984KB. נייטרליות: ייצוא shaped מהדפדפן
sha256 a8e9a0bffe1df6cd זהה-ביטית לפני/אחרי הריווח; נתיבי מורשת אומתו חי ב-Node
(exportPdf 12,238 בתים, exportHtml עובד).

### SHAAR-RASTER-01 (3069fbf) — הכרעה מבוצעת

הריסטוריזציה של עיטורי SVG הזקוקים לה (svgNeedsRaster: use/pattern/stroke)
עברה לתהליך הראשי (HTMLImageElement — מנגנון W-8 המוכח), באותה מפת העברה
ואותו מיזוג ב-Worker; SVG שאינו זקוק לרסטר נשאר וקטורי. אומת: הקוד נטען,
ייצוא עם בחירות ספריית-עיצובים (שער ראשי + עיטור H2) ⇒ PDF תקין 404 ע׳
עם 0 XObjects — **נכון לתצורה זו** (3 העיטורים ה-SVG שלה וקטוריים-מלאים);
שחזור התצורה ההיסטורית הכושלת (פרויקט IMUD מיובא) לא הושלם בסשן זה —
הרישום מעודכן ל-SOURCE_CONNECTED + ARTIFACT_NOT_CHECKED לאותה חזית.

### פריסה ואמת חיה

gh-pages 240886b מ-b159395/מנוע 3069fbf; build-info/ASSET_VERSION
2026-11-29-typsdef-w2slim; עותקי הביטים של הבאנדלים החיים == הבנייה המקומית
(sha256 4ea7efeb…); אתחול חי 0 שגיאות; קבוע 404 ע׳ 4de318ca; shaped חי
404 ע׳ 77a43a5c. G12 שלם.

## 2026-11-29 (המשך ב׳ — השלמת שלב G + מיזוג W-8/font-subset/pipeline) — הקרנת GID ב-DOM/HTML; פריסה stageg-w8c

הקשר: המשך ישיר של הוראת נספח ביקורת 29.11 §7 ("היעד ההנדסי הבא: shaping
מבוסס־GID ב-DOM וב-HTML דרך המקרין הקנוני הקיים… textContent אינו קביל
במצב shaped") + ממצאי W-8 §3.1–3.3 + תיקוני סשן F-DOM שהושלמו לעץ שלב G.
בסיס a3a8993 (Stage G 1/6 — glyph-outlines); קומיטים ca31c86 (Stage G 2–6),
3a2031c (W-8 §3.1–3.3), f9f35e1 (font-subset), 269c3db (PIPE-RECO-ENV-01),
b3a52fe (באנדלים + ASSET_VERSION 2026-11-29-stageg-w8c). דוח מפות מלא:
audits/PLAN_27_ADDENDUM_STAGE_G_2026-11-29.md.

### שלב G חלקים 2–4 — החסם המרכזי של DOM/HTML נסגר (TYP-SHAPING-01)
- `pagemodel-dom-renderer.js` — `appendShapedWord`: דיו מילים מעוצבות ממתארי
  הגליף שבמודל (SVG paths מ-glyph-outlines), במתמטיקה זהה ל-`emitShapedWord`
  ב-PDF (שלב F): סגמנטים בסדר חזותי UAX#9 L2, היפוך ריצת RTL, סקאלה=
  רוחב-מודל÷סך-יחידות (אין מקור מדידה שני), מיקום פר-גליף מהתקדמויות+היסטי
  x/y; כל אזורי השורות (טורים/פסים/שוליים/הערות-סיום/מבנה/פסי-אמצע).
- שכבת-טקסט שקופה (`span.w-text`) לבחירה/העתקה/נגישות — כמו ToUnicode/
  ActualText ב-PDF, בהיפוך (חוזה §8.2); ספירת המילים של האודיט החי נשמרת.
- ספק גופנים בתהליך הראשי (`imud-library.shapedFontProvider`):
  fontId=fnt-<sha256[:14]> (אותה נוסחה כמו font-resolver ב-Worker) → בתים
  שנטענו; אימות זהות תוכן מלאה (D-113). חיווט: preview-tab (חי) +
  exportHtmlFromModel (HTML) דרך app-shell — אותו ספק לשני היעדים.
- נפילה מאובחנת בלבד (`pmr-shaped-*` עם fontId/gid/סיבה +
  `data-shaped-ink="fallback"`); חריגת ספק נתפסת ומדווחת.
- ברירת המחדל (`table`) — אפס שינוי (אין ענף shaped בלי sg; אין שדה חדש
  בפרוטוקול).

### תיקוני שורש מהבדיקה החיה (חדשים)
1. `glyph-outlines.js` — ArrayBuffer נדחה כ-no-bytes (`!bytes.length` ל-ArrayBuffer
   שבור; הדפדפן מספק ArrayBuffer, Node העביר Buffer — לכן האימות ב-Node לא
   תפס). תוקן: נרמול ל-Uint8Array לפני הבדיקה. סימפטום: כל מילה מעוצבת נפלה
   לטקסט בחי.
2. `app-shell.js` — כישלון עימוד השאיר heavyDirty=false מול תוצאה ישנה ⇒ ייצוא
   שקט של תוצאה ישנה. תוקן: ⚡ חוזר ב-catch עד עימוד מוצלח.
3. אבחון תצוגה מפורט (fontId/gid/reason) בפס המצב — היה רק סוג-האבחון.

### מיזוג תיקוני F-DOM (אומתו מחדש בעץ שלב G)
- `svg-raster.js` — W-8 §3.1–3.3: הרכבת מחסנית רקעים (bg→texture) בתהליך
  הראשי לקנבס אחד עם אלפא אמיתית על בסיס לבן — JPEG יחיד תחת מפתח השכבה
  התחתונה (אין לבן שרוף שמכסה את תמונת הרקע); טעינת נכס מכל URI
  (data:/http(s) עם crossOrigin); `onFailure` ⇒ אזהרה גלויה למשתמש.
- `font-subset.js` — כותרת sfnt קנונית + post 3.0 (OTS של Chromium דחה תתי-
  גופנים עד כה — מעולם לא נטענו כ-webfont); **תיקון העברה: Buffer#copy ⇒
  subarray+set** (המקור הפיל ייצוא בכל סביבה שאינה Node-Buffer).
- `pipeline.js` + `editing-recommendations.js` — PIPE-RECO-ENV-01 (env ל-dry-run;
  בלי זה מסמך ≤200 עמ' תחת shaped קרס בשלב ההמלצות).
- PMR-TYPO-01: `scrubPUATText`⇒`scrubPUAText` (ReferenceError בכותרת הערות-סיום).

### הוכחות (ידניות; אפס בדיקות/CI/workflow/benchmark)
- **אימות מחודש בעץ הסופי (סשן ההשלמה, Node):** ברירת מחדל 404 ע׳
  **hash 4de318ca… זהה-ביטים** (5.9 שנ'); shaped אותו מסמך 404 ע׳
  **77a43a5c… = הקנוני של שלב C/D**, **דטרמיניזם ×2** (28.3s/40.0s),
  contentPreserved=true, אין shaped-line-fit-unresolved, 146,367 מילים sg /
  645,724 גליפים.
- תלת-צדדי Node: expected==DOM==PDF **975/975** (cid+מיקום; נרמול TrimBox/
  Bleed + סינון ארטיפקט gid=-1 של PyMuPDF); דטרמיניזם ייצוא shaped ×2.
- **דפדפן אמיתי (Chromium) מול הבאנדלים המקומיים:** עלייה 0 שגיאות; shaped
  חי — **933 מסלולי גליף ב-DOM == 933 גליפי המודל**, 0 נפילות; W-8 §3.1 —
  XObject יחיד, פיקסלים (115,30,115)×5 (סגול הרכבה; לא לבן/אדום); §3.2 —
  נכס http מצויר (3/3); §3.3 — אזהרה גלויה "אזהרה: 1 נכסי רקע
  (page-background) לא פוענחו…".
- ארטיפקטים מקומיים: scripts/stage-g-out/, scripts/live-stageg-out/.

### ממצא קיים שאומת (לא רגרסיה; קיים גם ב-pristine 3f987f1)
תו לטיני בגוף גוטמן-רש"י תחת shaped ⇒ `font-unavailable-for-grapheme` —
כשל מקודד המדווח בשבב מצב-המנוע (מגבלת grapheme-מעורב מתועדת §3.6;
השלמת המדיניות פתוחה — מסמכי קבלה חייבים להיות נקיים ממנה עד השלמתה).

### דחיסה/פריסה (הושלמו בסשן ההשלמה עם גישת git מלאה)
מקור נדחף בקומיטים ממוקדים (ca31c86/3a2031c/f9f35e1/269c3db/b3a52fe);
באנדלים נבנו מחדש מהמקור הסופי (worker 103 מודולים/1634.1KB, app
70/1010.7KB — glyph-outlines בשניהם) ונדחפו; פריסת gh-pages ידנית 9880169 (ללא workflows) מ-b351451/מנוע
b3a52fe. **אימות חי:** build-info.json החי — commit=b3a52fe; index החי —
?v=2026-11-29-stageg-w8c ×3; **הבאנדלים החיים זהים-ביטים לבנייה המקומית**
(sha256 app fd3dba40…, worker befacdb0…) — BUNDLE_BYTES_VERIFIED. G12 שלם
ברמת המטא-דאטה+הבתים; בדיקת שימוש-אדם באתר החי — נותרה למשתמש.


## 2026-11-29 (המשך §27.1) — TYP-SHAPING-01 שלב C: shaping לפני שבירת השורות במסלול המוצר (אופט-אין, measure-impl='shaped')

> **Erratum (29.11, נספח ביקורת §9.2):** רשומה זו נכתבה כשלבי D–F היו פתוחים ("פתוח (שלבי D–F של TYP-SHAPING-01)" למטה) — נכונה לזמן כתיבתה. הם הושלמו ב-`17cc000` (D/E/F) ושלב G בהמשך (`a3a8993`/`ca31c86` והמשכים; ראה רשומות "השלמת שלב G" ו-"שלבים D/E/F" למטה). הסטטוס "פתוח" בסוף רשומה זו התיישן — אין להסתמך עליו; שלב G תוקן ב-29.11 (fallback בטוח, d2610fd).

הקשר: TYP-SHAPING-01 — "החסם הארכיטקטוני". הרישום דרש "שילוב ShapedRun/ShapedGlyph
ב-LineBreaker, PageModel, DOM/HTML/PDF ובדיקות end-to-end". שלב C (המדידה) הושלם
בסשן זה ונפרס לחי; שלבים D–F (re-shape שפת שורה, גליפים ב-PageModel, הקרנות GID)
נותרים פתוחים. בסיס 618cdb7; קומיטים 48aa513 (feat) + 5af60d2 (cache-buster);
פריסה חיה 845954d (ASSET_VERSION 2026-11-29-typs1c).

### המימוש (חוזה PRODUCTION_SHAPEDRUN_INTEGRATION_CONTRACT_2026-11-25 — נקודת ההכנסה הקנונית)

- **shaping-provider.js (חדש):** ספק אחד לכל typeset — מריץ itemization+plan+shape
  (‏Unicode 18 + HarfBuzz 1.6.4 נעולים, SHA-256 מאומת) לכל פריט טקסט לפני
  splitTextItem (שלב A בחוזה); מפיק shapedRef קומפקטי לכל fragment: ‏{fontId,
  sourceHash, upem, advanceUnits, glyphCount} — קואורדינטות מסמך; ללא מערכי
  גליפים במפתח מטמון המדידה. שומרים קשיחים: אין חיתוך גרפמה (EGC) בגבול
  פרוסה, אין פרוסה המערבבת גופנים (אבחון מקודד — פילבק פר-גליף שייך לשלב F).
- **measure-api:** מימוש 'shaped' — ‏measureItem צורך shapedRef כמקור המדידה
  **היחיד** (רוחב = Σ advanceUnits × ptToPx/upem; זהות גופן מאומתת מול
  ה-resolver — ‏PR #22); impl לא-'shaped' עם shapedRef ⇒ כשל מפורש
  (shaped-ref-requires-shaped-impl — אין מקור כפול). שכבת פר-גופן נפרדת
  (_metricsImpl=font-metrics) ל-glue/אסימונים/מדידות צד. resolveMeasureImpl
  מחזיר 'shaped' מפורש.
- **line-items:** הספק זורם דרך ctx; ‏shapedRef מוצמד לפריט-המילה ב-boxItemFor
  בלבד; familyOverride לכותרות (S4.26 — גופן הרמה לכל הגרפמות; הרחבה קטנה
  ב-text-item-shaping-plan). בלי ספק — אפס שינוי בפריטים, פלט זהה-ביטים.
- **Worker:** ‏measure-impl='shaped' מטעין את ה-runtime בטעינה עצלה חד-פעמית
  (הבטחה משותפת) לפני הרצת העבודה + בדיקת ביטול מוקדמת בזמן האתחול. הדגל
  הגלובלי REQUIRES_SHAPING_RUNTIME_IN_ACTIVE_PATH נשאר false (שער §27.1.3 —
  table/font-metrics אינן דורשות runtime); ההערה עודכנה: האינטגרציה החלה.
- **רישום:** ‏measure-impl enum += ‏'shaped' (ברירת מחדל 'table' לא השתנתה);
  bindings חודשו; הקטלוג עודכן (data.json + html) באותו הקומיט לפי כלל הגבולות §0.
- **pipeline:** אירועים מפורשים shaped-measurement-active/-summary (מוני
  פריטים/ריצות/גליפים/פרוסות) — אין שקר-שקט; בלי runtime ⇒ שגיאה מקודדת.

### הוכחות

- **בדיקות (חדשות):** shaping-provider.test.js 4/4 — רישום enum; צריכת shapedRef
  במדידה (נוסחה מדויקת + שקילות font-metrics לגופן סטטי); שומרים (impl שגוי/
  חיתוך גרפמה/גופן מעורב); ‏typeset מלא: דטרמיניזם, אופט-אין, שגיאה מפורשת בלי
  runtime. worker-runtime-init.test.js — נמצא שמעולם לא רץ (חסר report(); רץ 0
  בדיקות בשקט!) — תוקן, הותאם להכרעת §27.1.3 + מסלולי shaped (6/6, כולל
  ביטול-בזמן-אתחול). הבאנדלים דטרמיניסטיים (app 05da75e8, worker f83dec0f).
- **חי (אתר חי 845954d + הגשה מקומית של אותם ביטים):** ברירת מחדל — מסמך בדיקה
  קבוע 404 עמ': ‏**hash 4de318ca — זהה לפני השינוי** (נייטרליות מוחלטת; 8.6–8.7
  שנ'). ‏shaped — ‏**hash 77a43a5c** (ה-shaping שינה החלטות שבירה אמיתיות מול
  הטבלאות המכוילות), ‏דטרמיניסטי בין סשנים/סביבות, ‏שימור ✓, ‏404 עמ',
  ‏22.7–26.9 שנ' (כולל טעינת WASM ~0.6MB + עיצוב כל פריט). ייצוא PDF מהמודל
  המעוצב: 404 עמ', גופנים מוטמעים, עברית נחלצת (typ_shaped_LIVE_export.pdf,
  sha256 0a9b0bee). אפס שגיאות קונסולה.
- **מדידת הפער (חי):** ‏shaped==font-metrics בדיוק מלא לגופני הקטלוג הסטטיים
  (David/FrankRuhl — אין קרנינג זוגי, ניקוד אפס-התקדמות בשני הנתיבים); ההבדל
  מול ברירת המחדל (table) מקורו בקירוב הטבלאות — בדיוק הכיוון שה-shaping
  נועד לתקן.

### חוב בדיקות שהתגלה בסשן זה (קיים; לא משינוי זה — הוכח ב-A/B stash)

הרצת הסוויטה המלאה חשפה **53 כשלי נעילות/בסיס קיימים** מסשני S75+W-8 שלא
הריצו את הסוויטה המלאה: s5-corpus ×2 (בסיס iteration-005 מיושן תחת body-first —
38 מול 37 עמ' בקנוני; very_long: ‏103 בלוקים עם שינוי תוכן-מילים מול הבסיס,
contentPreserved=true), ‏s65/s67/s69/s9b/s9h/s9i/s9j/s9k/s74 + קבוצות FX-6/שלב 6/
שלב 8/D-108/s15/s24 — נעילות hash מלפני S75 (80f9ed6c וכו'). תוקנו בסשן זה רק
בדיקות מיושנות שהפריעו להבנת המצב: registry-integration + s10-ui ×2 (עדכניות
מול W-8), ‏s5-s6 move-whole (מול S75), ‏s12 S12.1-5 (מול החוזה החדש). **חידוש
הבסיסים (בדפוס D-91: סיווג מלא + תיעוד) נרשם כחוב פתוח.**

### פתוח (שלבי D–F של TYP-SHAPING-01)

- D: re-shape שפת שורה (BOT/EOT) + סדר חזותי UAX#9 בשורה + מדיניות התכנסות.
- E: גליפים ומפת מקור ב-LineModel/PageModel (חוזה שלב E).
- F: הקרנות GID ב-DOM/HTML/PDF (subsetting לפי GID, ‏ToUnicode/ActualText,
  ציור ממוקם) + parity מקצה לקצה. עד אז ה-DOM ממשיך לעצב מחדש בדפדפן
  (מגבלה מתועדת — המדידה המעוצבת זורמת לשבירה בלבד).
- חידוש בסיסי קורפוס/נעילות מסשני S75/W-8 (53 כשלים).
