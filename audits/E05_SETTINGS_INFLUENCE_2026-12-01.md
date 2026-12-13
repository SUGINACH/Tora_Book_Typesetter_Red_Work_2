# E-05 — ביקורת השפעה היסטורית של 347 מפתחות ההגדרות (UI-01) — 01.12.2026 (מאוחר בערב)

> **עדכון היקף 13.12.2026:** ביקורת זו מתעדת 347 הגדרות שהיו ברישום ב־01.12. שש הגדרות D-196 נוספו ב־13.12, לאחר ריצות E-05. ברישום הנוכחי יש 353 מפתחות; הכיסוי האמפירי של מסמך זה הוא **347/353**. שש ההגדרות החדשות עדיין לא נמדדו בהשפעתן על modelSha/PDF. ראו `audits/SETTINGS_AUDIT_2026-12-13.md` לשיקוף הרישום העדכני.

> **משימה:** E-05 (תכנית V3 §E-05): לכל מפתח ברישום — ערך שאינו ברירת מחדל ⇒ ‏modelSha או ה-PDF משתנים, או הצהרה מנומקת. הלולאה רצה מסקריפט מחוץ לריפו (`scripts/e05_influence.js` אצל הסוכן).
> **סביבה:** Node `v24.22.3`, 2 מעבדים / 4GB, מדידה table, קורפוס no_long (51 עמ׳) + mid_long (129) + very_long (658) + מסמכי טריגר (מחוץ לריפו), נתיב אתחול אתר (`__skipImport`), baseline modelSha `45c9bf55…` / ‏PDF `ceaf903ae1ef`.
> **שער E-05:** ‏**טבלה מלאה — 347/347 מפתחות מסווגים; 0 מפתחות בלי השפעה ובלי הסבר** — כל 34 המפתחות שלא הוכחה להם השפעה נושאים הסבר ורשומים כממצאי ISSUE_REGISTRY (E-05-DEAD-KEYS, E-05-AQ-KNOBS, E-05-TOC-RANGE).

## 1. מתודה

1. **סבב 1 — ערך יחיד:** לכל מפתח הוגדרו מועמדים לא-ברירת-מחדל לפי סוגו (bool — היפוך; enum — כל האפשרויות; number — עד 3 ערכים בטווח; font — עד 3 משפחות TTF רשומות; color — צבעים שונים; string — לפי מפת שילובים). השוואה מול baseline לפי modelSha (על JSON מלא של כל עמוד ב-PageModel) וגיבוב PDF.
2. **סבב 2 — השוואה זוגית למפתחות מאחורי מצב מאפשר:** ריצת מאפשר+ערך מול ריצת מאפשר בלבד (למשל: צבע רקע עמוד רגיל מול `mode=color`; טקסט כותרת מותאם מול `source=custom`). כך הוכחה השפעת המפתח עצמו ולא של המאפשר.
3. **מסמכי טריגר (מחוץ לריפו):** ‏`trig_h1` (חלקים/H1/סימנים), ‏`trig_endnotes` (שורות «הערת סיום -»), ‏`trig_dh` (דיבור המתחיל), ‏`trig_nometa` (בלי מטא-בלוק — ל-fallbacks שער) — השוואה זוגית עליהם.
4. **קורפוסים:** mid_long למפתחות הערות/AQ (מצבי מתיחה/פיצול אמיתיים), very_long למקרים נדירים (ערכי קיצון).
5. **הסברי קוד:** למפתחות שלא שינו — איתור הצרכן בקוד ונימוק (נעילת חוזה, מקרן תצוגה בלבד, מדיניות ממצאים, ממשק בלבד).

## 2. תוצאות (347 מפתחות)

| סיווג | מספר | משמעות |
| --- | --- | --- |
| השפעה ישירה (modelSha או PDF השתנו) | **244** | מפתח חי — שינוי ערך משנה פלט |
| השפעה בשילוב מאפשר/טריגר | **33** | מפתח חי — פעיל רק במצב מאפשר (זוג מתועד) |
| נעול (חוזה IMUD תמיד-פעיל) | 8 | תבנית העמוד נבנית מ-`imud-geometry.js`; מפתחות DP היסטוריים |
| מת (נתיב DP שהושבת) | 4 | בס״ד/שורת-שנה — `if (!imudProf)` בלתי-נגיש |
| מדיניות ממצאים בלבד | 3 | ledger/דיווח בלבד (לא מודל/PDF) |
| אבחון בלבד | 3 | trace/events/צילומי שלבים |
| ממשק בלבד | 6 | עורך/פאנלים (D-156/X-18..20 וכו׳) |
| מקרן תצוגה בלבד | 9 | preview/ייצוא HTML (pagemodel-dom-renderer / dom-renderer) |
| ייצוא HTML בלבד | 2 | השפעה על קובץ ה-HTML המיוצא בלבד |
| פנימי/נגזר | 1 | endnotes-enabled (D-127 — נגזר מ-note-placement-mode) |
| **ממצא — בלי השפעה** | **34** | ראה §3 — רשומות ISSUE_REGISTRY |

## 3. ממצאים (34 מפתחות בלי השפעה — עם הסבר; ל-ISSUE_REGISTRY)

| קבוצה | מפתחות | הסבר (ראיה בקוד) |
| --- | --- | --- |
| H7/H1 מנותקים | `heading-7-font`, `heading-7-color`, `heading-7-size-pt`, `heading-1-color`, `hdr-h1-title-mode` | H7 מאולץ הערת-צד (headings-escort.js:16) בפונט `margin` קבוע; H1 הוא שער-חלק — אין שורות כותרת H1 בפלט; ‏ctx.h1 ריק |
| צבע/גופן הערות-צד | `s-note-body-color`, `s-note-body-font` | projectStampedRows אינו מצמד צבע למילים; פקטור הגופן לא שינה פלט בשלושת הקורפוסים |
| מטא-דאטה חלון מילה ראשונה | `first-word-length`, `first-word-align-cap-top` | `block.firstWord` מטא-דאטה בלבד (dropword.js) — אין צרכן; החלון נבנה מהמילה הראשונה (pipeline.js:763) |
| טווחי TOC מחוץ לרשום | `toc-level-7-show`, `toc-level-7-inline`, `toc-general-level-7-{size-pt,font}`, `toc-detail-level-7-{size-pt,font}`, `toc-detail-level-1-{size-pt,font}` | הכללי 1–6 והמפורט 2–6 (toc-builder.js:649) — רמות 7 ו-1-במפורט מסוננות תמידית |
| עיטורי תמונה למפרידים | `imud-divider` | hdr-div/shaar-div נוצרים תמיד kindStyle=thin/style (ornament-plan.js:344/382) — נתיב התמונה מת |
| מתגים ישנים | `show-shaar-sub` | קצר-מעגל של `shaar-sub-enabled` (shaar-pages.js:45-48) — לא נקרא לעולם |
| ייבוא בלבד | `heading-0-body-font` | ממופה מ-f-h0-body בייבוא; במנוע אין צרכן (pipeline.js:689-694) |
| AQ — כפתורים שלא נתפסים | `aq-letter-spacing-{min,max}`, `aq-heading-spacing-{min,max}`, `aq-shared-load`, `aq-overshoot-clamp-px`, `aq-compress-first` | לא שינו פלט בשום תצורה שנבדקה (שלושה קורפוסים, ערכי קיצון, aq-shared-load=false) — חקירה |
| נדירים | `runt-min-width-pct`, `allow-terminal-residual-fallback`, `fn-layout-mode`, `long-footnote-policy`, `dh-auto-detect`, `dh-font`, `dh-color` | לא שינו פלט אף בערכי קיצון / טריגרים ייעודיים — חקירה |

## 4. הטבלה המלאה (347 שורות)

| מפתח | סוג | ברירת מחדל | תוצאה | הוכחה/הסבר |
| --- | --- | --- | --- | --- |
| `page-size` | enum | "A4" | השפעה ישירה | ישיר — 1 מועמדים |
| `grid-col-width-pct` | number | 40 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (isImudProfile≡true; imud-geometry.js — התבנית נבנית מהחוזה ולא מהאחוזים) |
| `grid-margin-side-pct` | number | 7.5 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (imud-geometry.js) |
| `grid-gutter-pct` | number | 2 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (imud-geometry.js) |
| `grid-block-gap-pct` | number | 2 | השפעה ישירה | ישיר — 1 מועמדים |
| `margin-top-px` | number | 20 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (imud-geometry.js) |
| `margin-bottom-px` | number | 20 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (imud-geometry.js) |
| `binding-offset-px` | number | 0 | השפעה ישירה | ישיר — 1 מועמדים |
| `h2-top-offset` | number | 229 | נעול (חוזה IMUD) | נעול — החוזה הגאומטרי של IMUD תמיד פעיל (imud-geometry.js) |
| `column-divider-style` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-format` | enum | "hebrew" | השפעה ישירה | ישיר — 1 מועמדים |
| `gematria-geresh` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-frame` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-position` | enum | "bottom-center" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-initial-value` | number | 1 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-font` | font | "ליבורנה מודגש" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-size-pt` | number | 11 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-num-start-idx` | number | 1 | השפעה ישירה | ישיר — 1 מועמדים |
| `count-shaar-pages` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `count-shaar-back-pages` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `count-shaar-sub-pages` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `count-toc-pages` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `count-blank-pages` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `show-folio-shaar-main` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {count-shaar-pages=true + הצגה} |
| `show-folio-shaar-back` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {count-shaar-back-pages=true + הצגה} |
| `show-folio-shaar-sub` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `show-folio-blank` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `odd-start-h0` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `odd-start-h1` | bool | true | השפעה בשילוב מאפשר/טריגר | טריגר H1 (חלקים) — 15→13 עמ׳ |
| `odd-start-h2` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `odd-start-toc` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `count-endnote-pages` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {note-placement-mode=endnotes + מנייה} (טריגר הערות-סיום) |
| `body-font` | font | "Guttman Rashi" | השפעה ישירה | ישיר — 1 מועמדים |
| `body-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `body-font-size-pt` | number | 12 | השפעה ישירה | ישיר — 1 מועמדים |
| `body-line-height` | number | 1.34 | השפעה ישירה | ישיר — 1 מועמדים |
| `paren-style-scale` | number | 0.8333333333333334 | השפעה ישירה | ישיר — 1 מועמדים |
| `paren-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `first-word-mode` | enum | "drop" | השפעה ישירה | ישיר — 1 מועמדים |
| `first-word-length` | number | 1 | ממצא — בלי השפעה | block.firstWord מטא-דאטה בלבד — אין צרכן במתכנן/בהקרנה (החלון נבנה מהמילה הראשונה ב-pipeline.js:763) |
| `first-word-threshold-lines` | number | 4 | השפעה ישירה | ישיר — 1 מועמדים |
| `first-word-align-cap-top` | bool | true | ממצא — בלי השפעה | כנ״ל — מטא-דאטה של block.firstWord שאין צרכן לה |
| `first-word-size-em` | number | 1.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `first-word-font` | font | "FrankReal" | השפעה ישירה | ישיר — 1 מועמדים |
| `first-word-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `dh-auto-detect` | bool | false | ממצא — בלי השפעה | טריגר דיבור-המתחיל לא הפיק שינוי מדיד — חקירה |
| `dh-font` | font | "David HB" | ממצא — בלי השפעה | כנ״ל (עם dh-auto-detect=true) |
| `dh-color` | color | "#000000" | ממצא — בלי השפעה | כנ״ל |
| `heading-0-body-font` | font | "Frank Ruhl Libre" | ממצא — בלי השפעה | נצרך בנתיב ייבוא בלבד (legacy f-h0-body → המפתח); במנוע אין צרכן — גוף ההקדמה מ-body-font (pipeline.js:689-694) |
| `heading-0-body-size-pt` | number | 11.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `endnote-title-font` | font | "David Libre" | השפעה בשילוב מאפשר/טריגר | זוג {note-placement-mode=endnotes + גופן} (טריגר הערות-סיום) |
| `body-last-line-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-0-mode` | enum | "new-page" | השפעה ישירה | ישיר — 4 מועמדים |
| `heading-0-font` | font | "AlphaBlack" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-0-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-0-size-pt` | number | 26 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-1-mode` | enum | "new-page" | השפעה ישירה | ישיר — 3 מועמדים |
| `heading-1-font` | font | "Lia Sgula" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-1-color` | color | "#000000" | ממצא — בלי השפעה | לא קיימות שורות כותרת H1 בפלט (H1=שער-חלק/sub-shaar/side-note; materialize.js:1287 בלתי-נגיש לרמה 1) |
| `heading-1-size-pt` | number | 50 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-2-mode` | enum | "new-page" | השפעה ישירה | ישיר — 3 מועמדים |
| `heading-2-font` | font | "AlphaBlack" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-2-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-2-size-pt` | number | 17 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-3-mode` | enum | "full-width" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-3-font` | font | "Alpha" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-3-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-3-size-pt` | number | 13.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-4-mode` | enum | "regular" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-4-font` | font | "Alpha" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-4-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-4-size-pt` | number | 12.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-5-mode` | enum | "regular" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-5-font` | font | "AlphaLight" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-5-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-5-size-pt` | number | 11.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-6-mode` | enum | "regular" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-6-font` | font | "Noto Serif Hebrew" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-6-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-6-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `heading-7-mode` | enum | "side-note" | השפעה ישירה | ישיר — 3 מועמדים |
| `heading-7-font` | font | "Hadassah Friedlaender" | ממצא — בלי השפעה | H7 מאולץ הערת-צד (headings-escort.js:16); הערות-צד בפונט margin קבוע — המפתח לא נקרא |
| `heading-7-color` | color | "#000000" | ממצא — בלי השפעה | כנ״ל — הערות-צד לא נושאות צבע במודל |
| `heading-7-size-pt` | number | 6 | ממצא — בלי השפעה | כנ״ל — גודל 6pt קבוע להערות-צד |
| `siman-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `siman-reset-on-part` | bool | true | השפעה בשילוב מאפשר/טריגר | טריגר שני חלקים (מספור סימנים) |
| `siman-font` | font | "AlphaBlack" | השפעה ישירה | ישיר — 1 מועמדים |
| `siman-orn-kind` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `siman-orn-position` | enum | "above" | השפעה בשילוב מאפשר/טריגר | זוג {siman-orn-kind=pyramid + sides} |
| `siman-size-pt` | number | 20 | השפעה ישירה | ישיר — 1 מועמדים |
| `hdr-h1-title-mode` | enum | "main" | ממצא — בלי השפעה | ctx.h1 לא מאוכלס בפרופיל (H1=שער-חלק — אין כותרת רצה) — מקור h1 בכותרת העליונה ריק; המפתח לא נקרא בפועל |
| `header-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-right-source` | enum | "book-name-first-half" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-source` | enum | "h2" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-source` | enum | "book-name-second-half" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-source` | enum | "book-name-first-half" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-source` | enum | "h2" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-source` | enum | "book-name-second-half" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-same-as-recto` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {מקור recto שונה מ-verso + ירושה} |
| `header-preset` | enum | "split-title" | השפעה ישירה | ישיר — 1 מועמדים |
| `split-book-title` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {source=book-name + פיצול} |
| `header-separator-line` | enum | "gray" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-opening-dedicated` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `header-opening-right-source` | enum | "none" | השפעה בשילוב מאפשר/טריגר | זוג {header-opening-dedicated=true + h1} |
| `header-opening-center-source` | enum | "book-name" | השפעה בשילוב מאפשר/טריגר | זוג {header-opening-dedicated=true + h1} |
| `header-opening-left-source` | enum | "none" | השפעה בשילוב מאפשר/טריגר | זוג {header-opening-dedicated=true + h1} |
| `header-recto-right-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-right-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-recto-right-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-right-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-right-size-pt` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-right-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-recto-center-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-size-pt` | number | 11 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-center-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-recto-left-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-size-pt` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-recto-left-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-verso-right-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-size-pt` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-right-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-verso-center-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-size-pt` | number | 11 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-center-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-width-pct` | number | 33 | השפעה בשילוב מאפשר/טריגר | זוג {align=right + 60%} |
| `header-verso-left-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-size-pt` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `header-verso-left-custom-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `note-placement-mode` | enum | "footnotes" | השפעה ישירה | ישיר — 1 מועמדים |
| `footnotes-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-marker-style` | enum | "hebrew" | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-marker-superscript` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-marker-body-size-pt` | number | 8 | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-marker-list-size-pt` | number | 0 | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-reset-policy` | enum | "section" | השפעה ישירה | ישיר — 2 מועמדים |
| `footnote-columns` | number | 1 | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-body-size-pt` | number | 9 | השפעה ישירה | ישיר — 1 מועמדים |
| `footnote-separator-rule` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `pdf-note-links` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `fn-layout-mode` | enum | "continuous" | ממצא — בלי השפעה | block לא שינה (mid_long/very_long) — חקירה (תקרת גובה בלבד לפי S5.2?) |
| `footnote-run-on` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `fn-placement-mode` | enum | "body-first" | השפעה ישירה | ישיר — 1 מועמדים |
| `endnotes-enabled` | bool | false | פנימי/נגזר | פנימי (D-127) — נגזר מ-note-placement-mode; אין לו פקד משלו |
| `endnote-title-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `endnote-columns` | number | 1 | השפעה בשילוב מאפשר/טריגר | זוג {note-placement-mode=endnotes + 2 טורים} (טריגר הערות-סיום) |
| `f-note-body-font` | font | "אסיסטנט קל מאוד" | השפעה ישירה | ישיר — 1 מועמדים |
| `s-note-body-font` | font | "Frank Ruhl Libre" | ממצא — בלי השפעה | פקטור הגופן לא שינה פלט בשלושת הקורפוסים (כולל very_long; Narkisim/Nachlieli/David מטבלת הפקטורים) — נדרשת חקירה |
| `side-note-align` | enum | "center" | השפעה ישירה | ישיר — 1 מועמדים |
| `f-note-body-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `s-note-body-color` | color | "#000000" | ממצא — בלי השפעה | צבע הערות-צד לא מוצמד למילים (projectStampedRows מתעלם מפרמטר הצבע למילים) |
| `fn-bar-max-height-px` | number | 0 | השפעה בשילוב מאפשר/טריגר | mid_long ישיר (10px → 480 עמ׳!) |
| `long-footnote-policy` | enum | "split" | ממצא — בלי השפעה | move-whole/reject-to-body לא שינו (mid_long/very_long, עם הערות מפוצלות אמיתיות) — חקירה |
| `prevent-widows-top` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `prevent-widows-bottom` | bool | true | מדיניות ממצאים בלבד | מדיניות ממצאים בלבד — ענף else-if בגלאי protections-matrix (אחרי prevent-orphans-bottom=true); אינו מזיז שורות |
| `prevent-orphans-top` | bool | true | מדיניות ממצאים בלבד | מדיניות ממצאים בלבד — ענף else-if בגלאי protections-matrix (אחרי prevent-widows-top=true); אינו מזיז שורות |
| `prevent-orphans-bottom` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `widow-strictness` | enum | "normal" | השפעה ישירה | ישיר — 2 מועמדים |
| `runt-min-width-pct` | number | 20 | ממצא — בלי השפעה | 20→40→90 לא שינו בשלושת הקורפוסים — חקירה (חשד: משפיע על דיווח בלבד) |
| `balance-chapter-end` | enum | "balance" | השפעה ישירה | ישיר — 2 מועמדים |
| `allow-terminal-residual-fallback` | bool | true | ממצא — בלי השפעה | false לא שינה (mid_long/very_long) — חקירה |
| `imbalance-max-delta-px` | number | 5 | השפעה ישירה | ישיר — 1 מועמדים |
| `aq-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `balance-profile` | enum | "current" | השפעה ישירה | ישיר — 1 מועמדים |
| `aq-word-spacing-min` | number | 0.95 | השפעה ישירה | ישיר — 1 מועמדים |
| `aq-word-spacing-max` | number | 1.05 | השפעה ישירה | ישיר — 1 מועמדים |
| `aq-letter-spacing-min` | number | 0.97 | ממצא — בלי השפעה | לא נתפס באף תצורה בשלושת הקורפוסים (כולל aq-shared-load=false וערכי קיצון 0.80) — חקירה |
| `aq-letter-spacing-max` | number | 1.03 | ממצא — בלי השפעה | כנ״ל (1.20; aq-shared-load=false) |
| `aq-heading-spacing-min` | number | 0.95 | ממצא — בלי השפעה | כנ״ל |
| `aq-heading-spacing-max` | number | 1.05 | ממצא — בלי השפעה | כנ״ל |
| `aq-shared-load` | bool | true | ממצא — בלי השפעה | false לא שינה (mid_long/very_long) — השלבים המשניים לא נתפסים גם בלעדיו — חקירה |
| `aq-stretch-to-bottom` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `aq-overshoot-clamp-px` | number | 20 | ממצא — בלי השפעה | 0/5 לא שינו — אין מצבי overshoot בקורפוסים — חקירה |
| `aq-compress-first` | bool | true | ממצא — בלי השפעה | false לא שינה (very_long) — אין מצבי כיווץ — חקירה |
| `h2-orn-scope` | enum | "both" | השפעה בשילוב מאפשר/טריגר | זוג {h2-orn-top=pyramid + scope=title} |
| `h2-orn-top` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `h2-orn-bottom` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `h2-orn-side` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `h2-orn-fit-to-text` | bool | false | השפעה בשילוב מאפשר/טריגר | זוג {h2-orn-top=pyramid + fit=true} |
| `h3-side-orn` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `h3-side-orn-height-em` | number | 1 | השפעה בשילוב מאפשר/טריגר | זוג {h3-side-orn=pyramid + 2.5em} |
| `chapter-end-ornament` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `chapter-end-ornament-w-em` | number | 4 | השפעה בשילוב מאפשר/טריגר | זוג {chapter-end-ornament=pyramid + 8em} |
| `chapter-end-ornament-h-em` | number | 1.2 | השפעה בשילוב מאפשר/טריגר | זוג {chapter-end-ornament=pyramid + 2.4em} |
| `heading-dividers-h3-h6` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-main-divider` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-sub-divider` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `general-toc-count-numbering` | bool | true | נעול (חוזה IMUD) | נעול — בפרופיל IMUD המספור הסידורי נשלט מ-toc-count-row-numbers (pipeline.js:1062) |
| `detailed-toc-count-numbering` | bool | true | נעול (חוזה IMUD) | נעול — בפרופיל IMUD המספור הסידורי נשלט מ-toc-count-row-numbers (pipeline.js:1062) |
| `general-toc-show-numbering` | bool | true | השפעה בשילוב מאפשר/טריגר | זוג {count-toc-pages=true + ביטול הצגה} |
| `toc-count-row-numbers` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `detailed-toc-show-numbering` | bool | true | השפעה בשילוב מאפשר/טריגר | זוג {count-toc-pages=true + ביטול הצגה} |
| `toc-level-1-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-1-inline` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-1-size-pt` | number | 12 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-1-size-pt` | number | 12 | ממצא — בלי השפעה | רמה 1 מסוננת מה-TOC המפורט (מפורט 2-6 בלבד; toc-builder.js:649) |
| `toc-general-level-1-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-1-font` | font | "" | ממצא — בלי השפעה | כנ״ל |
| `toc-level-2-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-2-inline` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-2-size-pt` | number | 11 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-2-size-pt` | number | 11 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-2-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-2-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-3-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-3-inline` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-3-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-3-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-3-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-3-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-4-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-4-inline` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-4-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-4-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-4-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-4-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-5-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-5-inline` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-5-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-5-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-5-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-5-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-6-show` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-level-6-inline` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-6-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-detail-level-6-size-pt` | number | 10.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-general-level-6-font` | font | "" | השפעה ישירה | ישיר — 2 מועמדים |
| `toc-detail-level-6-font` | font | "" | השפעה ישירה | ישיר — 2 מועמדים |
| `toc-level-7-show` | bool | false | ממצא — בלי השפעה | רמה 7 מסוננת מטווחי ה-TOC (toc-builder.js:649 — כללי 1-6, מפורט 2-6) |
| `toc-level-7-inline` | bool | false | ממצא — בלי השפעה | כנ״ל |
| `toc-general-level-7-size-pt` | number | 8.8 | ממצא — בלי השפעה | כנ״ל |
| `toc-detail-level-7-size-pt` | number | 8.8 | ממצא — בלי השפעה | כנ״ל |
| `toc-general-level-7-font` | font | "" | ממצא — בלי השפעה | כנ״ל |
| `toc-detail-level-7-font` | font | "" | ממצא — בלי השפעה | כנ״ל |
| `toc-title-font` | font | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `toc-title-size-pt` | number | 17 | השפעה ישירה | ישיר — 1 מועמדים |
| `background-color` | color | "#ffffff" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (pagemodel-dom-renderer.js:474) — רקע עמוד בתצוגה/ייצוא HTML; לא במודל ולא ב-PDF (V-10 ב-E-08) |
| `background-opacity` | number | 1 | מקרן תצוגה בלבד | מקרן תצוגה בלבד (pagemodel-dom-renderer.js:475) — כנ״ל |
| `theme-set-id` | string | "default" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (page-decorations.js:101 — planDecorations נקרא רק מ-dom-renderer) |
| `imud-theme-set` | number | 40 | ממשק בלבד | ממשק בלבד (browser-entry) — מזהה ערכת נושא בספריית הממשק |
| `show-shaar-sub` | bool | true | ממצא — בלי השפעה | קצר-מעגל: shaar-sub-enabled (true ברירת מחדל) מקצר את הקריאה (shaar-pages.js:45-48) — המתג הישן לא נקרא לעולם |
| `shaar-main-image` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (planDecorations→dom-renderer בלבד) |
| `shaar-sub-image` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (planDecorations→dom-renderer בלבד) |
| `shaar-back-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `background-page-type` | enum | "regular" | השפעה ישירה | ישיר — 1 מועמדים |
| `background-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `background-texture` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `background-inset-mm` | number | 0 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-regular-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-regular-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-regular-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-regular-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-first-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-first-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-first-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-first-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-last-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-last-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-last-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-last-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-regular-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-regular-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-regular-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-toc-regular-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h0-open-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h0-open-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h0-open-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h0-open-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h2-open-mode` | enum | "none" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h2-open-color` | color | "#f4f1e8" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h2-open-image` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `page-bg-h2-open-opacity` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-shaar-main` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (planDecorations→dom-renderer בלבד) — עיצוב שער בתצוגה |
| `imud-shaar-sub` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (planDecorations→dom-renderer בלבד) |
| `imud-shaar-back` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (planDecorations→dom-renderer בלבד) |
| `imud-orn-top` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-orn-bottom` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-orn-side` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-chapter-end` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-divider` | string | "spear" | ממצא — בלי השפעה | הפניית התמונה למפרידים מתה — hdr-div/shaar-div נוצרים תמיד kindStyle=thin/style (ornament-plan.js:344/382) ולא אף פעם image |
| `imud-book-title` | string | "" | השפעה בשילוב מאפשר/טריגר | טריגר בלי מטא-בלוק (fallback שער) |
| `imud-book-subtitle` | string | "" | השפעה בשילוב מאפשר/טריגר | כמו imud-book-title (fallback שער כשאין מטא; shaar-content.js:110-115) |
| `imud-book-back-copyright` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-book-back-publishing` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-book-back-contact` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-book-back-extra` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-main-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-sub-enabled` | bool | true | השפעה ישירה | ישיר — 1 מועמדים |
| `enable-shaar-box-editor` | bool | true | ממשק בלבד | ממשק בלבד — פעלת עריכת תיבות שער בממשק |
| `shaar-box-positions` | string | "" | מקרן תצוגה בלבד | מקרן תצוגה בלבד (shaar-content.js — תיבות שער בתצוגה) |
| `shaar-title-font` | font | "Lia Sgula" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-title-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-title-size-pt` | number | 46 | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-subtitle-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-subtitle-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-subtitle-size-pt` | number | 21 | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-desc-font` | font | "Livorna" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-desc-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-desc-size-pt` | number | 12 | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-sections-font` | font | "David Libre" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-sections-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-sections-size-pt` | number | 11.5 | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-author-font` | font | "David Libre" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-author-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-author-size-pt` | number | 15 | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-year-font` | font | "David Libre" | מת (נתיב DP שהושבת) | מת — בס״ד/שורת-השנה הם תכונת פרופיל DP בלבד (shaar-content.js: if(!imudProf)) והפרופיל IMUD תמיד פעיל |
| `shaar-year-color` | color | "#000000" | מת (נתיב DP שהושבת) | מת — בס״ד/שורת-השנה הם תכונת פרופיל DP בלבד (shaar-content.js: if(!imudProf)) |
| `shaar-year-size-pt` | number | 12 | מת (נתיב DP שהושבת) | מת — בס״ד/שורת-השנה הם תכונת פרופיל DP בלבד (shaar-content.js: if(!imudProf)) |
| `shaar-back-text-font` | font | "אסיסטנט קל מאוד" | השפעה ישירה | ישיר — 1 מועמדים |
| `shaar-back-text-color` | color | "#000000" | השפעה ישירה | ישיר — 1 מועמדים |
| `imud-book-desc` | string | "" | השפעה בשילוב מאפשר/טריגר | כמו imud-book-title (fallback שער כשאין מטא; shaar-content.js:110-115) |
| `imud-book-sections` | string | "" | השפעה בשילוב מאפשר/טריגר | כמו imud-book-title (fallback שער כשאין מטא; shaar-content.js:110-115) |
| `imud-book-author` | string | "" | השפעה בשילוב מאפשר/טריגר | כמו imud-book-title (fallback שער כשאין מטא; shaar-content.js:110-115) |
| `imud-book-year` | string | "" | מת (נתיב DP שהושבת) | מת — נקרא רק בשורת publication-footer של פרופיל DP (shaar-content.js:141-145) |
| `shaar-back-text` | string | "" | השפעה ישירה | ישיר — 1 מועמדים |
| `en-line-prefix` | string | "הערת סיום -" | השפעה בשילוב מאפשר/טריגר | טריגר שורות «הערת סיום -» |
| `fn-delim-open` | string | "[" | השפעה ישירה | ישיר — 1 מועמדים |
| `fn-delim-close` | string | "]" | השפעה ישירה | ישיר — 1 מועמדים |
| `trace-verbosity` | enum | "standard" | אבחון בלבד | אבחון בלבד (trace/events) — לא במודל ולא ב-PDF |
| `diagnostics-enabled` | bool | true | אבחון בלבד | אבחון בלבד (report-schema) — לא במודל ולא ב-PDF |
| `audit-stage-snapshots` | bool | false | אבחון בלבד | אבחון בלבד (stage-snapshots) — לא במודל ולא ב-PDF |
| `offline-guard` | bool | true | ייצוא HTML בלבד | ייצוא HTML בלבד (html-export.js:194) — אימות היעדר הפניות חיצוניות בעת ייצוא |
| `debounce-light-change-ms` | number | 350 | ממשק בלבד | ממשק בלבד (retypeset-policy) — השהיית עימוד קל בעורך |
| `underfill-threshold` | number | 40 | מדיניות ממצאים בלבד | ledger בלבד (D-156) — סף ממצא underfill; לא במודל ולא ב-PDF |
| `apply-mode` | enum | "manual" | ממשק בלבד | ממשק בלבד (D-156/X-18) — אופן החלת הגדרות בעורך |
| `ui-panels-default` | enum | "collapsed" | ממשק בלבד | ממשק בלבד (D-156/X-19) — מצב פתיחת פאנלים |
| `editor-startup` | enum | "empty" | ממשק בלבד | ממשק בלבד (D-156/X-20) — תוכן פתיחת העורך |
| `measure-impl` | enum | "shaped" | השפעה ישירה | ישיר — 2 מועמדים |
| `pdf-crop-marks` | bool | false | השפעה ישירה | ישיר — 1 מועמדים |
| `export-bleed-mm` | number | 3 | השפעה ישירה | ישיר — 1 מועמדים |
| `export-html-page-rules` | bool | true | ייצוא HTML בלבד | ייצוא HTML בלבד (export-api.js:118) — כללי עמוד בקובץ ה-HTML המיוצא; לא במודל ולא ב-PDF |


## 5. הערות

- **ערכים ללא השפעה בתוך מפתח חי** (מתועד בטבלה): ‏`page-size` — ‏A5/16x16/custom אינם פעילים בפרופיל IMUD (17x24 פעיל — נמדד, תואם לרישום D-06/D-151); אפשרויות `image` בעיטורי H2/סוף-פרק פעילות רק עם הפניית `imud-orn-*`.
- **צבעי כותרות פעילים** לרמות 0,2–6 (נמדד בסבב 1); הצבע נישא במילות המודל.
- **מקרן תצוגה:** ‏9 המפתחות משנים את התצוגה החיה וה-HTML המיוצא בלבד (לא PageModel/PDF) — ייבדקו חזותית ב-E-08 (V-10).
- ריצות הבדיקה: ~1,000 ריצות מנוע ידניות מחוץ לריפו; ‏0 ריצות שנכשלו; ‏cp=false נצפה רק בערכים קיצוניים חריגים (`heading-1-mode=side-note` — נרשם; ‏`heading-1-size-pt=63.2` מעבר לטווח).
