"""
اسکریپت برای به‌روزرسانی عکس‌های آیتم‌های منو
این اسکریپت عکس‌های آیتم‌های موجود را به‌روز می‌کند
"""

from database import SessionLocal, MenuItem

def update_menu_images():
    db = SessionLocal()
    try:
        # به‌روزرسانی کباب کوبیده
        kobideh = db.query(MenuItem).filter(MenuItem.name_fa.like("%کباب%")).first()
        if kobideh:
            kobideh.name_fa = "کباب کوبیده"
            kobideh.name = "Kobideh"
            kobideh.image_url = "/menu-picture/kobideh.jpeg"
            print("✓ کباب کوبیده به‌روز شد")
        
        # به‌روزرسانی قورمه سبزی
        ghormeh = db.query(MenuItem).filter(MenuItem.name_fa == "قورمه سبزی").first()
        if ghormeh:
            ghormeh.image_url = "/menu-picture/ghorme-sabzi.jpeg"
            print("✓ قورمه سبزی به‌روز شد")
        
        # افزودن یا به‌روزرسانی خورشت قیمه
        qeimeh = db.query(MenuItem).filter(MenuItem.name_fa == "خورشت قیمه").first()
        if not qeimeh:
            qeimeh = MenuItem(
                name="Qeimeh",
                name_fa="خورشت قیمه",
                description="Traditional Persian split pea stew",
                description_fa="خورشت قیمه با لپه و گوشت",
                price=100000,
                category="main",
                image_url="/menu-picture/qeimeh.jpeg"
            )
            db.add(qeimeh)
            print("✓ خورشت قیمه اضافه شد")
        else:
            qeimeh.image_url = "/menu-picture/qeimeh.jpeg"
            print("✓ خورشت قیمه به‌روز شد")
        
        # به‌روزرسانی زرشک پلو
        zereshk = db.query(MenuItem).filter(MenuItem.name_fa.like("%زرشک%")).first()
        if zereshk:
            zereshk.name_fa = "زرشک پلو با مرغ"
            zereshk.image_url = "/menu-picture/zeresh-polo.jpeg"
            print("✓ زرشک پلو با مرغ به‌روز شد")
        
        # به‌روزرسانی ته دیگ
        tahdig = db.query(MenuItem).filter(MenuItem.name_fa == "ته دیگ").first()
        if tahdig:
            tahdig.image_url = "/menu-picture/tahdig.jpeg"
            print("✓ ته دیگ به‌روز شد")
        
        # به‌روزرسانی ماست و خیار
        mast = db.query(MenuItem).filter(MenuItem.name_fa == "ماست و خیار").first()
        if mast:
            mast.image_url = "/menu-picture/mast-khiar.jpeg"
            print("✓ ماست و خیار به‌روز شد")
        
        # به‌روزرسانی سالاد شیرازی
        shirazi = db.query(MenuItem).filter(MenuItem.name_fa == "سالاد شیرازی").first()
        if shirazi:
            shirazi.image_url = "/menu-picture/shirazi.jpeg"
            print("✓ سالاد شیرازی به‌روز شد")
        
        # به‌روزرسانی دوغ آبعلی
        doogh = db.query(MenuItem).filter(MenuItem.name_fa.like("%دوغ%")).first()
        if doogh:
            doogh.name_fa = "دوغ آبعلی"
            doogh.name = "Doogh Abail"
            doogh.image_url = "/menu-picture/doogh-abail.jpeg"
            print("✓ دوغ آبعلی به‌روز شد")
        
        # افزودن یا به‌روزرسانی کوکاکولا
        cola = db.query(MenuItem).filter(MenuItem.name_fa == "کوکاکولا مشکی").first()
        if not cola:
            cola = MenuItem(
                name="Coca Cola",
                name_fa="کوکاکولا مشکی",
                description="Classic cola drink",
                description_fa="کوکاکولا مشکی خنک",
                price=12000,
                category="drink",
                image_url="/menu-picture/cocacola.jpeg"
            )
            db.add(cola)
            print("✓ کوکاکولا مشکی اضافه شد")
        else:
            cola.image_url = "/menu-picture/cocacola.jpeg"
            print("✓ کوکاکولا مشکی به‌روز شد")
        
        # حذف شربت
        sharbat = db.query(MenuItem).filter(MenuItem.name_fa == "شربت").first()
        if sharbat:
            db.delete(sharbat)
            print("✓ شربت حذف شد")
        
        db.commit()
        print("\n✅ تمام تغییرات با موفقیت اعمال شدند!")
        
    except Exception as e:
        db.rollback()
        print(f"❌ خطا: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    update_menu_images()

