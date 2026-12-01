# E-06 — הרצה אחת של הקורפוסים ההיסטוריים (AC-H1) + מסמכי טריגר לכל סוג תקלה — 01.12.2026 (מאוחר בערב)

> **משימה:** E-06 (תכנית V3 §E-06): הרצת הקורפוסים ההיסטוריים במנוע של היום; **שער: 0 ממצאים חמורים** (ממצא חמור ⇒ ‏ISSUE_REGISTRY + משימה). מסמכי טריגר לכל סוג תקלה (בקשת V23) — **מחוץ לריפו**.
> **סביבה:** Node `v24.22.3`, ‏2 מעבדים / 4GB, מדידה table, נתיב אתחול אתר; הרצה מסקריפט מחוץ לריפו (`scripts/e06_run.js`). העותקים (sha256 מתועד) ב-`~/e06-corpus/` מחוץ לריפו.
> **מקורות:** Orange `fixtures/ch63_final_paragraph_failure_case.txt`; ‏IMUD `tests/corpus/problem_chapters.txt` + ‏`test_doc.txt` (‏`no_problem_chapters.txt` — **לא נמצא בריפו האח**; נרשם כפער מקור); Gold `test-triggers/` (10 קבצים); Green `tests/fixtures/body-overflow-regression.txt`.

## 1. תוצאות ההרצה (14 קורפוסים)

| קורפוס | עמ׳ | ‏cp | חמורים (דוח מוצר) | סוגים |
| --- | --- | --- | --- | --- |
| `gold_all-triggers.txt` | 25 | כן | 0 | — |
| `gold_trigger-conflicts.txt` | 8 | כן | 0 | — |
| `gold_trigger-heading_escort.txt` | 8 | כן | 0 | — |
| `gold_trigger-imbalance.txt` | 9 | כן | 0 | — |
| `gold_trigger-overflow.txt` | 9 | כן | 0 | — |
| `gold_trigger-page_underfill.txt` | 9 | כן | 0 | — |
| `gold_trigger-settings_conversion.txt` | 8 | כן | 0 | — |
| `gold_trigger-sparse_line.txt` | 8 | כן | 0 | — |
| `gold_trigger-unsolvable.txt` | 10 | כן | 0 | — |
| `gold_trigger-widow_orphan.txt` | 9 | כן | 0 | — |
| `green_body-overflow-regression.txt` | 16 | כן | 0 | — |
| `imud_problem_chapters.txt` | 117 | כן | 1 | {"fn-anchor-compromise": 1} |
| `imud_test_doc.txt` | 93 | כן | 0 | — |
| `orange_ch63.txt` | 8 | כן | 3 | {"fn-tail-overflow": 1, "containment": 2} |

**בדיקות PDF (V-4/V-5) על ארבעת הקורפוסים האמיתיים:** כל הגופנים מוטמעים; ‏0 תווי החלפה; ‏0 חריגות מהעמוד; ‏0 קישורים מנוונים (V-4 ✓); ‏ספירת אותיות missing=0 (V-5 ✓). ‏0 ריצות שנכשלו.

## 2. ארבעת הממצאים החמורים בדוח — כולם רשומות ledger מיושנות (לא משוחזרות בפלט)

- **imud_problem_chapters (117 עמ׳):** ‏`fn-anchor-compromise@footnote|t832|0@p92` — נוצר בשלב notes-budget, מצב `persists`. **אימות בפלט:** ההערה t832 (marker «ו.») מופיעה בעמוד הסופי 110 יחד עם שורות הגוף של t832 (עמ׳ 109–110) — לא נמצאה פגיעה בעוגן.
- **orange_ch63 (8 עמ׳):** ‏`fn-tail-overflow@tail@p3` + ‏`containment@page#3c0` + ‏`containment@page#3c1` — נוצרו בשלבי notes-budget/protections, מצב `persists`. **אימות בפלט (בדיקה גאומטרית עצמאית, סובלנות 1.5px):** ‏0 שורות מחוץ לגבולות הטור/contentBox; ‏0 זנבות הערה מתחת לתחתית; ‏0 הערות חורגות.
- **מסקנה:** אלו רשומות `persists` משלבי ביניים (התנהגות מתועדת ב-E-01: רשומות persists/oscillation-freeze עלולות מיושנות). **ממצא המוצר האמיתי:** דוח הבדיקה (report-schema) מציג אותן כחמורות בלשונית הבדיקה בלי לסנן/לסמן מיושנות ⇒ ‏**חמורים שקריים** מוצגים למשתמש. נרשם: ISSUE_REGISTRY ‏E-06-STALE-SEVERE (משימה: סינון/סימון רשומות persists בדוח).

## 3. מסמכי הטריגר לכל סוג תקלה (מחוץ לריפו) — תוצאה

**טריגרי Gold (9 סוגי התקלה ההיסטוריים; `~/e06-corpus/gold_*`):** אלמנה/יתום, שורה דלילה, אי-איזון, גלישה, עמוד דליל, כותרת בלי ליווי, המרות הגדרות, בלתי-פתירים, קונפליקטים + המשולב. **כל עשרת הקבצים רצים נקיים לחלוטין במנוע של היום: ‏0 ממצאי פלט** (שורה בודדת/טור ריק/סדר קריאה/ליווי כותרת/«[]» — ‏0) **ו-0 חמורים ב-ledger** ⇒ ‏**המנוע מונע את כל תשעת סוגי התקלה ההיסטוריים על מסמכי הטריגר שלהם** (בין השאר בזכות בקרת התפר D-161, הסולם D-162 והיישור D-163).
**הוכחת חיות הגלאים:** הגלאים החיצוניים מדליקים על תקלות אמיתיות — mid_long ‏3 ממצאי פלט (2 orphan-bottom + ‏1 widow-top), ‏very_long ‏10 (עדות E-02, ‏`work/ui/e02/`) — הגלאים אינם "תמיד-אפס".
**טריגרים נוספים משל הסוכן** (`scripts/e05_triggers/`, מחוץ לריפו; נוצרו ל-E-05 ומשמשים גם כאן): חלקים/H1 (`trig_h1`), הערות-סיום (`trig_endnotes`), דיבור המתחיל (`trig_dh`), בלי-מטא (`trig_nometa`).

## 4. שער E-06

- **«0 ממצאים חמורים» בקורפוסים ההיסטוריים: עבר בפלט** — ‏cp=true בכולם; ‏0 ממצאי פלט חמורים; ‏V-4/V-5 ✓. ארבע רשומות ledger חמורות שלא שוחזרו בפלט ⇒ ממצא מוצר (דוח מציג חמורים מיושנים) — נרשם.
- **פער מקור:** ‏`no_problem_chapters.txt` לא נמצא ב-`IMUD_TORANI` (חיפוש בכל העץ) — לא הורץ.
