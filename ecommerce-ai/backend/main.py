import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

try:
    from .ai_service import generate_chat_response
    from .config import settings
    from .product_service import get_categories, get_product, load_products
    from .rate_limiter import InMemoryRateLimiter
    from .schemas import ChatRequest, ChatResponse, HealthResponse
except ImportError:
    from ai_service import generate_chat_response
    from config import settings
    from product_service import get_categories, get_product, load_products
    from rate_limiter import InMemoryRateLimiter
    from schemas import ChatRequest, ChatResponse, HealthResponse

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="ShopSmart AI API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

rate_limiter = InMemoryRateLimiter(
    settings.requests_per_minute,
    settings.requests_per_day,
)


@app.on_event("startup")
def validate_configuration():
    if not settings.gemini_api_key:
        logger.warning("GEMINI_API_KEY is not configured; AI chat will be unavailable.")


@app.get("/api/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="ok",
        ai_configured=bool(settings.gemini_api_key),
    )


@app.get("/api/products")
def products():
    return load_products()


@app.get("/api/products/{product_id}")
def product(product_id: int):
    item = get_product(product_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return item


@app.get("/api/categories")
def categories():
    return get_categories()


@app.post("/api/ai/chat", response_model=ChatResponse)
def chat(request: ChatRequest, http_request: Request):
    client_key = http_request.client.host if http_request.client else "unknown"
    allowed, message = rate_limiter.is_allowed(client_key)
    if not allowed:
        raise HTTPException(status_code=429, detail=message)
    try:
        return generate_chat_response(request.message)
    except RuntimeError as exc:
        if "API key" in str(exc):
            raise HTTPException(status_code=503, detail="AI assistant is not configured.") from exc
        raise HTTPException(status_code=502, detail="AI assistant is temporarily unavailable.") from exc
    except TimeoutError as exc:
        raise HTTPException(status_code=504, detail="AI assistant timed out. Please try again.") from exc
    except Exception:
        logger.exception("AI request failed")
        raise HTTPException(status_code=502, detail="AI assistant could not process the request.") from None


frontend_dir = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
