import json
from pathlib import Path

PRODUCTS_PATH = Path(__file__).resolve().parent / "data" / "products.json"


def load_products() -> list[dict]:
    with PRODUCTS_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_product(product_id: int) -> dict | None:
    return next((p for p in load_products() if p["id"] == product_id), None)


def get_categories() -> list[str]:
    return sorted({product["category"] for product in load_products()})
