# پروژه رستوران ایرانی 🍽️

یک سیستم مدرن سفارش‌گیری رستوران با بک‌اند Python و فرانت‌اند React

## ویژگی‌ها

- ✅ نمایش منوی ایرانی با دسته‌بندی
- ✅ انتخاب غذا و تعیین تعداد
- ✅ ثبت اطلاعات مشتری (نام، نام خانوادگی، شماره تماس)
- ✅ پیگیری سفارش‌ها بر اساس شماره تماس
- ✅ رابط کاربری مدرن با فونت Vazir
- ✅ دیتابیس SQLite

## ساختار پروژه

```
az-software-uni-project/
├── backend/          # بک‌اند Python (FastAPI)
├── frontend/         # فرانت‌اند React
└── README.md
```

## راه‌اندازی

### 1. راه‌اندازی بک‌اند

```bash
cd backend
pip install -r requirements.txt
python database.py
uvicorn main:app --reload
```

بک‌اند در آدرس `http://localhost:8000` اجرا می‌شود.

### 2. راه‌اندازی فرانت‌اند

در ترمینال جدید:

```bash
cd frontend
npm install
npm start
```

فرانت‌اند در آدرس `http://localhost:3000` اجرا می‌شود.

## استفاده

1. باز کردن مرورگر و رفتن به `http://localhost:3000`
2. انتخاب غذا از منو و تعیین تعداد
3. کلیک روی "ادامه سفارش" و وارد کردن اطلاعات
4. برای پیگیری سفارش، به تب "پیگیری سفارش" بروید و شماره تماس را وارد کنید

## تکنولوژی‌ها

- **Backend**: FastAPI, SQLAlchemy, SQLite
- **Frontend**: React, React Router, Axios
- **Font**: Vazirmatn (Vazir)

## API Endpoints

- `GET /api/menu` - دریافت لیست منو
- `POST /api/orders` - ثبت سفارش جدید
- `GET /api/orders/{phone_number}` - دریافت سفارش‌ها بر اساس شماره تماس

