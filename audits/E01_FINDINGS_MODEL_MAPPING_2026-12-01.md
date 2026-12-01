# E-01 — מודל ממצאים אחד: מיפוי סוגי הממצא ההיסטוריים לסוגי היום (AC-H2)

**תאריך:** 01.12.2026 (ערב) · **משימה:** ‏E-01 · **בסיס קוד:** ‏`c18a0d41` (ענף הביצוע) · **Node:** ‏v24.22.3 · **מכונה:** 2 מעבדים / 4GB.
**ראיה:** קריאת קוד (E2) + הרצות מנוע בפועל (gate.js / kindstatus / recdump / seqcheck — סקריפטים מחוץ לריפו).
**מקורות היסטוריים:** הבודקים הגיאומטריים של הריפואים — Yellow ‏(`geometry-audit.js` 19 סוגים + `geometry-audit-extra.js` 4 סוגים ייחודיים + סמן שגיאה פנימי), ‏Gold ‏(20), ‏Green ‏(22), ‏Orange ‏(20), ‏IMUD-archive ‏(18; תת-קבוצה). הושווה מול Monster §7.1 ותוספת המחקר Rev3 ‏(N-2).

## 1. יישוב הספירה — «31» מול הקוד

ההכרעה AC-H2 (תוספת מחקר Rev3, 30.11, רמת ראיה E1 — התאמת שמות בלבד) מנתה **31** סוגי ממצא היסטוריים. חילוץ מלא מהקוד של חמשת הבודקים ההיסטוריים נותן **32 שמות ממצא נפרדים**: ל-Green היו שני שמות לסובלנות-העיגול (`containment-rounding` בכולם; ‏`tolerated-containment-rounding` ייחודי ל-Green) — סביר שבספירת המחקר נספרו כאחד. טבלת Monster §7.1 עצמה (26 לטענתה) מחסירה גם את `page-underfill` של Gold (קיים בקוד) ואת שני סוגי ה-containment המוקצים במשתנה. **המיפוי להלן מכסה את כל 32 השמות** — קבוצת-על של 31 הנדרשים — ועוד סמן שגיאה פנימי אחד (`audit-extra-error` של Yellow) שאינו סוג ממצא כלל.

## 2. מודל הממצאים של היום (שכבות)

מקור אמת אחד לשמות בעברית: `red-build/src/audit/report-schema.js` ‏(`GEOM_KIND_NAMES`, 45 שמות; `NON_FINDINGS` = `terminal-residual`, ‏`containment-rounding`).

**א. סוגי ledger שהמנוע פולט בעימוד — 44** (מנופקים ע"י `ledger.create`):
- `protections-matrix.js`: widow-top, widow-bottom, orphan-top, orphan-bottom, runt-line, note-marker-line-break, reading-order-break, paren-cross-boundary, column-imbalance, page-underfill
- `dp-planner.js`: margin-item-without-host, heading-escort, fn-anchor-compromise, containment, fn-degenerate, fn-tail-overflow, fn-out-of-order, chapter-end-residual, rollback-compromise, h7-without-host, h7-host-not-placed
- `retreat-loop.js`: rollback-compromise (הקפאת תנודה / תקרת לולאה)
- `candidate-generator.js`: candidate-rejected (ספר דחיות מועמדים — אבחון, לא ממצא פלט)
- `ornament-plan.js`: ornament-rejected, ornament-ink-missing, ornament-asymmetry, ornament-overflow, ornament-overlap
- `numbering-audit.js`: pn-overflow, pn-sequence
- `pipeline.js`: settings-verification, line-engine, metadata-missing, page-item-contract, page-model-invalid, sparse-line, text-completeness, h7-conversion-missing (ברירת מחדל של m.kind)
- `toc-builder.js`: toc-overflow, toc-budget-exceeded, binding-parity-shift
- `endnote-pages.js`: endnote-pagination, endnote-duplicate-marker
- `side-notes.js`: side-note-overflow

**ב. מוצהרים כלא-ממצא (NON_FINDINGS):** ‏`terminal-residual` (שארית סופית מותרת), ‏`containment-rounding` (חריגת עיגול 10px). השמות נשמרים בקטלוג לצורך דוחות היסטוריים בלבד.

**ג. אירועים — תיקונים, לא ממצאים:** ‏`seam-widow-orphan-fix` (העברת שורה/שתיים בתפר טור/עמוד — D-161 שלב 1), ‏`chapter-end-pull` / `chapter-end-push` (סולם סוף-פרק C-05/D-133 ופס H3 — D-162), ‏`block-place`, ‏`split-candidate` ועוד (`r.events.events`). אירועי `materialize-fallback-*` — חוזה: **0** חייבים להיות (כל מופע = הפרת חוזה).
הערה לקורא הדוח: רשומת ledger במצב `persists` שנוצרה בהקפאת תנודה (`oscillation freeze`) עלולה להיות **מיושנת** — הפלט הסופי תקין למרות שהרשומה נשארה. לפני דיווח ממצא מה-ledger חובה לאמת בפלט עצמו (`seqcheck.js`, ‏`escort.js`, ‏`widows.js`, ‏`segs2.js`). כמו כן: מספר העמוד ב-ledger/במתכנן אינו מספר העמוד הסופי (עמודי תוכן-עניינים ושערים נוספים אחר כך).

**ד. סורקי ממשל (audit/scanners.js):** dead-control, phantom-key, ghost-key, orphan-mechanism — נבדקים על קוד המקור, לא על עימוד.

**ה. אבחוני מקרין (output/pagemodel-dom-renderer.js, ל-Console):** ‏pmr-shaped-gid-missing, pmr-shaped-gid-outline-error, pmr-shaped-font-missing, pmr-shaped-font-parse-failed, pmr-shaped-provider-missing, pmr-shaped-no-svg-api, pmr-decoration-ink-missing, pmr-line-not-projected, pmr-side-note-without-lines, pmr-margin-line-orphan.

**ו. גלאים חיצוניים (ערכת אימות v2 + סקריפטי עזר, מחוץ לריפו):** ‏gate.js (violations, fallback, emptyBrackets, markerPlaceholders), widows.js, segs2.js, seqcheck.js, escort.js, splitnotes.js, ce_events.js, wincount.js, coldef.js; ‏pdfcheck.py (V-4), letters.py (V-5), tokens.py (V-11), textlayer.py (V-12).

**ז. 19 שמות קטלוג בלי פלט פעיל** — כולם מטופלים בטבלת המיפוי להלן (הוחלפו/מנגנון אחר/שמור להיסטוריה). פער מסומן ל-E-02: ‏**18 סוגי ledger נפלטים אינם בקטלוג השמות העבריים** ‏(binding-parity-shift, candidate-rejected, endnote-duplicate-marker, fn-anchor-compromise, fn-degenerate, fn-tail-overflow, h7-host-not-placed, h7-without-host, line-engine, margin-item-without-host, ornament-ink-missing, ornament-rejected, page-item-contract, page-model-invalid, page-plan-invalid, settings-verification, toc-budget-exceeded, toc-overflow) — הלשונית תציג את שם הקוד עד שייקבעו שמות עבריים.

## 3. טבלת המיפוי — 32 סוגי הממצא ההיסטוריים (AC-H2)

«מצב» לפי AC-H2: **קיים כ-** ‏/ ‏**הוחלף** ‏/ ‏**בוטל בהחלטה** ‏/ ‏**מגבלה**. חומרה לפי סיווג E-01 (סעיף 4).

| # | סוג היסטורי | מקור | מצב היום | שקול במודל של היום | חומרה |
|---|---|---|---|---|---|
| 1 | widow | כולם | קיים כ- | ‏`widow-top` / `widow-bottom` ‏(ledger, protections-matrix; מנועעים כעת ע"י בקרת התפר — D-161 שלב 1; גלאי `widows.js` מחוץ לריפו) | בינוני |
| 2 | orphan | כולם | קיים כ- | ‏`orphan-top` / `orphan-bottom` ‏(ledger; כמו 1) | בינוני |
| 3 | imbalance | כולם | קיים כ- | ‏`column-imbalance` ‏(ledger) | בינוני |
| 4 | sparse-line | כולם | קיים כ- | ‏`sparse-line` ‏(ledger, pipeline) | בינוני (עוגן התכנית) |
| 5 | overlap | כולם | הוחלף | חפיפת תיבות → ‏`containment` ‏(קיבולת) + בדיקות גיאומטריה של חוזה הפריט (`page-item-contract`) + ‏V-4 חריגות עמוד | חמור |
| 6 | page-overflow | כולם | הוחלף | יציאה מגבולות העמוד → ‏`page-item-contract` ‏(חוזה פריט) + ‏pdfcheck.py ‏`out_of_page` ‏(V-4); חריגת גובה = פסילה (כלל E) | חמור |
| 7 | page-underfill | ‏Gold | קיים כ- | ‏`page-underfill` ‏(ledger) — סף `underfill-threshold`=40 ‏(D-156) | בינוני (עוגן התכנית) |
| 8 | pn-overflow | כולם | קיים כ- | ‏`pn-overflow` ‏(ledger, numbering-audit) — טקסט באזור הפוליו | חמור |
| 9 | fn-overflow | כולם | קיים כ- | ‏`fn-tail-overflow` ‏(ledger — זנב הערות חורג מהמרזב) | חמור (אזור ההערות) |
| 10 | fn-line-overflow | כולם | הוחלף | שורות הערה נמדדות במנוע השורות; חריגה → ‏`line-engine` ‏(endnote-body) + ‏`fn-tail-overflow` | חמור |
| 11 | fn-page-overflow | כולם | הוחלף | חציית גבול עמוד → ‏`fn-tail-overflow` + `endnote-pagination` + `fn-anchor-compromise` | חמור |
| 12 | fn-pn-overflow | כולם | הוחלף | הפרדת הערות/פוליו קבועה בגיאומטריית הריהוט; הפרה → ‏`page-item-contract` | חמור |
| 13 | fn-containment | כולם | הוחלף | הכלת תיבות הערה → ‏`footnote-lanes` + ‏`page-item-contract` | חמור |
| 14 | containment | כולם | קיים כ- | ‏`containment` ‏(ledger, dp-planner — שימוש מעל קיבולת) | חמור |
| 15 | containment-rounding | כולם | בוטל בהחלטה | מוצהר **non-finding** («חריגת עיגול 10px»); השם שמור בקטלוג להיסטוריה | לא-ממצא |
| 16 | tolerated-containment-rounding | ‏Green | בוטל בהחלטה | אותו מושג כמו 15 (שני שמות לסובלנות העיגול בהיסטוריה) — נספר אחד ב-non-finding | לא-ממצא |
| 17 | container-gap | ‏Green, ‏Orange | הוחלף | פערי מיכל → מודל הריווח (`gapBeforePx`, משפחת `aq-*`); חריגה → `page-underfill` / `containment` | בינוני |
| 18 | container-overlap | ‏Green | הוחלף | מוזג ב-`containment` (כפי שציין Monster §7.1) | חמור |
| 19 | side-note-overflow | ‏Yellow, ‏Green, ‏Orange | קיים כ- | ‏`side-note-overflow` ‏(ledger, side-notes.js) | בינוני |
| 20 | sparse-page | ‏Yellow, ‏Green, ‏Orange | הוחלף | ‏`page-underfill` ‏(אותו מושג; שם וסף חדשים — 40, ‏D-156) | בינוני (עוגן התכנית) |
| 21 | square-bracket-scope | ‏Yellow, ‏Green, ‏Orange | הוחלף | המרת `[x]` מלאה בפענוח הסמנים; שאריות «`[]` שנותרו» — חוזה שער: ‏gate.js ‏`emptyBrackets`=0 + `markerPlaceholders`=0 (מחוץ לריפו) + ‏`text-completeness` | חמור ([] שנותרו — עוגן התכנית) |
| 22 | square-bracket-unmatched | ‏Yellow, ‏Green, ‏Orange | הוחלף | כמו 21; סוגריים חוצי-שורה → ‏`paren-cross-boundary` ‏(ledger) | חמור |
| 23 | structural-fallback | ‏Yellow, ‏Green, ‏Orange | הוחלף | ‏`materialize-fallback-*` ‏(אירועי חוזה — חייבים 0; gate.js) + ‏`line-engine` ‏(ledger) | חמור (הפרת חוזה) |
| 24 | chain-broken | ‏Yellow (extra) | קיים כ- | ‏`reading-order-break` ‏(ledger, P0-3; גלאי `seqcheck.js`) | חמור |
| 25 | empty-column | ‏Yellow (extra) | קיים כ- | ‏`chapter-end-residual` ‏(ledger — טור ריק, C-05/D-133/D-162; גלאי `segs2.js`) | חמור (עוגן התכנית) |
| 26 | heading-at-bottom | ‏Yellow (extra) | קיים כ- | ‏`heading-escort` ‏(ledger; גלאי `escort.js`) | בינוני |
| 27 | pua-char | ‏Yellow (extra) | הוחלף | תווי ה-PUA הם סימני בקרה פנימיים הנקצצים קנונית לפני כל פלט (`core/pua-text.js` — scrub חובה, BRZ-13); דליפה הייתה באג — נבדקת ב-V-11/V-12; השם `puat-leak` שמור בקטלוג | חמור (אילו דלף) |
| 28 | block-gap | ‏Gold | הוחלף | ריווח בין בלוקים = מודל `gapBeforePx` + ‏AQ; חריגה → `page-underfill`/`containment` | בינוני |
| 29 | ornament-asymmetry | ‏Gold | קיים כ- | ‏`ornament-asymmetry` ‏(ledger, ornament-plan) | בינוני |
| 30 | ornament-overflow | ‏Gold | קיים כ- | ‏`ornament-overflow` ‏(ledger) | בינוני |
| 31 | ornament-overlap | ‏Gold | קיים כ- | ‏`ornament-overlap` ‏(ledger) | בינוני |
| 32 | settings-verification | ‏Gold | קיים כ- | ‏`settings-verification` ‏(ledger, pipeline — שגיאות custom-pages/custom-styles) + סורקי ממשל (ד') + ביקורת ההשפעה E-05 | בינוני |
| — | audit-extra-error | ‏Yellow (extra) | מיושן | סמן שגיאה פנימי של בודק-העזר של Yellow; אינו סוג ממצא ואין דורש מקבילה (בודק יחיד מאוחד) | — |

## 4. סיווג חומרה של סוגי היום (E-01)

**עוגני התכנית (מחייבים):** ‏חמור — טור ריק, מילה שאבדה, ‏`[]` שנותרו, טקסט באזור ההערות/הפוליו, הפרת חוזה, ‏`chapter-end-residual`; ‏בינוני — עמוד דליל, שורה דלילה, ‏`metadata-missing`.
**השלמה מוצעת (לאישורך; בסטטוס «דווח» עד אישור)** לשאר סוגי היום:

| חומרה | סוגי היום |
|---|---|
| **חמור** (נכונות תוכן וחוזה) | text-completeness (cp=false / מילה שאבדה), page-model-invalid, page-item-contract, line-engine, settings-verification, containment, fn-tail-overflow, pn-overflow, reading-order-break, chapter-end-residual, h7-conversion-missing, h7-without-host, h7-host-not-placed, fn-anchor-compromise, fn-degenerate, fn-out-of-order, endnote-duplicate-marker, endnote-pagination, margin-item-without-host, ornament-ink-missing, materialize-fallback-* (אירוע-חוזה), היעדר `[]`-שנותרו בשער (gate) |
| **בינוני** (מראה וטיפוגרפיה) | page-underfill (סף 40), sparse-line, widow-top/bottom, orphan-top/bottom, column-imbalance, runt-line, note-marker-line-break, heading-escort, side-note-overflow, paren-cross-boundary, pn-sequence, ornament-{asymmetry,overflow,overlap}, metadata-missing, toc-overflow, toc-budget-exceeded, binding-parity-shift, page-plan-invalid (אבחון חוזה-תוכנית — חותמת פער 4px; לא בתנאי העצירה), rollback-compromise (אבחון איזון) |
| **אבחון בלבד** (לא ממצא פלט) | candidate-rejected, ornament-rejected, rollback-compromise בהקפאת תנודה, NON_FINDINGS (terminal-residual, containment-rounding) |

## 5. שלושת הפתוחים שהוקצו ל-E-01 — אימות בפועל (01.12, ערב)

**READ-ORDER-VL-01** — הרשומות ההיסטוריות (287 ב-very_long, ‏`b81eeb6`) **נעלמו כליל**: ב-ledger של very_long הנוכחי אין אף רשומת `reading-order-break`, וגלאי הפלט `seqcheck.js` מאשר — ‏`{"pages":658,"readingOrderBreaks":0,"where":[]}`. הסיבה: בקרת התפר של D-161 שלב 1. **חומרה במיפוי: חמור** (סדר קריאה = נכונות תוכן). השארית לרישום: אומת.

**PLAN-INVALID-01** — נמדד מחדש: ‏no_long ‏**0**, ‏mid_long ‏**5**, ‏very_long ‏**20** (ירד מ-56 בבסיס סוף שלב C). כל 25 הרשומות הן **אותו קוד אחד**: ‏`gap-missing-at-block-start` («פתיחת בלוק באמצע טור ללא חותמת פער, צפוי 4px»), במצב `persists` (לא הקפאת-תנודה — אבחון אמיתי של חוזה התוכנית). לא בתנאי העצירה (pageModelValidation/pageItemValidation = 0 בכל הקורפוסים). **מיפוי חומרה מוצע: בינוני** — סטיית ריווח של 4px בתוכנית, בלי אובדן תוכן, בלי חריגת גבולות. ממתין לאישור הסיווג.

**EXT-ENDNOTE-CP-01** — שוחזר ופוענח (no_long, טריגר pattern «של», ‏`_customStyles` עם `layoutMode: 'endnote'`):
- **במצב ההצבה הרגיל (footnotes, ברירת המחדל): אובדן תוכן אמיתי וחמור.** 51→22 עמודים; ‏24,432 מילות קלט מול 7,650 מילים בלבד ב-PageModel כולו (גוף+הערות) — הפסקאות שהותאמו ל-endnote **לא הוצבו בשום מקום** (לא נוצרים עמודי endnotes). הגלאי עובד: ‏cp=false + ‏`text-completeness` ב-diff מלא.
- **במצב `note-placement-mode=endnotes`: התוכן חוזר** — 42 עמודים, מהם 20 עמודי endnotes; ‏cp עדיין false אך הפעם על **אי-התאמה קטנה אמיתית**: ‏144 מופעי מילים חסרים (129 מילים, בעיקר מיליות: על, כל, יש, כן, אינם...) ו-0 עודפים — כלומר לא «נספר פעמיים» אלא הפסד ממשי זעום (0.6%) שמקורו ככל הנראה בסמנים/בפיצול מילים בזרימת ה-endnote המותאמת.
- **מסקנה:** החשד המקורי («חשבונאות בלבד») נדחה — מדובר בשני פגמים: ‏(א) **חמור** — סגנון מותאם במצב endnote מפיל תוכן בברירת המחדל (טריגר רחב); ‏(ב) **בינוני** — הפסד 144 מופעים גם במצב המתוקן. שניהם נרשמים לתיקון במשימה נפרדת (לא ב-E-01); ל-E-01 נדרשה החשבונאות — הושלמה. שאלה פתוחה למשתמש: האם שילוב «סגנון endnote + מצב הצבה footnotes» צריך להידחות בשגיאה עברית, להחיל endnotes אוטומטית, או להישאר כפי שהוא.

## 6. ראיות (פקודות ופלט, מחוץ לריפו)

- ‏gate.js ‏(נתיב ייבוא, shaped) על שלושת הקורפוסים: ‏`violations:0, fallbackEvents:0, emptyBrackets:0, markerPlaceholders:0, cp=true` בכולם; סוגי ledger בפועל — no_long: ‏{line-engine 6, candidate-rejected 3, rollback-compromise 16, column-imbalance 23, runt-line 52, note-marker-line-break 2, page-underfill 2, heading-escort 1, sparse-line 308}; ‏mid_long: ‏+metadata-missing 1, ‏fn-anchor-compromise 1, ‏page-plan-invalid 5, ‏page-underfill 6; ‏very_long: ‏+chapter-end-residual 1 (עמ׳ 84 — ‏EMPTY-COL-RULE-01 שלב 2), ‏page-plan-invalid 20, ‏page-underfill 33.
- ‏seqcheck.js very_long shaped: ‏0 שבירות סדר קריאה.
- ‏kindstatus.js: ‏page-plan-invalid — ‏very_long ‏20/persists, ‏mid_long ‏5/persists (כולם gap-missing-at-block-start).
- שחזור EXT-ENDNOTE-CP-01 (node, ‏eng.js): פלט מלא בסעיף 5.
- ‏V-3 בסיס על `c18a0d41`: ‏6/6 זהים לטבלת הבסיס שאחרי D-161 שלב 1 (§4.3 של מסמך המסירה); ‏cp=true בכולם.

## 7. מה הלאה (ל-E-02 ואילך)

1. **E-02** — לשונית הבדיקה: להוסיף שמות עבריים ל-18 סוגי ה-ledger חסרי השם (סעיף 2.ז), ולוודא שהסינון/המיון כוללים חומרה ופרק.
2. המלצות (E-03) — מחוברות כבר ל-B-01 בלשונית; חסרה הצגת «ממתין» כשQ-REC ברקע (אם יוחלט).
3. שאלון פתוח למשתמש: ‏(א) אישור סיווג החומרה המוצע (סעיף 4); ‏(ב) התנהגות «סגנון endnote + footnotes» (סעיף 5).
