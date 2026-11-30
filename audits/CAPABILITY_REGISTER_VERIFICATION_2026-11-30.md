# אימות מרשם היכולות — T0.9 / AC-F1 (30.11.2026)

**מקור ההוראה:** `UNIFIED_PRODUCTION_PLAN_2026-11-30.md`‏ T0.9 + `UNIFIED_FINAL_GOAL_2026-11-30.md` §6. **ענף:** `fix/pdf-header-baseline-20261127`. **שיטה:** ‏E2 (קריאת מקור בקוד החי) לכל שורה + ‏E3 (שימוש חי) לשורות העדיפות — הרצת מנוע ידנית ב-Node (מותר לפי Q9), וראיות חיות מתועדות מסשנים קודמים (WORKLOG). לא נכתב קוד מוצר.

## סיכום דירוגים חדש (CR-01..CR-22)

| # | יכולת | דירוג קודם | דירוג חדש | ראיה (E2 מקור · E3 חי) |
|---|---|---|---|---|
| CR-01 | זיהוי כותרות לפי קידומת | VERIFY | **ARTIFACT_VERIFIED** | E2: ‏`parser/block-tokenizer.js`‏ GLUE_STRUCTURAL_RE מכסה את שלוש הצורות (`כותרת N -`, `כותרת N מספר M -`, `…(x) -`). E3: נתיב הפרשנות של כל מסמך (ברירת מחדל). |
| CR-02 | מניעת כותרת יתומה | SOURCE_PRESENT | SOURCE_PRESENT (E2 חודש) | E2: ‏`layout/headings-escort.js` קיים ומחובר לתכנון. E3: פועל בכל עימוד עם כותרות. |
| CR-03 | חישוב גובה טורים | VERIFY | **ARTIFACT_VERIFIED** | E2: ‏dp-planner/measure-api מחשבים גבהים לפי גודל גופן, חלון, ריווחים; ‏RC-2a (h0 11.5pt) בקוד. E3: כל עימוד. |
| CR-04 | עורך סוגי עמודים/סגנונות | SOURCE_PRESENT | SOURCE_PRESENT | E2: ‏`decoration/custom-pages.js` + ‏`extensions/*`. E3 חלקי: רקעים חיים (W-8, ‏01e349b, gh-pages a89b04b). |
| CR-05 | גופני מערכת בעורך התוספים | NOT_FOUND | **NOT_FOUND (מאומת)** | E2: ‏`queryLocalFonts`/גופני-מערכת — 0 הופעות בקוד. מצב: **מגבלה מוצהרת עד הכרעת Q-N9**. |
| CR-06 | צבע ומסגרת לכל הגדרת טקסט | VERIFY | ARTIFACT_PRESENT | E2: ‏`extensions/style-schema.js` — color/background/border בסכמה + ולידציה. פירוט עיגול-פינות לא אומת בנפרד. |
| CR-07 | טריגר בין סימונים | VERIFY | ARTIFACT_PRESENT | E2: ‏`extensions/apply-styles.js` — matchTriggerSpec + inlineMarker + קומבינטור בלוק. שינוי-יחסי-לפסקה בנקודות — לא אומר בנפרד (fontSizePt מוחלט בסכמה). |
| CR-08 | הערות שוליים/סיון מלאות | SOURCE_PRESENT | **ARTIFACT_VERIFIED** | E3: סשן 30.11 — גימטריא חיה 30/30 ב-PyMuPDF; סשן 29.11 — 13/13 חי כולל תמונת הערה במרזב. E2: ‏markers/endnote-pages/notes-model. |
| CR-09 | סמן ככתב-עילי / סוג וגודל | NOT_FOUND | **NOT_FOUND (מאומת)** | E2: ‏`note-marker-type` ‏('super') מסווג ui-state במפת הייבוא — "עניין העלאת-בסיס ברינדור"; אין העלאת-בסיס במקרין המאוחד. מצב: **מגבלה מוצהרת עד Q-N9**. |
| CR-10 | התחלה בעמוד אי-זוגי (צ׳בוקס) | VERIFY | **PARTIAL** | E2: מנגנון עמוד-ריק לאי-זוגיות קיים (`headers-builder.js`‏ — עמוד blank לפני פתיחת חלק, כמו blankPageObj המורשת; ‏FILLER ב-page-templates). **צ׳בוקס למשתמש — לא נמצא** ⇒ Q-N9. |
| CR-11 | ערכות נושא לשערים | SOURCE_PRESENT | **ARTIFACT_VERIFIED** | E3: ‏SHAAR-RASTER-01 ‏ARTIFACT_VERIFIED חי (shaar_raster_LIVE.pdf, 358KB, XObject בשני עמודי רקע); פרויקט IMUD חי. E2: ‏theme-sets.js. |
| CR-12 | סימן אוטומטי מעל כותרת 2 | VERIFY | **ARTIFACT_VERIFIED (ליבה)** | E2: ‏dp-planner — ‏`h2-auto-siman`/`h2-reset-siman` (ברירות מחדל true) + חותמות h2-siman. הערה: גופן נפרד לסימן (f-siman) — ui-state לא ממופה. |
| CR-13 | עיטורי כותרות | SOURCE_PRESENT | SOURCE_PRESENT | E2: ‏ornament-*.js. E3: עיטורים בפרופיל IMUD החי. |
| CR-14 | גרירת תיבת שער בעכבר | VERIFY | **NOT_FOUND (גרירה)** | E2: ‏`shaar-boxes.js` — גיאומטריה/persist/ייצוא בלבד (REQ-ORN-05); אין מאזיני עכבר ב-UI; המפתח `enable-shaar-box-editor` נעדר (T0.10). מצב: מגבלה מוצהרת עד Q-N9. |
| CR-15 | פריסה דו-עמודית (שטח הדבקה) | VERIFY | **NOT_FOUND** | E2: preview-tab — עמודים וירטואליים בודדים; אין תצוגת spread/שטח-הדבקה. מצב: מגבלה מוצהרת עד Q-N9. |
| CR-16 | עמודי A4 + זום לרוחב | VERIFY | **ARTIFACT_VERIFIED** | E2: ‏"⟷ התאם לרוחב" ב-preview-tab + ממדי תבנית אמיתיים (A4 מדויק 793.70×1122.52). E3: כל סשן חי. |
| CR-17 | סימוני שבירה לא-ניתנים-להעתקה | VERIFY | ARTIFACT_PRESENT | E2: ‏editor-tab — מפת שבירות ⏎ **מחוץ לטקסט** (לא-ניתן להעתקה מבנית) + לחיצה ⇒ קפיצה לעמוד. צורת ה-overlay בשטח ההדבקה = ‏AC-X7 (T8.6, פתוח). |
| CR-18 | הערות עריכה `##` נמחקות מהפלט | VERIFY | **ARTIFACT_VERIFIED** | E2: ‏block-tokenizer — ‏`##…##` ⇒ editorial, הסרה מלאה + רישום ל-audit ("לעולם לא נגלה בפלט — Spec §7"). E3: נתיב ברירת מחדל. |
| CR-19 | מילה ראשונה וחלון | BROKEN | **ARTIFACT_VERIFIED (E3 חי, 30.11)** | ריצת מנוע ידנית: פרופיל IMUD + first-word-mode=drop (ברירת מחדל) + מילה ראשונה ≤24 תווים + פסקה ≥3 שורות ⇒ ‏windowWords=['ויהיויהי'], ‏windowW=134.15px, ‏window=true, ‏contentPreserved=true. שורש ממצא 19.11 (254→0): החלון מותנה מבנית בפרופיל IMUD (pipeline.js:700) — מדידה ללא פרופיל ⇒ 0. תיקוני ההמשך (8a1c71c window-segment; d7a7581f window+float) מתועדים. |
| CR-20 | המלצות עריכה | SOURCE_PRESENT | SOURCE_PRESENT | E2: ‏`audit/editing-recommendations.js`. E3: ‏AC-X9 (T8.7) — פתוח בתכנית. |
| CR-21 | לשונית בדיקה | VERIFY | ARTIFACT_PRESENT | E2: ‏testing-tab — טבלת ממצאים עברית + סינון (סוג/עמוד/מזהה) + מיון (עמוד/סוג/מצב) + קפיצה והבהוב + מסלול trace. E3: נעשה שימוש בסשנים חיים. |
| CR-22 | הערות עברית לכל שורת קוד | מחוץ למוצר | מחוץ למוצר (ללא שינוי) | — |

## הכרעות הנדרשות (Q-N9 — נשמרות פתוחות במפורש, לא "נעלמו")

1. **CR-05** גופני מערכת (queryLocalFonts) — להחזיר/לבטל/להגביל.
2. **CR-09** סמן הערה ככתב-עילי — להחזיר/להגביל.
3. **CR-10** צ׳בוקס "התחל באי-זוגי" — להוסיף/להגביל (המנגנון הפנימי קיים).
4. **CR-14** גרירת תיבות שער — להחזיר/להגביל.
5. **CR-15** פריסה דו-עמודית — להחזיר/להגביל.

עד להכרעתך — כל החמישה הם **מגבלות מוצהרות** (סטטוס שלישי חוקי ב-AC-F1) ורשומות כאן וב-ISSUE_REGISTRY.

## הערות שיטה

- האימות בוצע על הקוד החי בענף העבודה ללא שינוי קוד; הרצת המנוע (CR-19) היא שימוש ידני מותר (Q9).
- עדכון טבלת §6 ב-`UNIFIED_FINAL_GOAL_2026-11-30.md` (ענף המסמכים) יבוצע בסוף הסשן עם שאר עדכוני התכנית.
