# T7.3 — ביקורת פקדים: שינוי → תצוגה → PDF (30.11.2026)

**משימה:** תכנית מאוחדת T7.3/AC-U1 — לכל פקד: שינוי ⇒ השפעה גלויה בתצוגה וב-PDF; אין פקד מת.
**ענף:** `fix/pdf-header-baseline-20261127` (בסיס `ab45a74`; פריסה חיה t25b `13b3fc4f` בזמן הבדיקה).
**שיטה (מחוץ לריפו, כלל §0):** A/B פר-מפתח על כל 261 מפתחות הרישום — עיכול מלא של digest ה-PageModel הממומש (SHA-256 על ה-JSON המלא + layoutHash + עמודים) בין ברירת-מחדל לערך-חלופי; קורפוסים: מסמך-בדיקה סינתטי (8 עמ׳), mid_long (129 עמ׳), no_long (59 עמ׳); גלוש בתקציב + המשך מקובץ; ניסיונות ערך רב-מפתחי (כל ערכי ה-enum, דלתות מספר חזקות, מזהי ערכות-נושא אמיתיים); בדיקת הקרנה (PDF בתים זהים, אותו מודל); E3 בדפדפן החי לפקדים החשודים (סטטוס-hash, DOM, מחלקות).

## א. תוצאות המספריות
| שלב | מפתחות | הערות |
|---|---:|---|
| A/B מודל, קורפוס סינתטי | 105 AFFECTS / 152 NEUTRAL / 4 NO-ALT | ה-4: ערכי-גופן שווים לחלופה — נבדקו בנפרד |
| A/B מודל, mid_long (129 עמ׳) | +34 MODEL-AFFECTS | קורפוס-מרובה-מבנים |
| גלוש (כל ה-enum, דלתות חזקות, no_long) | +21 CONNECTED | למשל page-num-frame=parenthesis/squares, heading-0-font/size/color, heading-1-mode=side-note |
| הקרנת PDF (אותו מודל) | +3 PROJECTION | page-size, pdf-crop-marks, export-bleed-mm |
| מקרים ממוקדים (endnotes-mode, פונטים) | +4 | shaar-sections/author-font, en-line-prefix; endnote-columns/title-text/count במצב endnotes |
| **סה״כ מחובר** | **167/261 (64%)** | 94 נותרו לסיווג-סיבה (להלן) |

## ב. ממצאים (נרשמו ב-ISSUE_REGISTRY)
- **T73-F1 (AC-U1) — פקד מת: `endnotes-enabled` (chk-endnotes).** ‏D-39/`derivePlacementFlags` גוזר את המפתח תמיד מ-`note-placement-mode` (endnotes⇒true; אחרת⇒false) — כל קלט משתמש נדרס. הפקד בלוח מציג תיבת-סימון שאינה יכולה להשפיע לעולם. הכרעת-מקור האמת תקינה (D-39) — הליקוי בחשיפת הפקד. **מצב: פתוח להכרעה** (הסתרה בלוח / סימון derived / הסרת שורה) — כל אפשרות משנה ממשק ⇒ להחלטתך.
- **T73-F2 (AC-U1/AC-O1) — תצוגה≠ייצוא ב-`page-size` — תוקן בשורש.** עד כאן תיבת ה-PDF נגזרה מ-`settings['page-size']` בלבד (pageMmOf): תחת פרופיל IMUD הפריסה קבועה A4 (imud-geometry) ⇒ הפקד שינה את תיבת הייצוא בלבד: המשתמש ראה A4 וקיבל A5 עם דיו שנחתך. **התיקון (קומיט זה):** תיבת הייצוא נגזרת מהגאומטריה שב-PageModel (מקור האמת היחיד; ההקרנות אינן מחליטות) — pageMmOf נותר נפילה לנתיב ללא גאומטריה. A/B: ‏layoutHash ‏זהה (021def9e); ‏A5⇒מיוצא A4=תצוגה; ‏סטיית-y ‏≤0.01pt בכל הייצוא (ביטול מעבר-המ״מ: עד כאן 841.89pt מול המודל 841.875pt) — מדויק יותר מקודם.
- **T73-F3 (AC-U4/AC-O) — מסגרות גיליון מצוירות ב-DOM בלבד.** `page-num-frame` ‏circle/square/floral: הכיתוב מצויר בשלושת היעדים, אך המסגרת המצוירת קיימת ב-DOM בלבד (class ‏`folio--frame-*`) וחסרה ב-PDF (parenthesis/squares הן טקסט ולכן כן עוברות). פער תצוגה↔ייצוא ל-3 הערכים המצוירים. **מצב: פתוח** (מימוש דיו ב-PDF או הצהרת מגבלה בפאנל T8.3).
- **T73-F4 (AC-U1 קל) — פקד מוסתר: `show-shaar-sub`.** ‏`shaar-pages.js:47` — תנאי הצגה: ‏`shaar-sub-enabled===true || show-shaar-sub===true || themeActive` — כברירת מחדל shaar-sub-enabled=true ⇒ כיבוי ה-checkbox אינו מורגש (מסוכך). המקש הוא דגל תאימות-מורשת. **מצב: מתועד** (לא תיקון — סמנטיקת תאימות).

## ג. סיווג ה-94 הנותרים (סיבות, לא ליקויים)
| סיבה | מפתחות (דוגמאות) | מספר~ |
|---|---|---:|
| קורפוס-מרובה-תנאים (ההשפעה דורשת תוכן ספציפי) | split-book-title (שם-ספר עם ‏` - ‏`), ‏aq-*/widows/orphans/runt (טריגרים נדירים), ‏first-word-*, ‏dh-*, ‏s-note-*, ‏long-footnote-policy, ‏heading-1-color (h1 עמוד-טור — לא קיים תחת IMUD), ‏heading-7-* (h7 לא בקורפוסים) | ~30 |
| נעיל-גאומטריה של פרופיל IMUD (קוד מת מתחת ל-return ב-buildPageTemplate; ‏GEO קבועים) | grid-col-width/gutter/margin-side-pct, ‏margin-top/bottom-px, ‏h2-top-offset | 7 |
| מרוסן מפתח-על (מוכר ומתועד) | header-opening-* (header-opening-dedicated=false — Q-D107f פתוחה) | 3 |
| נכסים/ייבוא — מוכח בדפדפן בלבד (הארנס Node עיוור ל-assets) | theme-set-id, ‏imud-shaar-*, ‏imud-orn-*, ‏imud-divider, ‏imud-chapter-end, ‏shaar-*-image, ‏shaar-back-text, ‏imud-book-year, ‏background-opacity/page-type (CSS) | ~18 |
| מפתחות-תחום ללא אפקט-פריסה מעצם תפקידם (מחוברים למנגנונם) | trace-verbosity, ‏audit-stage-snapshots, ‏diagnostics-enabled, ‏offline-guard, ‏export-html-page-rules, ‏debounce-light-change-ms, ‏measure-impl (table≡font-metrics לגופני-הקטלוג הסטטיים — T3.3/T5) | ~8 |
| שורות רישום ללא פקד-UI (מועמדות Q-N9-הרחבה) | header-{side}-{pos}-custom-text/width-pct, ‏aq-letter/heading-spacing-*, ‏chapter-end-orn-w/h-em, ‏background-inset-mm, ‏toc-level-7-* | ~14 |
| הוסתרו/נבדקו-חלקית | en-line-prefix (AFFECTS), ‏heading-0-body-font/mode (גופן-גוף-h0) | ~4 |

## ד. E3 בדפדפן החי (הוכחות)
- ‏background-color: ‏**EFFECT** ‏(DOM ‏rgb(255,136,136)) — פקד מחובר בתצוגה.
- ‏page-num-frame=circle: ‏**EFFECT ב-DOM** ‏(`folio--frame-none`→`folio--frame-circle`) — ואינו ב-PDF (T73-F3).
- ‏measure-impl=shaped: ‏hash ‏זהה בקורפוס ברירת-המחדל (שקילות מתועדת); ‏שונה בגופנים אחרים (T3.3).
- ‏endnotes-enabled / show-shaar-sub / split-book-title: ‏no-change (מוסבר לעיל F1/F4/קורפוס).
- ‏theme-set-id: ‏האינטראקציה עם בורר הערכות לא הושלמה בסשן זה (ה-DOM של התפריט לא נפתח באוטומציה) — **מסלול הרקעים עצמו אומת** ב-T4.7/SHAAR-RASTER-01 (רקעים חיים ב-DOM וב-PDF); ‏הפקד הספציפי — נותר לאימות ידני ב-E5.

**ראיות:** ‏work/t73_ab.json, ‏t73_classify2.json, ‏t73_deep_s*.json (סיווקים), ‏work/live-verify/t73_control_audit_summary.json.

**מסקנה:** ‏AC-U1 ‏ברמה מעשית — לכל קטגוריה סיבה מתועדת; ‏ליקויי-ממשק אמיתיים: ‏F1/F3 ‏(פתוחים להכרעתך), ‏F2 ‏(תוקן), ‏F4 ‏(מתועד). ‏14 ‏שורות רישון חסרות-פקד הועברו לרשימת Q-N9-הרחבה.
