# Phase 8: Multi-Source Skincare Product Discovery

> **India-First Cosmetic Discovery** — Discovers skincare products across multiple Indian retailers using a modular search-provider abstraction. Never fabricates prices, availability, or ingredient compatibility.

---

## 1. Search-Provider Architecture (`backend/app/services/product_search_service.py`)

- **Provider Abstraction:** `ProductSearchProvider` protocol decouples search APIs from matching logic.
- **Supported Providers (via environment variables):**
  - `SERPAPI_API_KEY` → `SerpApiShoppingProvider` (Google Shopping India, `gl=in`)
  - `BRAVE_SEARCH_API_KEY` → `BraveSearchProvider` (Brave Search India, `country=IN`)
- **Graceful Unavailable State:** When neither key is configured, `provider_available` is `false` and the API returns direct search links for **Nykaa**, **Purplle**, **Tira**, **Myntra**, and **Tata 1mg** without fabricating product cards.

---

## 2. Product Matching & Compatibility (`backend/app/services/product_matching_service.py`)

- **Categories:** Always includes `Gentle cleansers`, `Moisturizers`, and `Sunscreens (SPF 30+)`; conditionally adds `Niacinamide products`, `Hyaluronic acid products`, `Ceramide products`, and `Salicylic acid products` based on Phase 7 `suggested_ingredients` and `product_sensitivities`.
- **Trigger Filtering:** Excludes results whose title or snippet conflicts with user-reported `product_sensitivities`.
- **Honest Verification:** Marks `ingredient_compatibility_verified: false` when full ingredient lists are unavailable from search snippets, and distinguishes `verified_available` vs. `unverified_availability` vs. `india_shipping_not_confirmed`.

---

## 3. API Endpoint

### `POST /api/v1/recommendations/products`
Accepts `skin_type`, `is_sensitive`, `sensitivity_level`, `product_sensitivities`, `suggested_ingredients`, and optional `acne_grade`, returning `provider_available`, `provider_name`, `provider_message`, `categories`, and `disclaimer`.

---

## 4. Manual Setup

```powershell
# Optional: configure one search provider
$env:SERPAPI_API_KEY = "your-serpapi-key"
# or: $env:BRAVE_SEARCH_API_KEY = "your-brave-key"

uvicorn backend.app.main:app --reload
```
