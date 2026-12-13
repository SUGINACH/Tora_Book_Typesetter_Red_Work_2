> **מדריך משתמש עברי (טקסטואלי; צילומי מסך עדיין חסרים):** [docs/USER_GUIDE_HE.md](docs/USER_GUIDE_HE.md) · [קטלוג הגדרות](קטלוג-רכיבי-מסמך-הגדרות-עימוד.html) · [דו״ח אימות](docs/verification/IMUDIFY_RELEASE_VERIFICATION_2026-12-13.md).

> **המסמכים המחייבים לביצוע — עודכן 01.12.2026 (D-129):** [מסמך מטרה סופי V3](docs/production-v3/FINAL_GOAL_V3_2026-12-01.md) · [תכנית עבודה אחת עד לפרודקשן](docs/production-v3/PRODUCTION_PLAN_V3_2026-12-01.md) · [פרומפט לכל שלב A–G](docs/production-v3/prompts/) · [מפתח התיקייה](docs/production-v3/README.md). הם מחליפים את כל התכניות הקודמות, ובהן שתי ההודעות שלהלן. ענף הביצוע: `fix/pdf-header-baseline-20261127`. ראיות ומצב: `DECISIONS.md`, `ISSUE_REGISTRY.md`, `WORKLOG.md`. אין CI ואין בדיקות אוטומטיות — אימות ידני בלבד (Q9).

> **היסטורי — הוחלף ב-01.12.2026:** **תוכנית הביצוע המחייבת — עודכן 15.11.2026:** [תוכנית השלמת המנוע בעשרה שלבים](spec/00_CURRENT_ENGINE_COMPLETION_PLAN.md). זהו מסמך הביצוע היחיד והנוכחי. [מפת מסמכי התכנון](spec/README.md) מבהירה אילו מסמכים ישנים נשארים כמקורות דרישות/היסטוריה ואילו תוכניות הוחלפו. אין לבצע את סדרי העבודה הישנים. העיקרון המנחה: מודל פריטים אחיד, צינור עימוד יחיד, מדידה ושבירה פעם אחת, PageModel יחיד ומקרינים שאינם מקבלים החלטות עימוד. P6/P7 אינם חלק מהתוכנית.
> **היסטורי — הוחלף ב-01.12.2026:** **התכנית המחייבת — 30.11.2026:** [תכנית ייצור מאוחדת 2026-11-30](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/blob/docs/unified-final-goal-and-plan-20261129/UNIFIED_PRODUCTION_PLAN_2026-11-30.md) + [מסמך מטרה סופי](https://github.com/SUGINACH/Tora_Book_Typesetter_Red_Work_2/blob/docs/unified-final-goal-and-plan-20261129/UNIFIED_FINAL_GOAL_2026-11-30.md) (ענף `docs/unified-final-goal-and-plan-20261129`). ענף הביצוע: `fix/pdf-header-baseline-20261127`. **מצב האמת המחייב: ‏WORKLOG.md + ISSUE_REGISTRY.md + DECISIONS.md בענף הביצוע.** מסמכי התכנות הקודמים (לרבות תכנית 15.11 למטה) — היסטוריים/מקור דרישות בלבד. אין CI, אין בדיקות, אין workflows — אימות ידני בלבד (Q9).


# Tora Book Typesetter — RED
**מנוע עימוד תורני (RTL, עברית) — בנייה מאפס, אפס תלויות ריצה.**

> **הערת היסטוריה:** הפסקאות וטבלת היכולות שמתחילות כאן הן תמונת מצב היסטורית מ־11.11.2026, לא הצהרת מצב עדכנית ולא הוראת ביצוע. יש לאמת כל טענה בשלב 1 של התוכנית הקנונית. אזכורי P6/P7 להלן הם חלק מהיסטוריית התיעוד בלבד ואינם משימות, יעדי בדיקה או נושאי עבודה.
>


> **קטלוג רכיבי המסמך והגדרות העימוד — מקור הייחוס התיעודי המרכזי:** [קטלוג HTML עריך](קטלוג-רכיבי-מסמך-הגדרות-עימוד.html) · [נתוני המקור המאומתים](קטלוג-רכיבי-מסמך-הגדרות-עימוד.data.json). אין לשכפל במסמך זה רשימות של הגדרות, ערכים, אפשרויות, ברירות מחדל, מזהי טקסט, קבועים מוקשחים או מיפויי מורשת; יש להפנות לקטלוג ולעדכן אותו באותו PR/commit של כל שינוי. יש להציג בנפרד ערכי Registry, ערכים מיובאים, fallback והיסטוריה. הקטלוג הוא מקור הייחוס התיעודי, אך קוד, חוזי מנוע ובדיקות נשארים מקור האמת להתנהגות בפועל.

> מצב אמת, עדכני ל־11.11.2026 — **בדיקת ההתאמה לייחוס בוטלה כליל (D-100, הכרעת משתמש).** ההתאמה לייחוס הגרסה הישנה (layout-parity) נעשתה בתחילת הפרויקט כדי לתת למסמך את המראה הכללי הדרוש (יחסי גדלים, שערים, עימוד מזהים) — תפקיד שהושלם; אין עוד צורך בבדיקה ובהתאמה אלה. מצב סופי מתועד לפני הביטול (3d55cb4): ‏HARD ‏4/4 | ‏PARITY ‏12/14 | ‏88.9% — כל סטיות ‏P6/P7 ‏סווגו עד תום (D-99; דוח: ‏`audits/P6_P7_D97_CLASSIFICATION.md`) — אפס פגמים אמיתיים. הכלים והייחוס נשארים במאגר לפרובננס בלבד. **מקור הסמכות מעתה:** ‏אינווריאנטים מוחלטים ‏C1–C12 ‏(verify-corpus ‏על ‏very_long ‏— מסמך הבדיקה הראשי, ‏D-98) בכל ‏push ‏(workflow ‏corpus-invariants), ‏בדיקות המנוע ‏(npm test ‏— ‏672 בדידות ב־33 סוויטות), ‏דטרמיניזם, ‏full-math-audit, וקבלת משתמש. לצדו: אודיט גיאומטריה בדפדפן אמיתי (tools/layout-audit; very_long: ‏704/704 עמ', ‏0 בעיות). ברירות המחדל של המקור חיות מהעלייה (שערים בסדר המקור, כותרות עליונות, יישור justify, ארבעה גופני עיצוב מוטמעים — SIL OFL). דטרמיניזם נעול (‏ad1161a9; ‏קנוני ‏80f9ed6c). תג v25-unified-rc1 — קידום למהדורה באישור משתמש בלבד. מסמכי האם: `spec/01_MASTER_SPECIFICATION.md`, `spec/02_MASTER_WORK_PLAN.md`; תוכנית העבודה המחייבת כעת: `spec/00_CURRENT_ENGINE_COMPLETION_PLAN.md`; מפת המסמכים: `spec/README.md`. התוכניות הקודמות הועברו למעמד היסטורי/מקור דרישות בלבד. ממצאים פתוחים: `ISSUE_REGISTRY.md` — מדור EXT; baseline ‏S0 ‏המלא: `audits/baseline_S0/`.

> **🔗 פריסה חיה (GitHub Pages):** <https://suginach.github.io/Tora_Book_Typesetter_Red_Work_2/> — היישום המלא בדפדפן: 4 לשוניות, 13 פאנלים, מנוע ב־Web Worker, תצוגה ודיבאג פר־עמוד. אופליין מלא (אפס בקשות חיצוניות). ייצוא PDF/ZIP דורש Node — בדפדפן מוצגת הודעה עברית מפורשת (D-75); ייצוא HTML עצמאי והרינדור החי עובדים בדפדפן במלואם. מקור הפריסה: ענף `gh-pages` (חבילת UI בלבד).
> **03.11 (D-83/D-84):** הפריסה עודכנה לאחר תיקון קריסת ספרי־אמת ארוכים ("Maximum call stack size exceeded" — spread על >125K מילים) והוספת רינדור-מחלונות בתצוגה לספרים של מאות/אלפי עמודים. נבדק בדפדפן אמיתי על ספר שלם (1,021 עמודים, 291,719 מילים).

## תמונת מצב היסטורית: מה עבד לפי התיעוד מ־11.11.2026
| יכולת | מצב | הוכחה |
|---|---|---|
| פענוח (DFA + מטא־דאטה בפתיח בלבד, סוגריים [], הערות־סיום ממוספרות/כותרת־מחלקה) | עובד | `tests/unit/parser.test.js` (17) |
| שבירת שורות Knuth-Plass ללא מקף + מגינים (NBSP/E000) + קדם־פאס סוגריים לפני מדידה. **ביקורת 03.11: ה־DP היה מת מאז S1 (off-by-one) — הוחי עם השלמת מודל ragged (raggedEnd + LINE_DEMERIT); הגיבוי נכבל לאיסורי המסלור הראשי** | עובד (מוחי ונעול) | typography (16 — כולל 2 נעילות חדשות), canonical |
| תכנון עמודים (DP) + איזון טורים **בשמירת סדר קריאה** + לולאת נסיגה + מטריצת הגנות + **פס כותרות חוצה־טורים (FWD-1)** + **יישור תחתיות טורים ככלל עימוד (S72: מתיחה מדויקת עד תחתית הטור הארוך, עומס משותף, תקרת אזור-הערות)** | עובד | e2e (14), s5-s6 (17), s8, **s72 (15)** |
| הערות שוליים (מרזב): סמנים 4 סגנונות × 4 מדיניות איפוס, מפריד 6 סגנונות, block/continuous, מדיניות הערה ארוכה (פיצול אמיתי) | עובד | s7-gate (15), s5-s6 (17) |
| הערות סיום: עמודי "הערות/(המשך)" per-part, כותרת מהוראת מחלקה, מספור אופציונלי | עובד | s7-gate, canonical |
| הערות צד (H7): עיגון לפסקה המארחת, cascade, מיכל 20px, אין גניזה (BRZ-15) | עובד | s7-gate |
| שימור תוכן (BRZ-15) בכל מצבי ההערות **והעיטורים** — חשבונאות identity-by-construction | עובד | e2e 14/14, canonical 6/6, s8 |
| **עיטורים (S8): הזמנת גובה בזמן פריסה (F-08), fit-to-text במדידת JS, סימטריית מרווחים (F-21), הרמה −0.08em, עיטור סיום־פרק בתקציב, מפרידי H3–H6 עם fits() בכל אתר הצבה** | עובד | s8-decoration (39) |
| **שערים (S8): PT-01/02/03 מבנית, ערכות נושא — הפעלת שלושת השערים (F-10 נעול), תיבות עם עיגול־שלם, בורר ויזואלי, "הצג שער משנה"** | עובד | s8 gate 2/3 |
| **גרפיקה (S8): JPG/PNG/SVG, ייבוא תיקייה עם אימות נתיבים, חיטוי SVG, רקעים 3 מחלקות + insets מ״מ, עמודים מותאמים PT-09** | עובד | s8 gate 6/7 + PT-09 |
| **כותרות עליונות (S9): עצמאות מלאה 3×2 (מקור/יישור/גופן/גודל/רוחב%/טקסט לכל סלוט), same_as + גידוע מעגליות, פותחות H2/H3 ייעודיות, first/last-word מאוחד, bc7892f נעול** | עובד | s9 מטריצה 10×3×3×2 |
| **מספור (S9): נוסחת V1 השלמה (start-idx + initial-value), מסגרות נבדלות (circle/square CSS + parens/squares טקסט), מיקומים כולל top/in-header, count/show לפי סוג עמוד, pn-sequence/pn-overflow אודיט** | עובד | s9 gates 2+5 |
| **תוכן־עניינים (S9): עמודי toc-general/toc-detail אמיתיים, כללי+מפורט, קיבוץ inline, נקודות מובילות, עוגנים לחיצים #page-N, תוויות בפורמט הגיליון, תקציב איטרציה נגד תליה** | עובד | s9 gate 3 (כולל stress) |
| **אודיט עיטורים: ornament-overflow/overlap/asymmetry במייצרים אמיתיים + ניטרליות CP4==CP5 מוכחת** | עובד | s8 gate 1/5 |
| דטרמיניזם (layoutHash בין ריצות; שעון לוגי ביומנים) | עובד | e2e, canonical |
| חוזה הגדרות שלוש־שכבות + סורקים **אמיתיים** (phantom/dead/orphan) | עובד | registry 8/8 |
| רנדור DOM + ייצוא HTML עצמאי + offline-guard (exit 7) | עובד | e2e, NC-16 |
| דוח אבחון v2 (עברית, מחזור חיים, דטרמיניזם **נמדד**) | עובד | e2e, canonical |
| **ממשק משתמש מלא (S10): 4 לשוניות (עורך/הגדרות/בדיקה/תצוגה), 13 פאנלים מהרישום עם חיפוש עברי + איפוס + תבניות, מנוע ב־Worker עם התקדמות "עמוד X מתוך Y", מדיניות קל/כבד (D-64) + ⚡, זום/קפיצה במספר עברי/סנכרון סמן↔עמוד/TOC, טבלת ממצאים + trace + לוח כיסוי, highlightIssue, דיבאג פר־עמוד (V21), חבילות דפדפן מופרדות + offline** | עובד | s10-ui (37); F-06 scan 0 הפרות |
| **הרחבות: סגנונות מותאמים (S11):** טריגרים (linePrefix/pattern/inlineMarker «…» ו־~…~/combinator AND/OR), שישה מצבי פריסה (regular/full-width עם פס+מונה/צד/מרזב/עמודי הערות/מיקום חדש), עיטורים מקושרים המזמינים גובה, סכמה עם שגיאות עברית, חבילת tora-typesetter-extensions v1 (ייבוא/ייצוא דטרמיניסטי/שיתוף קריא), עמודים מותאמים כולל לפני הפתיחה, תמונות מוטמעות data: בלבד | עובד | s11-extensions (50) |
| **ייבוא DOCX (S11):** קורא ZIP עצמאי (STORE+DEFLATE, מנפח טהור ≡ zlib), XML עם מגננים, Heading1–7→כותרת N, הערות וורד→הערות סוגריים במקום ההפניה, דחיית פורמט עברית בלי קריסה (חוק 14) | עובד | s11 שער 3 (roundtrip diff=0) |
| **המלצות עריכה מוכחות (S11):** כשהמנוע מיצה אפשרויות — הצעות שמירות־תוכן עם הוכחת reflow חיה (הסרה+אפס חדשים+שינוי hash); החלה מה־UI מחזירה בדיוק את ה־hash המוכח; שומר גודל >200 עמודים | עובד | s11 שער 4 |
| **ייצוא מושלם (S12):** HTML עצמאי חד־קובץ (@page מהרישום, offline, ≡ רינדור חי); PDF 1.4 טהור — CIDFontType2 מוטמע+מצומצם (89% חיסכון), ToUnicode (חילוץ עברי מדויק), עץ סימניות UTF-16BE, קישורי TOC, סימני חיתוך+דם; ZIP פרויקט (מסמך+הגדרות+הרחבות+ערכה) עם מיגרציה v1→v2; מקור גיאומטריה יחיד (projector); parity מודל↔רסטר מוכח | עובד | s12-export (24) + artifacts |
| **שכבת מדידה מתמטית (S12, מימוש B):** פרנסר טבלאות גופן עצמאי (hmtx/cmap/kern/GPOS/OS/2 — אומת מול fontTools); מאחורי דגל measure-impl; parity A↔B ≤0.01px; שקילות שבירות 0 הבדלים על הקנוני; cap-height אמיתי למילה הראשונה | עובד | s12 שער 4 |
| **קבלה סופית (S13):** מטריצת רגרסיה 6×3 עם דוח מצטבר; דטרמיניזם משולש (repeat/inter-commit/cross-path); תקציבי T4 במדידה; אבטחה נבדקה מחדש (SVG/fuzz/traversal/XSS/אפס־eval/offline/CSP); נגישות מבנית חדשה; ערכת ניטור (repro-zip); תיעוד מסירה מלא (RELEASE_NOTES/MIGRATION/OPERATIONS/SECURITY/ACCESSIBILITY/CUTOVER) | עובד | s13 (23) + artifacts |

## הרצה
```bash
# האפליקציה החיה (דפדפן, מקומי לחלוטין — אין שום בקשת רשת):
#   פתחו את red-build/ui/index.html (המנוע נטען ב־Worker עם התקדמות "עמוד X מתוך Y")

cd red-build
npm test            # כל הסוויטות (672 בדידות ב־6f80156) — כולל s14-layout-audit
npm run test:unit   # parser + typography
npm run test:settings   # חוזה הרישום + סורקים (dead-control = 0 מ־S10)
npm run test:layout     # s5-s6
npm run test:e2e        # pipeline + s7 + s8 + s9
npm run test:ornaments  # שער S8 (39)
npm run test:headers    # שער S9 (25)
npm run test:ui         # שער S10 (37) — לשוניות/Worker/מדיניות/סנכרונים/דיבאג
npm run test:extensions  # שער S11 (50) — סגנונות מותאמים/DOCX/המלצות
npm run test:export       # שער S12 (24) — HTML/PDF/ZIP/מדידה/parity
npm run test:audit      # negative-controls (16)
npm run test:canonical  # קורפוס קנוני (תנאי מיזוג)
npm run test:determinism
node tests/fixtures/generate_canonical_corpus.js   # יצירת הקורפוס מחדש

# מהשורש (לא מ־red-build):
node tools/gen-ui-bindings.js       # חידוש מניפסט הכיתובים מהרישום (179)
node tools/build-worker-bundle.js   # בניית חבילות הדפדפן (worker + app)
node tools/scan-control-triggers.js # סריקת F-06 → tests/artifacts/s10-callgraph.json
```

## מבנה
```
red-build/src/engine/{parser,typography,layout,notes,decoration,output,audit,core}
red-build/src/ui/{app-shell,settings-panel,editor-tab,preview-tab,testing-tab,status-strip,retypeset-policy,worker-protocol,worker-client,engine-worker-main,inline-transport,caret-map,callgraph-scan,bindings.generated,browser-entry}
red-build/ui/{index.html,styles.css,engine-worker.bundle.js,app.bundle.js}   # האפליקציה החיה
red-build/tests/{unit,integration,layout,e2e,audit,negative-controls,fixtures,artifacts}
tools/{gen-ui-bindings,build-worker-bundle,scan-control-triggers}.js
spec/          — מפרט אם + תכנית עבודה (S0..S13)
audits/        — 01 ביקורת עצמאית, 02 דוח סגירת S7, 03 דוח סגירת S8, 04 דוח סגירת S9
DECISIONS.md / WORKLOG.md / ISSUE_REGISTRY.md / OPEN_QUESTIONS.md / PROVENANCE.md / LAYOUT_DEPENDENCY_MAP.md
archive/debug/ — קבצי דיבוג היסטוריים (read-only)
```

## משמעת פיתוח (מתוך תכנית העבודה — מחייב)
1. commit-per-feature; אין לערבב ניקיון קבצים עם תיקוני engine.
2. כל החלטה → `DECISIONS.md`; כל תקלה → `ISSUE_REGISTRY.md` (חומרה+ראיות+בדיקת רגרסיה).
3. לא לטעון ללא ראיה; לא להשבית אבחון; לא להגדיל timeout עיוור.
4. כל תיקון חייב לעבור גם בקורפוס הקנוני (`npm run test:canonical`).
5. פגם משלב קודם ⇒ Branch-back-fix מאותו שלב + עדכון Registry — לא תיקון נקודתי.
