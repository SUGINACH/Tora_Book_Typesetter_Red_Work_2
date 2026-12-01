# פרומפט ביצוע — שלב B: ביצועים

> פרומפט מוכן להדבקה לסוכן ביצוע, אחד לכל שלב. נגזר מ-`docs/production-v3/PRODUCTION_PLAN_V3_2026-12-01.md` (01.12.2026). אל תתחיל שלב שתנאי הכניסה שלו לא התקיימו.

**מטרת השלב:** עמידה ביעד הביצועים (AC-6) בלי לשנות פלט. B-01 לבדו מחזיר פי 7–9 בספרים עד 200 עמ׳ (mid_long: 50.4 שנ׳ עם המלצות, 5.4 בלעדיהן). B-02 עד B-05 ו-B-07 אסור להם לשנות פלט; B-06 כבר בוצע (D-128). בכל משימה בשלב הזה, הפלט חייב להיות זהה לטבלת הבסיס.

## 1. מי אתה, איפה עובדים ומה מחייב

אתה סוכן ביצוע בריפו `SUGINACH/Tora_Book_Typesetter_Red_Work_2`. כל העבודה נעשית בענף הביצוע `fix/pdf-header-baseline-20261127`:

```bash
git fetch origin
git checkout fix/pdf-header-baseline-20261127
git pull --ff-only
```

**מקורות סמכות, לפי הסדר:**

1. `docs/production-v3/FINAL_GOAL_V3_2026-12-01.md` (מסמך המטרה) ו-`docs/production-v3/PRODUCTION_PLAN_V3_2026-12-01.md` (התכנית) — המסמכים העדכניים והמחייבים לביצוע (D-129). פרומפט זה נגזר מהתכנית. מצאת ביניהם סתירה? עצור ודווח; אל תכריע לבד.
2. `DECISIONS.md` — החלטה מפורשת של המשתמש שנרשמה אחרי 01.12.2026 גוברת על המסמכים.
3. `ISSUE_REGISTRY.md` ו-`WORKLOG.md` — ראיות בלבד.
4. כל השאר — היסטוריה. בכלל זה `UNIFIED_*`, `FINAL_GOAL_V2_2026-11-30.md`, `CHECKLIST_TO_PRODUCTION_2026-11-30.md` ו-`PRODUCTION_*` (בענף `docs/unified-final-goal-and-plan-20261129`), התכנית הפורנזית שבשורש הריפו, `spec/00_CURRENT_ENGINE_COMPLETION_PLAN.md`, `spec/agent-prompts/*`, ו-`spec/UNIFIED_REQUIREMENTS_REGISTER_2026-11-30.md` (לעקיבות בלבד). את `CHECKLIST_TO_PRODUCTION` לא מעדכנים עוד: המעקב נעשה ב-WORKLOG וב-ISSUE_REGISTRY לפי מזהי התכנית (A-01 עד G-06).

**לקרוא לפני שמתחילים:** בתכנית — «כללי עבודה מחייבים», הסעיף של שלב B, «נוהלי אימות V-1 עד V-13» ו«סיכונים ומענה». במסמך המטרה — «עקרונות מנוע מחייבים» (E-1 עד E-9), «קריטריוני קבלה ותנאי עצירת שחרור» ו«החלטות פתוחות להכרעתך».

## 2. מחוץ להיקף

- **רישוי גופנים** אינו חלק מפרומפט זה, ויוסדר בנפרד בשלב מאוחר (D-130). אל תבצע בו שום פעולה ואל תדווח עליו, גם אם הוא מופיע במסמכים.
- משימות של שלבים אחרים. תקלה ששייכת לשלב אחר נרשמת ב-`ISSUE_REGISTRY.md` עם מזהה המשימה שלה, וממשיכים.
- מיזוג ל-`main` — רק במשימה G-06, ורק אחרי אישור כתוב של המשתמש.

## 3. תנאי כניסה

- שער A עבר: טבלת הבסיס המלאה ב-`OPERATIONS.md` (A-03); ערכה v2 עם `perf.sh` (A-05); החלטות Q-PERF ו-Q-REC רשומות, או ברירות המחדל הזמניות שלהן (A-06).
- **מקבילות עם שלב C:** מותר רק על קבצים נפרדים. B-02 נוגע ב-`core/pipeline.js`, `layout/structural-stamps.js` ו-`core/materialize.js`; C-02 נוגע ב-`core/materialize.js`, ו-C-05 ב-`layout/dp-planner.js`. אל תעבוד על אחד משלושת הקבצים האלה בזמן שסוכן אחר עובד עליו.

**פרוטוקול מדידה בשלב הזה:** לפני ואחרי — על אותה מכונה, עם אותה גרסת Node ואותם דגלי heap; חציון של 3 ריצות (`perf.sh`); בכל רישום — מעבדים, זיכרון ו-`node --version`. פרופיל CPU (`node --cpu-prof`) מותר כאבחון ידני. הנתיבים יחסיים ל-`red-build/src/engine/`.

## 4. המשימות

**סדר:** B-01 ← B-02 ← B-03 ← B-04 ← B-05 ← B-07 ← מדידת השער ← B-08 (רק לפי החלטה) ← B-09.

### B-01 — המלצות עריכה רק לפי בקשה

היום ההמלצות רצות תמיד, אלא אם `env.noRecommendations === true`, והממשק לא מעביר את הדגל. מתקנים את התנאי מ-opt-out ל-opt-in:

```js
// core/pipeline.js (~1560) — מ-opt-out ל-opt-in
let recommendations = null;
if (env && env.wantRecommendations === true) {
  recommendations = computeEditingRecommendations(
    rawText, settingsIn || {},
    { pages, ledger, layoutHash: finalHash },
    { force: env.forceRecommendations === true,
      shouldCancel: env.shouldCancel || null,
      env: { typographyRuntime: env.typographyRuntime || null, assets: env.assets || null } });
}
```

- `audit/editing-recommendations.js`: בלולאת הניסיונות (שורות 201–203) בודקים `opts.shouldCancel && opts.shouldCancel()` לפני כל עימוד ניסיון; ביטול מחזיר `{ computed: false, reason: 'cancelled', ... }`. `MAX_DRY_RUNS = 8` ושומר הגודל (`MAX_PAGES_GUARD = 200`) נשארים. מעל 200 עמ׳ מוצגת סיבת השומר בעברית — לא כישלון שקט.
- Worker: הודעה חדשה `recommendations` עם מזהה בקשה, שמחשבת על התוצאה האחרונה (טקסט, הגדרות, עמודים, ledger, layoutHash) **בלי עימוד בסיס נוסף**, ותומכת בביטול. קבצים: `red-build/src/ui/worker-protocol.js` (~124), `engine-worker-main.js`, `worker-client.js`.
- ממשק: `red-build/src/ui/testing-tab.js` (התצוגה הקיימת בשורות ~273–330) מקבל כפתור «חשב המלצות» וכפתור «בטל». `app-shell.js:1139` מפסיק לצפות להמלצות בתוצאת העימוד.
- אם Q-REC = גם ברקע: חישוב ב-`requestIdleCallback` אחרי הצגת התוצאה, רק לפרקים עם ממצאים, עם ביטול. אחרת — כפתור בלבד.
- **שער:** חתימות זהות; mid_long ב-shaped עד 6 שנ׳ ב-Node (חציון 3); הכפתור מחזיר המלצות; הביטול עוצר תוך עימוד ניסיון אחד (V-8 אחרי פריסה).

### B-02 — רישום מדידה לכל typeset

היום נוצר `new MeasureAPI(..., 'font-metrics')` בכל קריאה: `core/pipeline.js:945` (תוכן עניינים — מופע חדש לכל מדידה), `core/pipeline.js:305`, `layout/structural-stamps.js:39–44` (`measureOfFamily`, שנקרא בשורות 99, 407, 473, 522, 567, 608), ו-`core/materialize.js:219, 394, 482`. המטמון `MeasureAPI.forFamily` (`typography/measure-api.js:355`) גלובלי לתהליך ואינו מתרוקן כשההגדרות משתנות בין עימודים — לכן לא משתמשים בו כאן.

```js
// core/measure-registry.js (חדש) — נוצר פעם אחת בתחילת typeset ועובר ב-ctx
const { MeasureAPI } = require('../typography/measure-api');
function createMeasureRegistry(settings) {
  const byKey = new Map();
  return function measureFor(family, impl = 'font-metrics') {
    if (!family) return null;
    const key = family + '|' + impl;
    let m = byKey.get(key);
    if (!m) { m = new MeasureAPI({ ...settings, 'body-font': family }, impl); byKey.set(key, m); }
    return m;
  };
}
module.exports = { createMeasureRegistry };
```

- נוצר ליד המופע הראשי (`core/pipeline.js:261`) ומועבר לחותמות ול-materialize; כל אתר שנמנה למעלה עובר ל-`measureFor(fam)`. בתוכן העניינים: `(t, sz) => measureFor(fam).measureTextWidth(t, sz)`.
- המדידות האלה קבועות ל-`'font-metrics'` גם כשהנתיב shaped. האם המקרין מצייר אותן בלי עיצוב — נבדק ב-C-02; לא משנים את זה כאן.
- **שער:** חתימות זהות; הבנאי של `MeasureAPI` מתחת ל-0.5% מהפרופיל.

### B-03 — מפתחות מטמון זולים

- `typography/measure-api.js:582` `_itemCacheKey`: מחליפים את `_canonicalStringify` (שורה 447) של payload, constraints ו-style במפתח של השדות שמשפיעים על המדידה בלבד: `kind|styleId|text|constraintsKey`.
- `styleId` מ-`WeakMap` (אובייקט סגנון ← מספר), עם קנוניזציה פעם אחת לכל אובייקט.
- **לפני הכתיבה:** מפה מתוך `measureItem` את כל השדות שהמדידה קוראת, וכלול את כולם במפתח. אובייקט סגנון שמשתנה אחרי השימוש הראשון ישבור את המטמון — לכן הרצת `verifyImmutability` (B-04) היא חלק מהשער.
- **שער:** חתימות זהות; מנגנון המטמון מתחת ל-5% מזמן ה-CPU.

### B-04 — הקפאה עמוקה רק במצב אימות

- `typography/measure-api.js:629` `_deepFreeze` ו-`typography/shaped-run.js:555` `deepFreeze`: רק כאשר `env.verifyImmutability === true`; אחרת `Object.freeze` לרמה העליונה בלבד. הדגל מגיע מ-env של ה-typeset (למשל setter במודול שנקרא בתחילת `typeset`).
- ב-ShapedRun ההקפאה כבר צומצמה ב-D-128; נותר בעיקר `_deepFreeze` של מטמון המדידה.
- הרצה אחת עם הדגל בכל שער מוודאת ששום קוד לא משנה תוצאה.
- **שער:** חתימות זהות; זמן GC נרשם לפני ואחרי (מהפרופיל או מ-`--trace-gc`).

### B-05 — מטמון עיצוב ברמת המילה, עם תעודת שקילות

ב-very_long יש 363,232 מילים, ורק 36,364 מהן ייחודיות (10%).

```js
// typography/shape-memo.js (חדש) — מטמון עיצוב למילה, ביחידות הגופן (לא תלוי בגודל)
// מפתח: חתימת גופן | features | כיוון | כתב | שפה | דגלי קצה-שורה | טקסט
// ערך: { gids: Uint16Array, adv: Int32Array, dx: Int32Array, dy: Int32Array, cl: Uint32Array, upem }
const memo = new Map();
function shapeWord(req, shapeFresh, verify) {
  const key = `${req.fontHash}|${req.features}|${req.dir}|${req.script}|${req.lang}|${req.edge}|${req.text}`;
  let hit = memo.get(key);
  if (!hit) { hit = shapeFresh(req); memo.set(key, hit); }
  else if (verify && verify.sample()) verify.compare(hit, shapeFresh(req)); // תעודת שקילות
  return hit;
}
```

- `fontHash` = ה-SHA-256 של קובץ הגופן שהשכבה כבר מחזיקה (`run.font.sourceHash` ב-`typography/harfbuzz-shaper.js`). מילה עם כמה קטעי גופן — מפתח לכל קטע.
- המטמון יושב מעל `createShapedRunFromTyped` (`typography/shaped-run.js:695`); הערכים מומרים לפיקסלים רק בשימוש.
- **בדיקה מקדימה:** מהי יחידת העיצוב היום (`typography/text-item-shaping-plan.js`, `typography/shaping-provider.js`)? אם היא רצף ארוך ממילה, המעבר ליחידת מילה מותנה בתעודה בלי אי-התאמות בשלושת הקורפוסים, כולל קרנינג סביב הרווח.
- **תעודת השקילות:** דגימה קבועה (seed מודפס) שמעצבת מחדש ומשווה גליפים, advances, offsets ו-clusters. 0 אי-התאמות. כל אי-התאמה — עוצרים ומדווחים; לא מוסרים את התעודה כדי «לעבור».
- **שער:** very_long ב-shaped עד 20 שנ׳, יחד עם B-02 ו-B-03; החתימות `b4f5159f` / `2e0b29b8` (והמלאות מ-A-03) זהות; 0 אי-התאמות בתעודה.

### B-06 — בוצע (D-128, `5ce48d7`)

ליבת `ShapedRun` במערכים טיפוסיים. אומת: 32.0 שנ׳, 2.37GB, חתימות זהות. **נותר:** זיכרון שיא עד 2GB (חלק משער B). אם אחרי B-02 עד B-05 הזיכרון עדיין מעל 2GB — דווח עם סיכום heap snapshot ועצור להחלטה; אל תשנה מבנים לבד.

### B-07 — modelSha ו-modelHash במעבר אחד

היום `modelHash` (`core/pipeline.js:1665–1678`) מסריאלז את כל ה-PageModel, ו-modelSha מחושב שוב מחוץ למנוע. מחשבים את `JSON.stringify` של כל עמוד פעם אחת ומזינים בו שני hash: modelSha (עמודים בלבד) ו-modelHash (עמודים ואחריהם `model.document`). המנוע מחזיר גם `modelSha`, והרתמה מפסיקה לסריאלז שוב.

- **שער:** שני הערכים, במלואם, זהים לבסיס.

### B-08 — מותנה: עימוד פרקים במקביל

**מתחילים רק אם** אחרי B-02, B-03 ו-B-05 very_long עדיין מעל 20 שנ׳, **וגם** המשתמש החליט על כך ב-Q-PERF (שורה ב-DECISIONS). בלי החלטה — עוצרים ומחזירים אליו את המספרים.

H2 פותחת תמיד עמוד חדש, ולכן כל פרק מעומד בלי תלות בקודמו — חוץ ממצב נכנס קטן: מונה הערות לפי מדיניות האיפוס, מונה הסימנים והקשר הכותרות העליונות. מעמדים פרקים במקביל (`worker_threads` ב-Node, Web Workers בדפדפן), ממזגים בסדר קבוע, ומריצים מעבר אחרון למספור, תוכן עניינים וכותרות. אותו מטמון פרקים מאפשר עימוד חוזר של הפרק שנערך בלבד.

- **שער:** modelHash של מקבילי = טורי, ביט-לביט; האצה של 1.6 לפחות ב-2 מעבדים.

### B-09 — הרצה בדפדפן חי

mid_long ו-very_long במועמד הפרוס (פריסה לפי סעיף 6): זמן מלחיצה על ⚡ עד תצוגה, וזיכרון (מנהל המשימות של Chrome).

- **שער:** בלי קריסה; הערכים נרשמים (V-8, V-13).

## 5. שער השלב (= AC-6)

- חציון של 3 ריצות ב-Node: very_long עד 20 שנ׳; mid_long עד 5 שנ׳; זיכרון שיא עד 2GB; כל החתימות זהות לבסיס.
- הרצה אחת עם `verifyImmutability` עוברת בלי חריגה.
- B-09 רשום, בלי קריסה בדפדפן.
- אם אחרי B-02, B-03 ו-B-05 very_long עדיין מעל 20 שנ׳ — עוצרים ומחזירים למשתמש (Q-PERF) עם המספרים; B-08 רק לפי החלטתו.

## 6. כללים מחייבים (קבועים בכל השלבים)

1. **אסור:** GitHub Actions או CI; `npm test`; הרצה של קובצי בדיקה קיימים; סוכני בדיקה; E2E אוטומטי; coverage; benchmark; קובצי בדיקה חדשים; סקריפט אימות בתוך הריפו. חריגה רק אם `DECISIONS.md` מתיר אותה במפורש.
2. **מותר (Q9):** קריאת מקור; הרצת מנוע ידנית ב-Node; הפקת HTML ו-PDF מהמוצר; ניתוח קריאה-בלבד של PDF ו-HTML (PyMuPDF, pdfplumber, fontTools, pdftotext); שימוש חי בדפדפן במועמד הפרוס; פרופיל CPU ידני (`node --cpu-prof`) לאבחון.
3. **אימות** רק לפי נוהלי V שבתכנית (סעיף 7 כאן), בסקריפטים שמחוץ לריפו. בכל רישום: גרסת Node, מכונה (מעבדים וזיכרון) וגרסת הרתמה.
4. **שינוי שלא נועד לשנות עימוד:** layoutHash, modelSha ו-modelHash זהים לבסיס בשלושת הקורפוסים × shaped/table (V-3). **שינוי מכוון:** מספר עמודים לפני ואחרי, צילומי V-7 של העמוד הראשון שהשתנה ועוד 5, ואישור המשתמש — בלי האישור המשימה לא נסגרת.
5. **ברירות מחדל והגדרות:** אין שינוי ברירת מחדל בלי החלטה ב-`DECISIONS.md`. מפתח הגדרה חדש נכנס דרך `red-build/src/engine/core/settings-registry.js`, נכתב בקטלוג (`spec/קטלוג-רכיבי-מסמך-הגדרות-עימוד.data.json` ו-`.html`) באותו קומיט, נצרך במנוע במקום אחד, וברירת המחדל שלו שומרת את העימוד הקיים.
6. **עקרונות E-1 עד E-9** (מסמך המטרה): מנוע אחד, בלי shim ובלי פריסת צל; בלי טלאים — אין תיקון DOM אחרי פריסה, אין CSS columns או float, אין החלטת עימוד בתוך מקרין; מדידה = דיו; חוזה פריט אחיד; דטרמיניזם; אפס אובדן, וכל השמטה מוצהרת; שקיפות (ledger, events, plannerTrace); משמעת הגדרות. **כללים שאינם ניתנים להפרה:** כותרת עליונה מעל הקו, תמיד (D-116, לעולם לא להפוך); פוליו בגימטריה בלי גרש (D-108, D-118); אין מקף בסוף שורה; שורה חתוכה (p-cut) מיושרת לשני הצדדים תמיד; באיזון לא מעבירים מילה בודדת; חריגת גובה = פסילה.
7. **פרוטוקול שינוי מנוע** (של המשתמש, 27.10): הגדרת הבעיה והחריגים ← זיהוי אמין, עדיף גאומטרי ← איתור השלב והסיבה ← פתרון מינימלי בתוך הצנרת האחת ← אימות ← תופעות לוואי בשלושת הקורפוסים ← ניתוח הצלחה חלקית. שינוי שמפר עיקרון E נפסל, גם אם הוא «עובד».
8. **קומיטים:** כל קומיט מסומן `[skip ci]` ונוחת בענף הביצוע בלבד; ההודעה מתחילה במזהה המשימה (למשל `B-01:`). בלי force push ובלי rebase של קומיטים שכבר נדחפו; אם הדחיפה נדחתה — `git pull --no-rebase` ושוב דחיפה. כל הענפים נשמרים.
9. **סוכנים במקביל:** רק על קבצים נפרדים. שני סוכנים לעולם לא עובדים בו-זמנית על `layout/dp-planner.js`, `core/materialize.js` או `core/pipeline.js` (תחת `red-build/src/engine/`).
10. **החלטה שלא הוכרעה** — עצור ושאל את המשתמש. אל תמציא ברירת מחדל ואל תבחר בשמו.
11. **סטטוסים:** «דווח» — אתה; «אומת» — רק אחרי בדיקה של מי שלא כתב את השינוי (סוכן אחר או המשתמש); «אושר» — רק המשתמש. לעולם אל תסמן «אושר» בעצמך.
12. **פריסה** (רק כשמשימה דורשת בדיקה באתר החי): בנייה ← `ASSET_VERSION` (ב-`browser-entry.js` וב-`index.html`) ← באנדלים ← build-info ← העתקה ל-`gh-pages` ← V-1, לפי `OPERATIONS.md`. קומיט הפריסה מסומן `[skip ci]`.

## 7. ערכת האימות ונוהלי V

הסקריפטים נשמרים **מחוץ לריפו**. ערכה v1 (`run.js`, `pdfcheck.py`, `letters.py`) נמצאת בקובץ `verify-scripts.zip` בשורש ענף התכניות `docs/unified-final-goal-and-plan-20261129`. אחרי A-05 יש ערכה v2 (`--no-rec`, `--pages`, שלוש החתימות במלואן, `tokens.py`, `textlayer.py`, `perf.sh`), במקום שהמשתמש קבע ב-A-06.

```bash
REPO=$(git rev-parse --show-toplevel)
mkdir -p ~/imud-verify && cd ~/imud-verify
git -C "$REPO" show origin/docs/unified-final-goal-and-plan-20261129:verify-scripts.zip > verify-scripts.zip
unzip -o verify-scripts.zip
echo '{"measure-impl":"table"}' > table.json
# כל קורפוס × shaped (ברירת המחדל) ו-table. very_long צריך heap גדול:
node --max-old-space-size=6144 run.js "$REPO/red-build" "$REPO/audits/very_long_test_text.txt" out/vl_shaped
node --max-old-space-size=6144 run.js "$REPO/red-build" "$REPO/audits/very_long_test_text.txt" out/vl_table table.json
node run.js "$REPO/red-build" "$REPO/audits/mid_long_test_text.txt" out/mid_shaped --pdf --geo
python3 pdfcheck.py out/mid_shaped/out.pdf
python3 letters.py "$REPO/audits/mid_long_test_text.txt" out/mid_shaped/out.pdf
```

**הקורפוסים:** `audits/no_long_test_text.txt` (50 עמ׳), `audits/mid_long_test_text.txt` (129 עמ׳, בלי שורות מטא-דאטה), `audits/very_long_test_text.txt` (658 עמ׳).

**שלוש החתימות:** layoutHash — חלוקת המילים לטורים (`r.layoutHash`); modelSha — SHA-256 על `JSON.stringify` של כל עמוד ב-PageModel, ברצף (הנוסחה של `run.js`; v1 מדפיסה 16 תווים); modelHash — `r.modelHash`, עמודים ואחריהם `model.document` (`core/pipeline.js:1665–1678`).

**טבלת הבסיס** (8 תווים ראשונים; נמדדה ב-`8c1c37f4` ושוב ב-`6fb94084`, Node 22, `run.js` v1). אחרי A-03 — הטבלה המלאה (64 תווים, כולל modelHash) ב-`OPERATIONS.md` היא הבסיס:

| קורפוס | מדידה | עמודים | layoutHash | modelSha |
| --- | --- | --- | --- | --- |
| no_long | shaped | 50 | dc1810c0 | 1ee8c981 |
| no_long | table | 50 | dc1810c0 | aae6db76 |
| mid_long | shaped | 129 | bf498be1 | 19a13caa |
| mid_long | table | 129 | 4863d784 | 8c11a8b1 |
| very_long | shaped | 658 | b4f5159f | 2e0b29b8 |
| very_long | table | 658 | bf890192 | bd924f11 |

**נוהלי V** (הפירוט המלא בתכנית):

| נוהל | בודק | עובר כאשר |
| --- | --- | --- |
| V-1 | מקור ↔ באנדל ↔ אתר פרוס | בנייה חוזרת בלי diff; גרסה אחת בכל המקומות; sha256 זהה בעץ, ב-gh-pages ובאתר |
| V-2 | ריצת מנוע ×2 | pages, layoutHash, modelSha, modelHash זהים; contentPreserved=true |
| V-3 | A/B בין שני SHA, שלושה קורפוסים × shaped/table | שינוי לא מכוון: אותם ערכים; מכוון: מספר עמודים רשום ו-V-7 |
| V-4 | תקינות PDF (`pdfcheck.py`) | כל הגופנים מוטמעים; 0 תווי החלפה; 0 קישורים מנוונים; 0 חריגות מהעמוד |
| V-5 | ספירת אותיות (`letters.py`) | missing=0 (ספירה בלבד, לא סדר — לכן גם V-11) |
| V-6 | גאומטריה (`run.js --geo`) | כל עמוד עם טור ריק או שורה בודדת מוסבר במדיניות |
| V-7 | עיון חזותי (`pdftoppm -r 110`) | אין חפיפה או חריגה; מיקומים תואמים להגדרות; תמונות מצורפות |
| V-8 | תרחיש בדפדפן חי, חלון פרטי | כל בקשה `?v=` = ASSET_VERSION; 0 שגיאות Console; modelHash = Node |
| V-9 | השפעת הגדרה (קובץ overrides) | ערך שאינו ברירת מחדל משנה modelSha או PDF; החזרה מחזירה את הבסיס; הפקד נשמר אחרי רענון |
| V-10 | תצוגה מול PDF, אותו עמוד וקנה מידה | סטיית מילה עד 0.5px |
| V-11 | רצף טוקנים ועוגנים מול המקור (`tokens.py`) | רצף המילים עם ניקוד וטעמים זהה, פרט להמרות מוצהרות (סמני הערות, `##…##`) |
| V-12 | שכבת הטקסט (`textlayer.py` + העתקה ידנית מ-Chrome) | ב-5 עמודים אקראיים: כל המילים בסדר אותיות נכון, עם רווחים ופיסוק במקום |
| V-13 | ביצועים (`perf.sh`) | חציון של 3 ריצות לכל קורפוס, עם זמן וזיכרון שיא; בדפדפן — זמן מלחיצה על ⚡ עד תצוגה |

## 8. דיווח

**ב-`WORKLOG.md`, בעברית, רשומה לכל משימה:**

- מזהה המשימה; SHA לפני ואחרי; גרסת Node; מכונה (מעבדים, זיכרון); גרסת הרתמה.
- הפקודות שהרצת והפלט המלא שלהן.
- layoutHash, modelSha ו-modelHash לפני ואחרי, לשלושת הקורפוסים × shaped/table, כל ערך עם שם החתימה.
- זמנים וזיכרון (V-13) — אם המשימה נוגעת בביצועים.
- מה נפתח בעין (V-7), עם נתיבי התמונות.
- שורת `ISSUE_REGISTRY.md` מעודכנת, בסטטוס «דווח».

**בסוף השלב — דוח קצר למשתמש, בעברית:** לכל משימה SHA וסטטוס; מצב השער — עבר או לא, עם המספרים; מה נשאר פתוח; ושאלות שממתינות לו. צרף את תמונות V-7 שדורשות את אישורו.

## 9. מתי לעצור ולשאול

- החלטה שלא הוכרעה: שאלה מסעיף «החלטות פתוחות» במסמך המטרה, או כל ברירת מחדל חדשה.
- שינוי שאמור להיות זהה-פלט משנה חתימה כלשהי — אל תדחוף; דווח עם ההפרש ועם העמוד הראשון שהשתנה.
- שינוי מכוון שמשנה עמודים מעבר למה שהמשימה מגדירה.
- סתירה בין הפרומפט, התכנית, מסמך המטרה ו-`DECISIONS.md`.
- משימה שאי אפשר לבצע בלי אחד הדברים האסורים בסעיף 6.
- אחרי B-02, B-03 ו-B-05 very_long עדיין מעל 20 שנ׳ — חזרה למשתמש (Q-PERF) לפני B-08.
- אי-התאמה כלשהי בתעודת השקילות של B-05.
- זיכרון שיא מעל 2GB אחרי B-02 עד B-05.
