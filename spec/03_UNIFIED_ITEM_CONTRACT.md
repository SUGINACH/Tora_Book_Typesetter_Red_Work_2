# 03_UNIFIED_ITEM_CONTRACT — חוזה הפריט האחיד וממשקי המעבר בין שלבי הצינור (שלב 1)


> **קטלוג רכיבי המסמך והגדרות העימוד — מקור הייחוס התיעודי המרכזי:** [קטלוג HTML עריך](קטלוג-רכיבי-מסמך-הגדרות-עימוד.html) · [נתוני המקור המאומתים](קטלוג-רכיבי-מסמך-הגדרות-עימוד.data.json). אין לשכפל במסמך זה רשימות של הגדרות, ערכים, אפשרויות, ברירות מחדל, מזהי טקסט, קבועים מוקשחים או מיפויי מורשת; יש להפנות לקטלוג ולעדכן אותו באותו PR/commit של כל שינוי. יש להציג בנפרד ערכי Registry, ערכים מיובאים, fallback והיסטוריה. הקטלוג הוא מקור הייחוס התיעודי, אך קוד, חוזי מנוע ובדיקות נשארים מקור האמת להתנהגות בפועל.

> **מעמד:** תוצר "חוזה ארכיטקטוני מעודכן" של שלב 1 בתוכנית `spec/00_CURRENT_ENGINE_COMPLETION_PLAN.md` §1.2.
> **מבוסס על:** מיפוי המצב ב־`audits/ENGINE_CURRENT_STATE.md`, `ENGINE_RUNTIME_PATHS.md`, `ENGINE_DUPLICATION_REGISTER.md` — כולם על commit `95e829d`.
> **החוזה מתאר מה חייב להישמר גם אם הייצוג הפנימי ישתנה** (תוכנית §1.1-12). הוא אינו מימוש; מימוש מתחיל בשלב 2.
> **אישור:** מסומן לאישור אדריכלי סופי בפתיחת שלב 2 (היררכיית סמכות §0.3 בתוכנית).
>
> **עדכון שלב 2 (16.11.2026):** מומש ב־`red-build/src/engine/model/` (מפרט מלא:
> `CANONICAL_DOCUMENT_MODEL.md`; כיסוי: `audits/STAGE2_MODEL_COVERAGE.md`).
> המימוש עוקב אחר החוזה אך **אינו מקבע אותו כמחייב** — שאלה פתוחה 14 עדיין
> ממתינה לאישור המשתמש. נקודות שהמימוש מציע להכריע: ראה `CANONICAL_DOCUMENT_MODEL.md` §10
> (ערך `none` ל-participates; ראשי-תיבות מרחבי זהות; מדיניות תמונות בכותרות).

---

## 1. עקרון מנחה

**מודל פריטים אחד → צינור עימוד אחד → מדידה ושבירה פעם אחת → Planner אחד → PageModel יחיד → מקרינים טהורים.**

כל סוג תוכן — טקסט, מקטע גופן, סמן הערה, תמונה, עוגן, עיטור, פריט מותאם עתידי — הוא **מופע של אותו חוזה**. אין סוג תוכן שמקבל מסלול עימוד צדדי, מנוע שבירה משלו, מתכנן משלו או מקרין משלו.

## 2. חוזה הפריט (Unified Item)

כל פריט בזרם התוכן מממש את השדות הבאים. שדה רשומה חסרה רק כשאינה רלוונטית לסוג — לעולם לא "כי אין לנו את זה עכשיו".

```ts
Item {
  // ── זהות ומקור (בלתי-ניתנים לשינוי לאחר היצירה) ──
  id: string            // יציב, דטרמיניסטי, נגזר מהמקור (לא מונה ריצה)
  kind: KindId          // 'text' | 'noteMarker' | 'image' | 'anchor' | 'ornament' | 'custom:<x>' | ...
  sourceRange: { docId: string, start: number, end: number }  // עוגן מקור מדויק
  parentId: string|null // הבלוק/הפסקה שהפריט שייך לה
  order: number         // סדר קריאה בתוך ההורה

  // ── תוכן ומשאב ──
  payload: {
    text?: string              // טקסט מקור (לעולם לא מנורמל באובדן — נרמול מתועד והפיך)
    runs?: Run[]               // מקטעים בתוך הפריט (ראה §3)
    assetId?: string           // זהות נכס (תמונה/גופן/עיטור) מה-AssetResolver
    noteRef?: string           // ל-noteMarker: קישור חד-משמעי לגוף ההערה (Item אחר)
  }

  // ── סגנון ──
  styleRef: StyleRef     // הפניה לפתרון סגנון (לא עותק ערכים) — family, size, weight, color

  // ── מדדים (נכתבים פעם אחת ע"י MeasureAPI; קריאה בלבד לכל השאר) ──
  measured?: MeasuredItem  // advance/width, ascent/descent, height, bounds, breakOpportunities, inkBounds

  // ── אילוצי פריסה ──
  constraints: {
    atomic?: boolean          // אסור לחתוך (סמן, אטום, תמונה inline)
    keepWithNext?: boolean    // כותרת עם גוף אחריה
    splittable?: SplitPolicy  // מדיניות פיצול (הערה ארוכה, פסקה)
    overflow?: OverflowPolicy // shrink | move | diagnose (לעולם לא מחיקה שקטה)
    participates: 'inline' | 'block' | 'pageFurniture' | 'background'
  }

  // ── אבחון ──
  diagnostics: Diagnostic[]  // fallback גופן, גלישה, אי-מדידה — לעולם לא נבלעים

  // ── הקרנה ──
  projectionHint: { z?: number, clip?: Rect, transform?: Transform }
}
```

**כללי זהות:**
1. `id` נגזר מהמקור וקבוע לכל אורך הצינור — גם כשהפריט מתפצל חזותית (המשך הערה בעמוד הבא): כל המופעים מפנים לאותו `id` + `occurrence`.
2. אין מזהים זמניים שמשתנים בין ריצות (מונים רצים אסורים ב-hash).
3. מחיקת פריט אסורה; פריט שלא מוקם מדווח ב־diagnostics.

## 3. מקטעים (Runs) בתוך פריט

מילה/צירוף יכול להכיל כמה מקטעים בעלי סגנון/גופן שונים:

```ts
Run { text: string, styleRef: StyleRef, role?: 'paren'|'window'|'marker'|'custom' }
```

- המדידה מודדת **כל מקטע בגופן שלו** ומחברת לפי רצף אמיתי (kerning/GPOS כשנתמך).
- family identity נשמר לכל מקטע עד ההקרנה (DOM: span; PDF: fontKey לפי מקטע).
- **ערוץ הוכחת-יכולת קיים כבר היום:** סנטינלי ה־PUA (E101 סוגריים, E103/E104 סגנון מותאם — `pipeline.js:478-480,533-547`) וערוץ `fontKey` לפי-מילה (`geometry-projector.js:730-736` → `pdf-writer.js:348-376`) מוכיחים שמדידה והקרנה לפי-פריט עובדים; החוזה מכליל זאת למקטע.

## 4. התאמת המודלים הקיימים לחוזה (מיפוי מעבר — לשלב 2)

| קיים היום | בחוזה | הערות מעבר |
|---|---|---|
| `words[]` מחרוזות + סנטינלי PUA (`pipeline.js:465-507`) | `Item{kind:'text', payload.runs}` | adapter זמני בגבול הכניסה בלבד, עם בדיקות round-trip |
| placeholder `${E102}${marker}\uE000${text}` (`pipeline.js:492`) | `Item{kind:'noteMarker', payload.noteRef}` + פריט גוף הערה נפרד | הקישור הופך מבני; ניתוחי המחרוזות ב־6+ אתרים נגרעים |
| `scope` סוגריים (`bracket-scanner.js:51-154`) | `runs[].role:'paren'` | |
| תמונות ערוץ-צד (ornament/shaar/custom-page) | `Item{kind:'image', payload.assetId}` + `constraints.participates` | תמונת רקע = `background`; inline = `inline` |
| `customSpans/parenSpans` בשורה | `runs` בפריט | גרנולריות מקטע במקום offset מילה |
| טוקנים מורשת `{type:'h0..h7'|'p'}` | בלוקים קנוניים (parentId של פריטים) | דרך אותו adapter כניסה |
| `fnQueue {text,num,key}` / `page.footnotes` | פריטי הערה + `noteRef` | |

**כללי adapter (תוכנית §2.1-11):** כל adapter מסומן, בעל בדיקות round-trip, תאריך/תנאי הסרה, ומוגבל לגבול הכניסה/היציאה. אסור לו להפוך למסלוח runtime שני.

## 5. ממשקי המעבר בין השלבים (חוזי קלט/פלט)

כל שלב מקבל את הפלט הקפוא של קודמו ואינו מחשב מחדש עובדות שנקבעו:

| # | שלב | קלט | פלט | כלל סמכות |
|---|---|---|---|---|
| 1 | Parse+Normalize | raw text / DOCX | `DocumentModel`: בלוקים+פריטים+עוגנים (חוזה §2) | היחיד שרואה טקסט גולמי; נרמול מתועד והפיך |
| 2 | Resolve | DocumentModel | פריטים עם `assetId`/`styleRef` פתורים + AssetResolver/FontResolver יחידים | fallback גופן מדווח תמיד |
| 3 | Measure | פריטים פתורים | `measured` בלתי-ניתן לשינוי לכל פריט (כולל מקטעים, תמונות) | **מקור היחיד לכל רוחב/גובה/baseline**; cache לפי מפתח מלא |
| 4 | Break | פריטים מדודים + אילוצי שורה | `LineModel`: פריטים מסודרים+מדדים+סיבת חיתוך | היחיד שמחליט מקום שבירה; KP אחד לכל inline |
| 5 | Plan | LineModels + אילוצים + תבניות + תקציב הערות | `PagePlan`: מיקומים+סדר קריאה+rollback מתועד | היחיד שמחליט "איפה"; אינו מודד |
| 6 | Compose | PagePlan + פריטי עמוד/עיטורים/ריהוט | `PageModel` בלתי-ניתן לשינוי: bounds/baseline/transform/z | הפעלה אחת; validator שלמות |
| 7 | Project | PageModel | DOM / HTML / PDF | **טהורים**: אין מדידה, אין שבירה, אין החלטת מיקום |

כללי גבול מחייבים: (א) שלב אינו עוקף קודם; (ב) המרת יחידות בגבול מוגדר אחד; (ג) rounding מדיניות אחת; (ד) עובדה שחושבה פעמיים = פגם חוזה (ראה רגיסטר D1-D13).

## 6. אי-ווריאנטים (מה חייב להישמר — נבדק בכל שלב)

1. **שימור תוכן:** מולטיסט התווים/מילים של המקור = של הפלט (כולל נגזרים: גיליון, TOC, שערים) — הרחבת C1.
2. **שימור זהות:** לכל פריט בפלט יש `id`+`sourceRange`; אין פריט יתום; אין כפילוּת לא מתועדת.
3. **קישור הערות:** marker↔body מבני לכל אורך הצינור (כולל פיצול/המשך).
4. **family identity:** לכל מקטע גופן, עד ההקרנה.
5. **דטרמיניזם:** אותו קלט+הגדרות+נכסים+גרסה ⇒ אותו PageModel (hash יציב).
6. **טוהר מקרינים:** הפרש גאומטרי בין יעדי פלט רק מתועד כהגבלת יעד.
7. **אין השמטה שקטה:** פריט לא ממוקם/לא נמדד/נכס חסר ⇒ diagnostic.
8. **justify נשמר** כברירת מחדל מאושרת (החלטת משתמש; ביצוע בשלב 4 בלבד).
9. **ערכת 40 + שערי המקור פעילים אוטומטית** (החלטת משתמש; נבדק ברגרסיה).
10. **מורשת נשארת עד הוכחה מקצה לקצה** (החלטת משתמש; הסרה בשלב 9 בלבד).

## 7. מנגנון הרחבה ופריטי עמוד (מימוש ב־`layout/page-items.js`)

פריט מותאם חדש נרשם ב־**registry** אחד (`red-build/src/engine/layout/page-items.js`): `kind` → { schema, validation, resource-deps, measurement, constraints, placement-participation, diagnostics, `projectDOM` (`pagemodel-dom-renderer`), `projectPDF` (`pdf-writer`) }. הוספת kind **אסור** שתדרוש: ענף pipeline, breaker שני, מתכנן שני, מקרין שני, או תנאים מפוזרים ב־parser/planner/renderer.

### פס חופשי (`spanning-band` עם `freeBand: true` — C-04)

לפריט מסוג `spanning-band` קיימות שתי תצורות חוקיות בחוזה (`validate: Array.isArray(b.lines) && (b.freeBand === true || (b.heightPx || 0) > 0)`):

1. **פס חוסם רגיל (`heightPx > 0`, ללא `freeBand`):** חוצה את הטורים ותופס גובה מתוך קיבולת הטורים (`colCapacityOf` מופחת ב-`heightPx`, כולל הזמנת עיטורי כותרת).
2. **פס חופשי (`freeBand: true, heightPx: 0, bandTopPx`):** כותרות פתיחה (`H0` ב-`PREFACE` ו-`H2` ב-`SIGN_OPEN` בפרופיל IMUD, `dp-planner.js`) היושבות בתוך השטח השמור המוקצה מראש בתבנית העמוד (`buildPageTemplate`). מכיוון שהשטח כבר מוקצה בתבנית עצמה, תפוסת הפס על הטורים היא `0` ואינה מקצצת את קיבולת הטורים פעם נוספת. ההקרנה (`core/materialize.js` ← `PageModel` ← `pagemodel-dom-renderer` / `pdf-writer`) מציבה את שורות הפס לפי העוגן המפורש (`yPx` / `bandTopPx`).

## 8. מילון נתונים (מחייב את כל הקוד החדש)

`פריט (Item)` · `מקטע (Run)` · `בלוק (Block)` · `מדד (MeasuredItem)` · `שורה (LineModel)` · `תוכנית עמוד (PagePlan)` · `מודל עמוד (PageModel)` · `מקרין (Projector)` · `עוגן (sourceRange)` · `נכס (assetId)` · `סמן הערה (noteMarker)` · `גוף הערה (note body)` · `ריהוט עמוד (pageFurniture)`. אין להשתמש באותו שם לנתונים שונים או בשמות שונים לאותו מושג (כיום: word/box/token; line/row; page/band — ליישוב בשלב 2).

## 9. סיכוני מעבר מרכזיים (מקושרים לרגיסטר הכפילויות)

| סיכון | מקור | הקלה |
|---|---|---|
| סחף תוצאה באיחוד מדידה | D1, D13 | parity חוזה לפני/אחרי; נעילות cross-check |
| שבירת שורות שונה מהמקור | KP מול גרידי | shadow comparison (שלב 9); סיווג כל הבדל |
| אובדן יכולת מורשת (שערים/גיליון/מרזב) | מונולית מורשת | הכלה מלאה בחוזה (§6-9); מטריצת קבלה לכל סוג |
| פער Node↔דפדפן | F-BL3 | מדידה קנונית אחת (שלב 3) — הפער נעלם מעצם האיחוד |
| שני מנועים חיים במקביל | הפיצול `pipeline.js:123-126` (מורשת=ברירת מחדל) | adapter כניסה יחיד (§4); צינור אחד עד שלב 9 |
