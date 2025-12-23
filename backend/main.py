from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from database import SessionLocal, MenuItem, Order, OrderItem, init_db
from models import MenuItemResponse, OrderCreate, OrderResponse
from datetime import datetime

app = FastAPI(title="رستوران دانشگاه شهرقدس", description="سیستم سفارش‌گیری رستوران")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.on_event("startup")
async def startup_event():
    init_db()


@app.get("/api/menu", response_model=List[MenuItemResponse])
def get_menu(db: Session = Depends(get_db)):
    """دریافت لیست منو"""
    menu_items = db.query(MenuItem).all()
    return menu_items


@app.post("/api/orders", response_model=OrderResponse)
def create_order(order_data: OrderCreate, db: Session = Depends(get_db)):
    """ثبت سفارش جدید"""
    # محاسبه قیمت کل
    total_price = 0
    order_items_data = []
    
    for item in order_data.items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == item.menu_item_id).first()
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"آیتم منو با شناسه {item.menu_item_id} یافت نشد")
        
        item_total = menu_item.price * item.quantity
        total_price += item_total
        order_items_data.append({
            "menu_item": menu_item,
            "quantity": item.quantity,
            "price": menu_item.price
        })
    
    # ایجاد سفارش
    order = Order(
        customer_name=order_data.customer_name,
        customer_last_name=order_data.customer_last_name,
        phone_number=order_data.phone_number,
        total_price=total_price
    )
    db.add(order)
    db.flush()
    
    # افزودن آیتم‌های سفارش
    for item_data in order_items_data:
        order_item = OrderItem(
            order_id=order.id,
            menu_item_id=item_data["menu_item"].id,
            quantity=item_data["quantity"],
            price=item_data["price"]
        )
        db.add(order_item)
    
    db.commit()
    db.refresh(order)
    
    return order


@app.get("/api/orders/{phone_number}", response_model=List[OrderResponse])
def get_orders_by_phone(phone_number: str, db: Session = Depends(get_db)):
    """دریافت سفارش‌ها بر اساس شماره تماس"""
    orders = db.query(Order).filter(Order.phone_number == phone_number).order_by(Order.created_at.desc()).all()
    return orders


@app.get("/")
def root():
    return {"message": "خوش آمدید به API رستوران دانشگاه شهرقدس"}

