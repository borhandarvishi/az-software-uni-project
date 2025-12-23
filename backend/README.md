# Backend - رستوران ایرانی

## نصب و راه‌اندازی

```bash
cd backend
pip install -r requirements.txt
python database.py
uvicorn main:app --reload
```

API در آدرس `http://localhost:8000` در دسترس خواهد بود.

## Endpoints

- `GET /api/menu` - دریافت لیست منو
- `POST /api/orders` - ثبت سفارش جدید
- `GET /api/orders/{phone_number}` - دریافت سفارش‌ها بر اساس شماره تماس

