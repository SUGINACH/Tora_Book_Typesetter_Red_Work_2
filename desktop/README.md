# Imudify — Windows desktop (Electron)

בניית Windows של תוכנת העימוד התורנית. האתר מוגש מפרוטוקול `app://` (לא `file://`)
כדי ש-Worker, WASM ו-fetch יעבדו; CSP ללא רשת; contextIsolation מופעל.

## גופנים
- **אין קובצי גופן מהריפו בעץ ה-`app/`** (הבנייה מוחקת/מדלגת על `assets/imud/fonts` וכל `*.ttf/otf/ttc/woff*`; הבנייה נכשלת אם נשאר קובץ גופן).
- בעלייה סורק ה-main process את `%WINDIR%\Fonts` ואת `%LOCALAPPDATA%\Microsoft\Windows\Fonts`, קורא את טבלת השמות (כולל TTC) ומטמן לפי mtime.
- טבלת ההחלפה: `font-replacements.json` — **שני מעברים לכל גופן ריפו**: (1) חבילת הגופנים של MS Word (אם מותקנת), (2) גופנים המגיעים עם כל Windows. הטבלה נועדה לעריכה ידנית קלה — הוסף/שנה מועמדים ב-`candidates` לפי הסדר.
- אין נפילה שקטה: גופן ללא מועמד מותקן נשאר כפי שהוא ומדווח ברשימת `missing` ביומן.

## בנייה
```bash
cd desktop
npm install
npm run dist:win
```
או ב-GitHub Actions: `Windows build` (workflow_dispatch בלבד). התוצר: NSIS + portable.

## מגבלות מוצהרות
- לא נבדק על Windows בסביבת הפיתוח הזו; ההרצה בפועל נעשית ב-workflow או אצל המשתמש.
- חתימת קוד אינה בהיקף (אלא אם המשתמש מבקש).
