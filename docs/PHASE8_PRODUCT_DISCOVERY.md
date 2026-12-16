# Phase 8: Multi-Source Skincare Product Discovery

> **India-First Cosmetic Discovery** — Discovers skincare products across multiple Indian retailers using a modular search-provider abstraction. Never fabricates prices, availability, or ingredient compatibility.

---

## 1. Search-Provider Architecture (`backend/app/services/product_search_service.py`)

- **Provider Abstraction:** `ProductSearchProvider` protocol decouples search APIs from matching logic.
- **Supported Providers (via environment variables):**
  - `SERPAPI_API_KEY` → `SerpApiShoppingProvider` (Google Shopping India, `gl=in`)
  - `BRAVE_SEARCH_API_KEY` → `BraveSearchProvider` (Brave Search India, `country=IN`)
- **Graceful Unavailable State:** When neither key is configured, `provider_available` is `false` and the API returns direct search links for **Nykaa**, **Purplle**, **Tira**, **Myntra**, and **Tata 1mg** without fabricating product cards. Individual provider-query failures also fall back to retailer search links and are reflected in the provider message.

---

## 2. Product Matching & Compatibility (`backend/app/services/product_matching_service.py`)

- **Categories:** Always includes `Gentle cleansers`, `Moisturizers`, and `Sunscreens (SPF 30+)`; conditionally adds `Niacinamide products`, `Hyaluronic acid products`, `Ceramide products`, and `Salicylic acid products` based on Phase 7 `suggested_ingredients` and `product_sensitivities`.
- **Trigger Filtering:** Excludes results whose title or snippet conflicts with user-reported `product_sensitivities`.
- **Honest Verification:** Marks `ingredient_compatibility_verified: false` when full ingredient lists are unavailable from search snippets. A Google Shopping price is displayed only as a search-listed price; it does not prove current stock or final checkout price. Search results remain `unverified_availability` unless a future retailer integration can independently verify stock. Product and image links from providers are restricted to absolute HTTP(S) URLs.

---

## 3. API Endpoint

### `POST /api/v1/recommendations/products`
Accepts `skin_type`, `is_sensitive`, `sensitivity_level`, `product_sensitivities`, `suggested_ingredients`, and optional `acne_grade`, returning `provider_available`, `provider_name`, `provider_message`, `categories`, and `disclaimer`.

---

## 4. Runtime behavior and limitations

- Search calls use Python `urllib` with bounded per-request timeouts. The FastAPI product endpoint is synchronous so FastAPI runs this blocking I/O in its worker threadpool rather than blocking the event loop.
- The search provider can return general listings rather than canonical product pages; check the destination, seller, ingredients, current stock, and final checkout price before purchase.
- Search-result prices are indicative listings, not checkout-verified prices. Current stock and India shipping are not independently confirmed by this integration.
- Trigger filtering only checks available title/snippet text. It cannot detect a reported ingredient hidden in an unavailable full ingredient list; compatibility is therefore always marked unverified.

## 5. Manual Setup

```powershell
# Optional: configure one search provider
$env:SERPAPI_API_KEY = "your-serpapi-key"
# or: $env:BRAVE_SEARCH_API_KEY = "your-brave-key"

uvicorn backend.app.main:app --reload
```
