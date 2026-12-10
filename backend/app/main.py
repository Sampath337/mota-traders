"""Mota Traders API with product inventory and a simple admin login."""
from pathlib import Path
from secrets import token_urlsafe
from os import environ
import sqlite3

from fastapi import FastAPI, Header, HTTPException, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

ROOT_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIR = ROOT_DIR / "frontend"
BUNDLED_UPLOAD_DIR = FRONTEND_DIR / "assets" / "uploads"
UPLOAD_DIR = Path(environ.get("MOTA_UPLOAD_DIR", BUNDLED_UPLOAD_DIR))
DB_PATH = Path(environ.get("MOTA_DB_PATH", ROOT_DIR / "mota.db"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Mota Traders API")
SESSIONS = set()
if environ.get("MOTA_ENV") == "production":
    ADMIN_USER = environ.get("MOTA_ADMIN_USER")
    ADMIN_PASSWORD = environ.get("MOTA_ADMIN_PASSWORD")
    if not ADMIN_USER or not ADMIN_PASSWORD:
        raise RuntimeError("Set MOTA_ADMIN_USER and MOTA_ADMIN_PASSWORD in production")
else:
    ADMIN_USER = environ.get("MOTA_ADMIN_USER", "motatraders")
    ADMIN_PASSWORD = environ.get("MOTA_ADMIN_PASSWORD", "mota321")

SEED_PRODUCTS = [
    ("cattle", "Patanjali Gokhadiyam", "పతంజలి గోఖాద్యం", "assets/uploads/patanjali-gokhadiyam.jpg", "50kg", "1500"),
    ("cattle", "Patanjali Silver Mama", "పతంజలి సిల్వర్ మామా", "https://patanjaligramodhyognyas.com/images/home-products/9-Silver%20Mawa.png", "50kg", "1600"),
    ("cattle", "Pesaru (Green Gram)", "పెసరు", "assets/uploads/pesaru-green-gram.jpeg", "50kg", "1200"),
    ("cattle", "Kandi (Pigeon Pea)", "కంది", "https://5.imimg.com/data5/SELLER/Default/2020/11/TM/OJ/XC/1877837/cattle-feed-500x500.jpg", "50kg", "1500"),
    ("cattle", "Pathi (Cotton)", "పత్తి", "assets/uploads/pathi-cotton.jpeg", "45kg", "2100"),
    ("cattle", "Tavudu (Rice Bran)", "తవుడు", "assets/uploads/tavudu-rice-bran.jpg", "50kg", "2000"),
    ("cattle", "Godhuma (Wheat)", "గోధుమ", "assets/uploads/godhuma-wheat-direct.jpg", "50kg", "2000"),
    ("fish", "Growel Fish Feed 6 mm", "గ్రోవెల్ చేపల దాణా 6 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("fish", "Growel Fish Feed 7 mm", "గ్రోవెల్ చేపల దాణా 7 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("fish", "Growel Fish Feed 8 mm", "గ్రోవెల్ చేపల దాణా 8 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("fish", "Growel Fish Feed 9 mm", "గ్రోవెల్ చేపల దాణా 9 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("fish", "Growel Fish Feed 10 mm", "గ్రోవెల్ చేపల దాణా 10 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("fish", "Growel Fish Feed 11 mm", "గ్రోవెల్ చేపల దాణా 11 mm", "assets/uploads/growel-fish-feed.jpg", "20kg", "2000"),
    ("hens", "Layer Powder", "లేయర్ పౌడర్", "assets/uploads/layer-powder.jpeg", "50", "2000"),
]


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT NOT NULL,
            en TEXT NOT NULL,
            te TEXT NOT NULL,
            image TEXT NOT NULL DEFAULT '',
            weight TEXT NOT NULL DEFAULT '',
            price TEXT NOT NULL DEFAULT '',
            stock INTEGER NOT NULL DEFAULT 0,
            active INTEGER NOT NULL DEFAULT 1
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS app_migrations (
            version TEXT PRIMARY KEY
        )
    """)
    if conn.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 0:
        conn.executemany(
            "INSERT INTO products (category, en, te, image, weight, price) VALUES (?, ?, ?, ?, ?, ?)",
            SEED_PRODUCTS,
        )
    migration = "seed-product-details-v1"
    if not conn.execute(
        "SELECT 1 FROM app_migrations WHERE version = ?", (migration,)
    ).fetchone():
        conn.executemany("""
            UPDATE products
            SET image = CASE WHEN image = '' THEN ? ELSE image END,
                weight = CASE WHEN weight = '' THEN ? ELSE weight END,
                price = CASE WHEN price = '' THEN ? ELSE price END
            WHERE category = ? AND en = ?
        """, [
            (image, weight, price, category, en)
            for category, en, _te, image, weight, price in SEED_PRODUCTS
        ])
        conn.execute("INSERT INTO app_migrations (version) VALUES (?)", (migration,))
    conn.commit()
    conn.close()


init_db()


class LoginRequest(BaseModel):
    username: str
    password: str


class ProductRequest(BaseModel):
    category: str
    en: str
    te: str = ""
    image: str = ""
    weight: str = ""
    price: str = ""
    stock: int = 0
    active: bool = True


def require_admin(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Admin login required")
    token = authorization.split(" ", 1)[1]
    if token not in SESSIONS:
        raise HTTPException(status_code=401, detail="Session expired")


def product_dict(row):
    return {
        "id": row["id"], "category": row["category"], "en": row["en"], "te": row["te"],
        "image": row["image"], "weight": row["weight"], "price": row["price"],
        "stock": row["stock"], "active": bool(row["active"]),
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/admin/login")
def login(data: LoginRequest):
    if data.username != ADMIN_USER or data.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    token = token_urlsafe(32)
    SESSIONS.add(token)
    return {"token": token}


@app.get("/api/products")
def get_products():
    conn = db()
    rows = conn.execute("SELECT * FROM products WHERE active = 1 ORDER BY id").fetchall()
    conn.close()
    return [product_dict(row) for row in rows]


@app.get("/api/admin/products")
def get_admin_products(authorization: str | None = Header(default=None)):
    require_admin(authorization)
    conn = db()
    rows = conn.execute("SELECT * FROM products ORDER BY id").fetchall()
    conn.close()
    return [product_dict(row) for row in rows]


@app.post("/api/admin/products")
def create_product(data: ProductRequest, authorization: str | None = Header(default=None)):
    require_admin(authorization)
    if not data.en.strip():
        raise HTTPException(status_code=422, detail="English name is required")
    conn = db()
    cursor = conn.execute("""
        INSERT INTO products (category, en, te, image, weight, price, stock, active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (data.category, data.en.strip(), data.te.strip(), data.image.strip(), data.weight.strip(), data.price.strip(), max(0, data.stock), int(data.active)))
    conn.commit()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (cursor.lastrowid,)).fetchone()
    conn.close()
    return product_dict(row)


@app.put("/api/admin/products/{product_id}")
def update_product(product_id: int, data: ProductRequest, authorization: str | None = Header(default=None)):
    require_admin(authorization)
    conn = db()
    exists = conn.execute("SELECT id FROM products WHERE id = ?", (product_id,)).fetchone()
    if not exists:
        conn.close()
        raise HTTPException(status_code=404, detail="Product not found")
    conn.execute("""
        UPDATE products SET category=?, en=?, te=?, image=?, weight=?, price=?, stock=?, active=? WHERE id=?
    """, (data.category, data.en.strip(), data.te.strip(), data.image.strip(), data.weight.strip(), data.price.strip(), max(0, data.stock), int(data.active), product_id))
    conn.commit()
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    conn.close()
    return product_dict(row)


@app.delete("/api/admin/products/{product_id}")
def delete_product(product_id: int, authorization: str | None = Header(default=None)):
    require_admin(authorization)
    conn = db()
    result = conn.execute("DELETE FROM products WHERE id = ?", (product_id,))
    conn.commit()
    conn.close()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"deleted": True}


@app.post("/api/admin/upload")
async def upload_image(file: UploadFile = File(...), authorization: str | None = Header(default=None)):
    require_admin(authorization)
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=422, detail="Please upload an image file")
    extension = Path(file.filename or "image").suffix.lower() or ".jpg"
    if extension not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
        raise HTTPException(status_code=422, detail="Use JPG, PNG, WEBP or GIF")
    filename = token_urlsafe(12) + extension
    destination = UPLOAD_DIR / filename
    with destination.open("wb") as output:
        output.write(await file.read())
    return {"url": f"assets/uploads/{filename}"}


@app.get("/assets/uploads/{filename}", include_in_schema=False)
def uploaded_image(filename: str):
    if Path(filename).name != filename or filename in {".", ".."}:
        raise HTTPException(status_code=404, detail="Image not found")
    for directory in (UPLOAD_DIR, BUNDLED_UPLOAD_DIR):
        image_path = directory / filename
        if image_path.is_file():
            return FileResponse(image_path)
    raise HTTPException(status_code=404, detail="Image not found")


# Keep this last: serve the frontend and uploaded images.
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="website")
