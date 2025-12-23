from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./restaurant.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class MenuItem(Base):
    __tablename__ = "menu_items"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    name_fa = Column(String, nullable=False)
    description = Column(String)
    description_fa = Column(String)
    price = Column(Float, nullable=False)
    image_url = Column(String)
    category = Column(String)


class Order(Base):
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    customer_last_name = Column(String, nullable=False)
    phone_number = Column(String, nullable=False, index=True)
    total_price = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    items = relationship("OrderItem", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_items"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"))
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    
    order = relationship("Order", back_populates="items")
    menu_item = relationship("MenuItem")


def init_db():
    Base.metadata.create_all(bind=engine)
    
    # افزودن آیتم‌های منوی ایرانی
    db = SessionLocal()
    try:
        if db.query(MenuItem).count() == 0:
            menu_items = [
                MenuItem(
                    name="Kobideh",
                    name_fa="کباب کوبیده",
                    description="Delicious grilled minced meat kebab",
                    description_fa="کباب کوبیده خوشمزه و بریان شده",
                    price=340000,
                    category="main",
                    image_url="/menu-picture/kobideh.jpeg"
                ),
                MenuItem(
                    name="Ghormeh Sabzi",
                    name_fa="قورمه سبزی",
                    description="Traditional Persian herb stew",
                    description_fa="خورش سنتی قورمه سبزی با لوبیا",
                    price=310000,
                    category="main",
                    image_url="/menu-picture/ghorme-sabzi.jpeg"
                ),
                MenuItem(
                    name="Qeimeh",
                    name_fa="خورشت قیمه",
                    description="Traditional Persian split pea stew",
                    description_fa="خورشت قیمه با لپه و گوشت",
                    price=280000,
                    category="main",
                    image_url="/menu-picture/qeimeh.jpeg"
                ),
                MenuItem(
                    name="Zereshk Polo",
                    name_fa="زرشک پلو با مرغ",
                    description="Rice with barberries and chicken",
                    description_fa="برنج زرشک پلو با مرغ",
                    price=260000,
                    category="main",
                    image_url="/menu-picture/zeresh-polo.jpeg"
                ),
                MenuItem(
                    name="Tahdig",
                    name_fa="ته دیگ",
                    description="Crispy rice bottom",
                    description_fa="ته دیگ ترد و خوشمزه",
                    price=110000,
                    category="side",
                    image_url="/menu-picture/tahdig.jpeg"
                ),
                MenuItem(
                    name="Mast-o-Khiar",
                    name_fa="ماست و خیار",
                    description="Yogurt with cucumber",
                    description_fa="ماست و خیار تازه",
                    price=145000,
                    category="side",
                    image_url="/menu-picture/mast-khiar.jpeg"
                ),
                MenuItem(
                    name="Salad Shirazi",
                    name_fa="سالاد شیرازی",
                    description="Fresh Persian salad",
                    description_fa="سالاد شیرازی تازه",
                    price=95000,
                    category="side",
                    image_url="/menu-picture/shirazi.jpeg"
                ),
                MenuItem(
                    name="Doogh Abail",
                    name_fa="دوغ آبعلی",
                    description="Traditional Persian yogurt drink",
                    description_fa="دوغ آبعلی خنک و گوارا",
                    price=35000,
                    category="drink",
                    image_url="/menu-picture/doogh-abail.jpeg"
                ),
                MenuItem(
                    name="Coca Cola",
                    name_fa="کوکاکولا مشکی",
                    description="Classic cola drink",
                    description_fa="کوکاکولا مشکی خنک",
                    price=40000,
                    category="drink",
                    image_url="/menu-picture/cocacola.jpeg"
                ),
            ]
            db.add_all(menu_items)
            db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    init_db()

