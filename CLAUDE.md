# Project Engineering & Architecture Rules

## 0. סמכות ואימות (Q9 — 30.11.2026, תכנית מאוחדת)

**סדר הסמכות (מחייב):**
1. `UNIFIED_FINAL_GOAL_2026-11-30.md` + `UNIFIED_PRODUCTION_PLAN_2026-11-30.md` (ענף `docs/unified-final-goal-and-plan-20261129`).
2. `DECISIONS.md` (W2:D-n; מרחבי מספור — ראה טבלת ההתאמה בסוף הקובץ), `ISSUE_REGISTRY.md`, `WORKLOG.md`, `spec/UNIFIED_REQUIREMENTS_REGISTER_2026-11-30.md` — בענף הביצוע `fix/pdf-header-baseline-20261127`.
3. קטלוג ההגדרות (`spec/קטלוג…`) — מקור תיעודי; **הרישום בקוד (settings-registry.js) הוא מקור האמת להגדרות** (261; ראה `audits/SETTINGS_COUNT_RECONCILIATION_2026-11-30.md`).
4. כל מסמך אחר — היסטוריה/ראיות בלבד (מסומן כך ב-`audits/MAIN_DOCS_UNIFICATION_2026-11-30.md`).

**אימות ידני מותר (Q9, הופעל):** קריאת מקור; הרצת מנוע ידנית ב-Node; הפקת HTML/PDF מהמוצר; ניתוח קריאה-בלבד של PDF/HTML (PyMuPDF/pdfplumber/fontTools); שימוש חי בדפדפן במועמד הפרוס. **אסור:** ‏GitHub Actions/CI, ‏npm test/סוכני בדיקה/E2E אוטומטי/coverage/benchmark, קובצי בדיקה (מעבר ל-T0.2 שבוצע), סקריפט אימות בריפו. מחויב: ‏commit-ים `[skip ci]` לענף הייעודי (לא `main`), בנייה ידנית, ראיות E0–E5 לפי התכנית.


This project is a JavaScript typesetting engine built from scratch with a large, multi-layered configuration system. Every session MUST follow these mandatory workflows and load the corresponding skills from `.claude/skills/`.

## 1. Mandatory Architectural Discipline
- **Before modifying code or adding features:** Apply `decoupled-config-architecture` and `codebase-impact`.
  - Keep **style/layout definitions** strictly separate from **text identifier mappings** (two-file separation).
  - Engine functions MUST remain blind to raw text identifiers (`"כותרת 2 - "`) and style names (`"A1"`); operate strictly on resolved property objects.
  - Support both absolute and relative/contextual properties (e.g., `-2pt` relative font size for inline parenthesized text) through the central resolver.
  - **Never** bypass the settings panel with hardcoded fallbacks during bug fixes.
- **When fixing bugs:** Apply `systematic-debugging` to isolate the root cause before editing.
- **Before finishing any task:** Apply `self-code-review` to verify end-to-end wiring, dead code removal, and performance.

## 2. Two-Tier PDF Verification Workflow (`deep-typesetting-inspector`)
Never export or inspect the entire book during iterative work unless explicitly requested. Use the two-tier inspection mode:
1. **Targeted Page Inspection (During Active Fixes):**
   - When fixing an issue affecting a specific layout type or page (e.g., title page, footnotes, side titles, chapter headers), export and inspect **ONLY that target page or minimal test fixture** (e.g., `--pages 1` or `--fixture title-page`).
   - Run `deep-typesetting-inspector` in **Targeted Mode** until that specific page reports zero geometric or typographic anomalies.
2. **Full-Book Regression Audit (End of Session / Milestone):**
   - After completing a batch of multiple fixes or structural changes, run `deep-typesetting-inspector` in **Full-Book Mode** across all pages to catch cross-page spillover or unintended regressions.
