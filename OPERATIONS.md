# מדריך הפעלה ותפעול (OPERATIONS)

## קורפוסים קנוניים (B-03, CHECKLIST שלב 0, 30.11.2026)

מקור האמת לקלטי בדיקה: **`audits/*_test_text.txt` בלבד** (אין להשתמש בעותקים שב-`tests/fixtures` — תוכן שונה; ראו P-04 במסמך המטרה V2). `ui/_vl.txt` זהה-ביטים ל-`very_long` (md5 להלן). כל דוח/אימות מצטט **SHA קוד + SHA/‏md5 קלט**:

| קובץ | md5 | בתים |
|---|---|---:|
| `audits/very_long_test_text.txt` | `1d944dcfe00114f65b26416729dd021f` | 3,403,990 |
| `audits/mid_long_test_text.txt` | `44c3ec5ab7b258a21314e1b776d69943` | 667,220 |
| `audits/no_long_test_text.txt` | `9ceb50b4d55682dd7cb8b1f5daa1f8b8` | 233,739 |
| `audits/long_test_text.txt` | `161d0e4ce43da31ec2b494d5aba84135` | 2,718,900 |

## הרצה מקומית (אופליין מלא)

```bash
cd red-build
npm install --no-save   # לא נדרשות תלויות זמן־ריצה — רק להרצת בדיקות
node ui/index.html      # פתיחת היישום (file:// — אין שרת, אין רשת)
```

היישום נפתח ישירות ממערכת הקבצים; כל הנכסים מקומיים (חבילות מופרדות: המנוע ב־Worker).


## בנייה, פריסה ו-provenance — הנוהל המחייב (T0.4, 30.11.2026; AC-D1/AC-D2)

> סעיף זה מתעד את הנוהל שבוצע בפועל מאז 29.11 (פריסות D-117..GEM-1). סעיף "בדיקות" למטה — **היסטורי** (בטל עם התכנית המאוחדת: אין הרצת בדיקות/CI).

**שרשרת הזהות המחייבת (AC-D1):** build ‏→ ‏ASSET_VERSION ‏→ ‏באנדלים ‏→ ‏build-info ‏→ ‏gh-pages ‏→ ‏אתר חי — הכל מאותו מקור.

1. **בנייה ידנית:** ‏`node tools/build-worker-bundle.js` (באנדלים: ‏`app.bundle.js` + `engine-worker.bundle.js`; מודולים נספרים ומתועדים ב-WORKLOG).
2. **ASSET_VERSION:** מחרוזת מהתאריך האמיתי של הפריסה (למשל `2026-11-30-gem1`) — מוחלפת **ביחד** ב-`browser-entry.js`‏ וב-`ui/index.html` (כלל 59ca03d; cache-buster).
3. **build-info.json:** נוצר בבנייה ממקור אמיתי (`mode: manual`, ‏`builtAt` בפועל); ‏SHA הקומיט **מושלם בקומיט עוקב (backfill)** — סדר ידוע ומתועד: קומיט הקוד ‏→ ‏בנייה ‏→ ‏קומיט deploy עם build-info שמצביע על קומיט הקוד. אין placeholder.
4. **פריסה (ידנית, בלי workflows):** ‏worktree מ-`origin/gh-pages` ‏→ ‏העתקת הקבצים שהשתנו בלבד (`index.html`, ‏`app.bundle.js`, ‏`engine-worker.bundle.js`, ‏`build-info.json`; קבצים זהים-ביטים לא נוגעים — נבדקים ב-md5 לפני) ‏→ ‏קומיט `deploy: … [skip ci]` ‏→ ‏push.
5. **אימות חי (AC-D2):** מהאתר החי — sha256/md5 של שני הבאנדלים **זהים-ביטים לבנייה המקומית** (BUNDLE_BYTES_VERIFIED); ‏build-info מהאתר = קומיט המקור; ‏`_vl.txt` זהה; שימוש חי בדפדפן (עימוד, ייצוא, אימות תוכן) — מתועד ב-WORKLOG עם ראיות E3/E4.
6. **דוח:** כל פריסה נרשמת ב-WORKLOG (ענף+SHA · מה נבנה · מה נפתח ידנית · אימות בייטים · פתוח).


## בדיקות
## בדיקות — **[היסטורי: בטל תחת התכנית המאוחדת — אין הרצת בדיקות/CI]**
```bash
npm test                # השרשרת המלאה — 305 בדיקות ב־15 קבצים
npm run test:unit       # parser + typography
npm run test:settings   # חוזה הרישום + סורקים (dead-control=0)
npm run test:e2e        # צינור + S7 + S8 + S9
npm run test:ui         # שער S10 (37)
npm run test:extensions # שער S11 (50)
npm run test:export     # שער S12 (24)
npm run test:acceptance # שער S13 (מטריצה/דטרמיניזם/ביצועים + אבטחה/נגישות)
npm run test:determinism# hash ברירת מחדל נעול (75b8c605…)
npm run test:scan       # סריקת F-06 (עימוד אוטומטי מבקרות) — artifact בtests/artifacts
```

## דוחות וארטיפקטים

כל הארטיפקטים נשמרים ב־`red-build/tests/artifacts/`:
`s10-callgraph.json` (סריקת F-06) · `s12-parity.json` (parity מודל↔רסטר) ·
`s12-linebreak-equality.json` (שקילות שבירות A↔B) · `s12-font-subset.json` (מצמום) ·
`s12-pdf-outline.json` (סימניות) · `s12-canonical.pdf` (ה־PDF הקנוני) ·
`s13-matrix-report.json` (מטריצת 6×3) · `s13-trigger-accounting.json` · `s13-perf.json`.

## CI

`.github/workflows/ci.yml` מריץ את השרשרת בכל push. מדיניות: להפעיל, למסור קישורים,
לא להמתין — המשתמש יודיע על סיום; אז סוקרים logs+artifacts (כלל 0.1.5).

## הצלבה שיטתית מקומי↔CI↔חי (**S71**)

`node tools/cross-check.js` — אותה פקודה מקומית וב-CI (step ייעודי ב-ci.yml):

- **קורפוסים מול נעילות** (`tools/cross-check-locks.json`): קנוני DP (80f9ed6c),
  very_long DP (77d5d5d3 — נעילת S72), very_long מורשת — דרך הפעלת run-ours הזהה
  ל-workflow corpus-invariants. חריגה מנעילה = יציאה 1 (שער, לא תיעוד).
- **באנדלים**: sha256 של app/engine-worker — בסיס להשוואת החי.
- `--live <URL>`: מושך את הבאנדלים הפרוסים מהאתר ומשווה מול המקומי
  (משלים את gh-pages-audit שמריץ אודיט חי מלא).
- `--with-causality`: מצלם stage-snapshots + gold_causality ומשווה מול
  הארטיפקט הקודם (`audits/crosscheck/causality-*.json`) — השוואת
  סיווג סיבתי בין קומיטים.
- הדוח: `audits/crosscheck/cross-check-report.json` (commit, Node, hash-ים, זמנים).
- **עדכון נעילה** = commit מפורש עם הצדקה (שינוי מנוע מכוון שאושר בבדיקות) —
  לא תופעת לוואי של ריצה.

## ייצוא

מה־UI (לשונית תצוגה): HTML עצמאי / PDF / חבילת ZIP. PDF מלא דורש סביבת Node
(הודעה מפורשת בדפדפן); בדפדפן — HTML עצמאי והדפסה ממנו (@page מרישום גדלי העמוד).

## ניטור ותחקיר

- שגיאות מקומיות: יומן האירועים (EventLog, trace-v2) בכל תוצאה; droppedEvents חייב 0.
- שחזור תקלה: חבילת הפרויקט (ZIP) כוללת מסמך+הגדרות+הרחבות — מעגל סגור מוכח.
