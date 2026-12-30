# ShopSmart AI

ShopSmart AI is a responsive catalogue-based e-commerce demo with a FastAPI backend and a Google Gemini shopping assistant. Product data comes only from `backend/data/products.json`; no database or payment gateway is required.

## Structure

```text
ecommerce-ai/
├── frontend/
│   ├── index.html
│   ├── products.html
│   ├── cart.html
│   ├── css/style.css
│   ├── js/
│   └── assets/
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── ai_service.py
│   ├── product_service.py
│   ├── rate_limiter.py
│   ├── schemas.py
│   ├── data/products.json
│   └── requirements.txt
├── .env
├── .env.example
└── README.md
```

## Setup

Python 3.12 or newer is required.

```powershell
cd ecommerce-ai
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` in `.env`. The model is configurable with `GEMINI_MODEL`; confirm the identifier is enabled for your Google Gen AI project. Never commit `.env`.

## Run

Backend:

```powershell
cd ecommerce-ai
.\.venv\Scripts\Activate.ps1
uvicorn backend.main:app --reload
```

Open `http://127.0.0.1:8000` to use the frontend served by FastAPI. It serves the HTML, CSS, and JavaScript from `frontend/`.

Alternatively, run the frontend separately (in a second terminal):

```powershell
cd ecommerce-ai\frontend
python -m http.server 5500
```

Open `http://127.0.0.1:5500`. The frontend expects the API at `http://127.0.0.1:8000`.

## API

- `GET /api/products`
- `GET /api/products/{product_id}`
- `GET /api/categories`
- `POST /api/ai/chat` with `{"message":"..."}`
- `GET /api/health`

Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

## Safety and limitations

The backend sends only up to eight relevant catalogue entries to Gemini, validates every recommended product ID, and rejects unknown IDs. System instructions prohibit unsupported claims, but backend validation remains the primary guard. Requests are limited in-memory per client IP and are not distributed or persistent. Restarting the backend resets limits. Gemini and network failures return safe HTTP errors. The demo has no database, checkout, payment or delivery processing.

## Test

Check health:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
```

Check catalogue and API:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/products
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/ai/chat -ContentType application/json -Body '{"message":"Suggest headphones"}'
```

Then manually verify search, category filtering, cart quantity updates, cart totals, chatbot loading/error states and mobile layout.
