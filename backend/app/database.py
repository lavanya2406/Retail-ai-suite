import datetime
import random
import math
import pandas as pd
import ast
import os
import json
from app.services.auth import hash_password

# =====================================================
# PATH SETUP
# =====================================================

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
USERS_FILE = os.path.join(DATA_DIR, "users.json")

# =====================================================
# SELLER / USER STORAGE
# =====================================================

def load_users() -> dict:
    if not os.path.exists(USERS_FILE):
        # Seed default admin user
        default_admin = {
            "username": "admin",
            "password_hash": hash_password("password123"),
            "name": "Enterprise Admin",
            "email": "admin@retailai360.com",
            "role": "Admin"
        }
        with open(USERS_FILE, "w") as f:
            json.dump({"admin": default_admin}, f, indent=4)
        return {"admin": default_admin}
        
    try:
        with open(USERS_FILE, "r") as f:
            return json.load(f)
    except Exception:
        return {}

def save_users(users: dict):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=4)

USERS = load_users()


# =====================================================
# LOAD PRODUCTS
# =====================================================

products_df = pd.read_csv(
    os.path.join(DATA_DIR, "products.csv")
)

PRODUCTS = []

for _, row in products_df.iterrows():
    icon = "🛍️"

    if row["category"] == "Electronics":
        icon = "📱"
    elif row["category"] == "Groceries":
        icon = "🥬"
    elif row["category"] == "Apparel":
        icon = "👕"
    elif row["category"] == "Home":
        icon = "🏠"
    elif row["category"] == "Beauty":
        icon = "💄"

    PRODUCTS.append({
        "id": int(row["id"]),
        "name": row["name"],
        "category": row["category"],
        "price": float(row["price"]),
        "stock": int(row["stock"]),
        "description": row["description"],
        "image": icon
    })

# =====================================================
# LOAD CUSTOMERS
# =====================================================

customers_df = pd.read_csv(
    os.path.join(DATA_DIR, "customers.csv")
)

CUSTOMERS = []

for _, row in customers_df.iterrows():
    CUSTOMERS.append({
    "id": int(row["id"]),
    "name": row["name"],
    "email": row["email"],
    "city": row["city"],
    "purchase_history": ast.literal_eval(
        row["purchase_history"]
    ),

    # Frontend-required fields
    "recent_browsing": [],
    "category_affinity": {
        "Electronics": 0.3,
        "Groceries": 0.3,
        "Apparel": 0.4
    },
    "description": ""
})

# =====================================================
# LOAD ORDERS
# =====================================================

orders_df = pd.read_csv(
    os.path.join(DATA_DIR, "orders.csv")
)

ORDERS = []

grouped_orders = orders_df.groupby("order_id")

for order_id, group in grouped_orders:

    first_row = group.iloc[0]

    items = []

    for _, row in group.iterrows():

        items.append({
            "product_id": int(row["product_id"]),
            "name": row["product_name"],
            "quantity": int(row["quantity"]),
            "price": float(row["price"])
        })

    ORDERS.append({
        "order_id": order_id,
        "customer_id": int(first_row["customer_id"]),
        "date": first_row["date"],
        "status": first_row["status"],
        "items": items,
        "total": float(first_row["total"]),

        # Required by chatbot UI
        "tracking_steps": [
            {
                "status": "Order Placed",
                "time": first_row["date"],
                "completed": True
            },
            {
                "status": "Packed",
                "time": first_row["date"],
                "completed": True
            },
            {
                "status": "Shipped",
                "time": first_row["date"],
                "completed": True
            },
            {
                "status": first_row["status"],
                "time": first_row["date"],
                "completed": first_row["status"] != "Pending"
            }
        ]
})

# =====================================================
# LOAD COMPETITORS
# =====================================================

competitors_df = pd.read_csv(
    os.path.join(DATA_DIR, "competitors.csv")
)

COMPETITORS = {}

for _, row in competitors_df.iterrows():

    COMPETITORS[int(row["product_id"])] = {
        "name": row["competitor_name"],
        "base_price": float(row["competitor_price"]),
        "stock_status": row["stock_status"]
    }
    
def get_product(product_id: int):

    return next(
        (p for p in PRODUCTS if p["id"] == product_id),
        None
    )

def get_customer(customer_id: int):

    return next(
        (c for c in CUSTOMERS if c["id"] == customer_id),
        None
    )

def get_order(order_id: str):

    return next(
        (o for o in ORDERS if o["order_id"] == order_id),
        None
    )

# =====================================================
# SALES HISTORY GENERATION
# =====================================================

def generate_sales_history(product_id: int) -> list:
    """
    Generates realistic daily sales history for 180 days.
    """

    random.seed(product_id)

    sales = []

    base_qty = 15.0

    product = get_product(product_id)

    if product:

        category = product["category"]

        if category == "Groceries":
            base_qty = 85.0

        elif category == "Electronics":
            base_qty = 8.0

        elif category == "Apparel":
            base_qty = 20.0

    start_date = datetime.date.today() - datetime.timedelta(days=180)

    for i in range(180):

        current_date = start_date + datetime.timedelta(days=i)

        day_of_week = current_date.weekday()

        # Weekend boost
        weekly_factor = 1.35 if day_of_week in [4, 5, 6] else 0.85

        # Growth trend
        trend_factor = 1.0 + (i / 360.0)

        # Random noise
        noise = random.uniform(-0.15, 0.15)

        qty = (
            base_qty
            * weekly_factor
            * trend_factor
            * (1.0 + noise)
        )

        sales.append({
            "date": current_date.strftime("%Y-%m-%d"),
            "sales": round(max(0.0, qty), 2)
        })

    return sales

# =====================================================
# GENERATE SALES HISTORIES
# =====================================================

SALES_HISTORIES = {
    p["id"]: generate_sales_history(p["id"])
    for p in PRODUCTS
}

# =====================================================
# HELPER FUNCTIONS
# =====================================================

