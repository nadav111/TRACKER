# Portfolio Tracker

מערכת לניהול ומעקב אחר תיק השקעות — BLINK, מיטב, בנק הפועלים.

---

## הרצה מקומית (ללא Docker)

### Backend

```bash
cd backend
npm install
npm run dev        # dev mode (nodemon)
# או: npm start   # production
```

השרת עולה על: http://localhost:3001

### Frontend

```bash
cd frontend
npm install
npm run dev
```

הממשק עולה על: http://localhost:5173

---

## הרצה עם Docker Compose

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend:  http://localhost:3001

---

## שימוש

1. פתח את הדפדפן על http://localhost:5173
2. הכן קובץ CSV בפורמט:

```csv
date,symbol,type,quantity,price,currency
2025-01-01,VOO,buy,10,400,USD
2025-02-01,QQQ,buy,5,350,USD
2025-03-15,VOO,sell,2,450,USD
```

3. העלה את הקובץ — הדשבורד יתמלא אוטומטית.

---

## API Endpoints

| Method | Path | תיאור |
|--------|------|-------|
| POST | /api/portfolio/upload | העלאת CSV |
| GET  | /api/portfolio/summary | קבלת תיק מחושב |
| GET  | /api/portfolio/transactions | רשימת טרנזקציות |
| DELETE | /api/portfolio/reset | איפוס |
| GET  | /health | בדיקת חיות |

---

## מה המערכת מחשבת

- **אחזקות**: כמות, עלות ממוצעת, שווי שוק, רווח/הפסד
- **התפלגות**: % מהתיק לכל נכס
- **סיכונים**: ריכוזיות, פיזור נמוך
- **תרחישים**: ירידה 10% / 20% / 30%
- **תובנות**: ניתוח טקסטואלי של חשיפות

> המחיר הנוכחי = מחיר הרכישה האחרון (MVP ללא עדכון בזמן אמת).

---

## הרחבות עתידיות

- חיבור ל-API של יאהו פייננס / Alpha Vantage לעדכון מחירים חי
- אימות משתמשים
- שמירת נתונים ב-DB
- ייצוא PDF
