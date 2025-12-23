from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from decimal import Decimal, ROUND_HALF_UP
import os
import sqlite3
import json
from datetime import datetime


app = Flask(
    __name__,
    static_folder=os.path.join(os.path.dirname(__file__), "..", "frontend"),
    static_url_path="",
)
CORS(app)

# Serve pictures folder as static files
@app.route("/pictures/<path:filename>")
def serve_pictures(filename):
    pictures_dir = os.path.join(os.path.dirname(__file__), "..", "pictures")
    return send_from_directory(pictures_dir, filename)

BASE_DIR = os.path.dirname(__file__)
DB_PATH = os.path.join(BASE_DIR, "orders.db")


IPHONES = [
    # --- iPhone 15 series ---
    {
        "id": 1,
        "name": "iPhone 15",
        "series": 15,
        "storage": "128GB",
        "color": "Black",
        "price": 900,
        "image": "iphone15-normal.jpg",
    },
    {
        "id": 2,
        "name": "iPhone 15 Pro",
        "series": 15,
        "storage": "256GB",
        "color": "Black Titanium",
        "price": 1100,
        "image": "iphone15-pro.jpg",
    },
    {
        "id": 3,
        "name": "iPhone 15 Pro Max",
        "series": 15,
        "storage": "256GB",
        "color": "Black Titanium",
        "price": 1250,
        "image": "iphone15-promax.jpg",
    },
    # --- iPhone 16 series ---
    {
        "id": 4,
        "name": "iPhone 16",
        "series": 16,
        "storage": "128GB",
        "color": "Starlight",
        "price": 1000,
        "image": "iphone16-normal.jpg",
    },
    {
        "id": 5,
        "name": "iPhone 16 Pro",
        "series": 16,
        "storage": "256GB",
        "color": "Desert Titanium",
        "price": 1200,
        "image": "iphone16-pro.jpg",
    },
    {
        "id": 6,
        "name": "iPhone 16 Pro Max",
        "series": 16,
        "storage": "256GB",
        "color": "Desert Titanium",
        "price": 1350,
        "image": "iphone16-promax.jpg",
    },
    # --- iPhone 17 series ---
    {
        "id": 7,
        "name": "iPhone 17",
        "series": 17,
        "storage": "128GB",
        "color": "Silver",
        "price": 1100,
        "image": "iphone17-normal.jpg",
    },
    {
        "id": 8,
        "name": "iPhone 17 Pro",
        "series": 17,
        "storage": "256GB",
        "color": "Graphite",
        "price": 1300,
        "image": "iphone17-pro.jpg",
    },
    {
        "id": 9,
        "name": "iPhone 17 Pro Max",
        "series": 17,
        "storage": "256GB",
        "color": "Graphite",
        "price": 1450,
        "image": "iphone17-promax.jpg",
    },
]

TAX_RATE = Decimal("0.10")   # 10%
DUTY_RATE = Decimal("0.03")  # 3%
DISCOUNT_RATE = Decimal("0.05")  # 5%
VALID_CODES = {"nikky", "sianaky"}


def money(value: Decimal) -> float:
    """Round to 2 decimals and return as float for JSON responses."""
    return float(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def init_db():
    """Create orders table if it does not exist."""
    conn = sqlite3.connect(DB_PATH)
    try:
        # Check if table exists
        cursor = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='orders'"
        )
        table_exists = cursor.fetchone() is not None
        
        if not table_exists:
            # Create new table with all columns
            conn.execute(
                """
                CREATE TABLE orders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    first_name TEXT NOT NULL,
                    last_name TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    items_json TEXT NOT NULL,
                    subtotal REAL NOT NULL,
                    tax REAL NOT NULL,
                    duty REAL NOT NULL,
                    price_with_extras REAL NOT NULL,
                    discount REAL NOT NULL,
                    total REAL NOT NULL,
                    discount_code TEXT,
                    created_at TEXT NOT NULL
                )
                """
            )
        else:
            # Check if first_name column exists (for migration)
            cursor = conn.execute("PRAGMA table_info(orders)")
            columns = [row[1] for row in cursor.fetchall()]
            
            # Migration: add first_name and last_name if they don't exist
            if 'first_name' not in columns:
                try:
                    conn.execute("ALTER TABLE orders ADD COLUMN first_name TEXT DEFAULT ''")
                except sqlite3.OperationalError:
                    pass  # Column might already exist
            
            if 'last_name' not in columns:
                try:
                    conn.execute("ALTER TABLE orders ADD COLUMN last_name TEXT DEFAULT ''")
                except sqlite3.OperationalError:
                    pass  # Column might already exist
        
        conn.commit()
    finally:
        conn.close()


def calculate_cart(items, discount_code: str):
    """Core calculation used by both /api/calculate and /api/orders."""
    code = (discount_code or "").strip().lower()
    subtotal = Decimal("0")
    detailed_items = []

    product_map = {p["id"]: p for p in IPHONES}

    for item in items or []:
        pid = item.get("productId")
        qty = int(item.get("quantity", 1) or 1)
        product = product_map.get(pid)
        if not product or qty <= 0:
            continue

        unit_price = Decimal(str(product["price"]))
        line_total = unit_price * qty
        subtotal += line_total
        detailed_items.append(
            {
                "productId": pid,
                "name": product["name"],
                "quantity": qty,
                "unitPrice": money(unit_price),
                "lineTotal": money(line_total),
            }
        )

    tax = subtotal * TAX_RATE
    duty = subtotal * DUTY_RATE
    price_with_extras = subtotal + tax + duty

    has_discount = code in VALID_CODES and price_with_extras > 0
    discount = price_with_extras * DISCOUNT_RATE if has_discount else Decimal("0")
    total = price_with_extras - discount

    return {
        "items": detailed_items,
        "subtotal": money(subtotal),
        "tax": money(tax),
        "duty": money(duty),
        "priceWithExtras": money(price_with_extras),
        "discount": money(discount),
        "total": money(total),
        "appliedDiscountCode": code if has_discount else None,
        "rates": {
            "tax": float(TAX_RATE),
            "duty": float(DUTY_RATE),
            "discount": float(DISCOUNT_RATE),
        },
    }


# initialize database on startup
init_db()


@app.route("/")
def index():
    # Serve the React-less single-page frontend
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/products", methods=["GET"])
def get_products():
    return jsonify({"products": IPHONES})


@app.route("/api/calculate", methods=["POST"])
def calculate():
    data = request.get_json(force=True, silent=True) or {}
    items = data.get("items", [])
    code = (data.get("discountCode") or "").strip().lower()

    result = calculate_cart(items, code)
    return jsonify(result)


@app.route("/api/orders", methods=["POST"])
def create_order():
    """Save an order in SQLite with first name, last name, phone number and full breakdown."""
    data = request.get_json(force=True, silent=True) or {}
    first_name = (data.get("firstName") or "").strip()
    last_name = (data.get("lastName") or "").strip()
    phone = (data.get("phone") or "").strip()
    items = data.get("items", [])
    discount_code = data.get("discountCode") or ""

    if not first_name:
        return jsonify({"error": "firstName is required"}), 400
    if not last_name:
        return jsonify({"error": "lastName is required"}), 400
    if not phone:
        return jsonify({"error": "phone is required"}), 400

    # reuse core calculation
    calc = calculate_cart(items, discount_code)

    if not calc["items"]:
        return jsonify({"error": "cart is empty"}), 400

    conn = sqlite3.connect(DB_PATH)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO orders (
                first_name,
                last_name,
                phone,
                items_json,
                subtotal,
                tax,
                duty,
                price_with_extras,
                discount,
                total,
                discount_code,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                first_name,
                last_name,
                phone,
                json.dumps(calc["items"], ensure_ascii=False),
                calc["subtotal"],
                calc["tax"],
                calc["duty"],
                calc["priceWithExtras"],
                calc["discount"],
                calc["total"],
                calc["appliedDiscountCode"],
                datetime.utcnow().isoformat(timespec="seconds"),
            ),
        )
        order_id = cur.lastrowid
        conn.commit()
    finally:
        conn.close()

    return jsonify(
        {
            "success": True,
            "orderId": order_id,
            "firstName": first_name,
            "lastName": last_name,
            "phone": phone,
            "pricing": calc,
        }
    )


@app.route("/api/orders/search", methods=["POST"])
def search_orders():
    """Search orders by phone number."""
    data = request.get_json(force=True, silent=True) or {}
    phone = (data.get("phone") or "").strip()

    if not phone:
        return jsonify({"error": "phone is required"}), 400

    conn = sqlite3.connect(DB_PATH)
    try:
        cur = conn.cursor()
        cur.execute(
            """
            SELECT 
                id,
                first_name,
                last_name,
                phone,
                items_json,
                subtotal,
                tax,
                duty,
                price_with_extras,
                discount,
                total,
                discount_code,
                created_at
            FROM orders
            WHERE phone = ?
            ORDER BY created_at DESC
            """,
            (phone,),
        )
        rows = cur.fetchall()
    finally:
        conn.close()

    orders = []
    for row in rows:
        orders.append({
            "id": row[0],
            "firstName": row[1],
            "lastName": row[2],
            "phone": row[3],
            "items": json.loads(row[4]),
            "subtotal": row[5],
            "tax": row[6],
            "duty": row[7],
            "priceWithExtras": row[8],
            "discount": row[9],
            "total": row[10],
            "discountCode": row[11],
            "createdAt": row[12],
        })

    return jsonify({"success": True, "orders": orders})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)



