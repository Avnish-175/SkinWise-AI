"""Modular search-provider abstraction for India-first skincare product discovery.

Supports SerpAPI Google Shopping (gl=in) and Brave Search API (country=IN) via
environment variables. Never hardcodes credentials or fabricates results.
"""

from __future__ import annotations

import json
import os
import re
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Protocol

from backend.app.schemas.product import AvailabilityStatus, FallbackSearchLinkSchema


@dataclass(frozen=True)
class RawSearchResult:
    title: str
    retailer: str
    product_url: str
    source_url: str
    image_url: str | None = None
    price_inr: float | None = None
    price_verified: bool = False
    snippet: str = ""
    availability_status: AvailabilityStatus = AvailabilityStatus.UNVERIFIED_AVAILABILITY


class ProductSearchProvider(Protocol):
    name: str

    def search(self, query: str, max_results: int = 5) -> list[RawSearchResult]:
        ...


def _safe_http_url(value: object) -> str | None:
    """Accept only absolute HTTP(S) URLs from external search providers."""
    if not isinstance(value, str):
        return None
    parsed = urllib.parse.urlparse(value.strip())
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    return value.strip()


def _parse_inr_price(raw_price: object) -> float | None:
    if raw_price is None:
        return None
    if isinstance(raw_price, (int, float)):
        return float(raw_price)
    text = str(raw_price).replace(",", "")
    match = re.search(r"(\d+(?:\.\d+)?)", text)
    return float(match.group(1)) if match else None


class SerpApiShoppingProvider:
    """Google Shopping India search via SerpAPI (SERPAPI_API_KEY)."""

    name = "SerpAPI Google Shopping (India)"

    def __init__(self, api_key: str) -> None:
        self._api_key = api_key

    def search(self, query: str, max_results: int = 5) -> list[RawSearchResult]:
        params = urllib.parse.urlencode(
            {
                "engine": "google_shopping",
                "q": query,
                "gl": "in",
                "hl": "en",
                "num": max_results,
                "api_key": self._api_key,
            }
        )
        url = f"https://serpapi.com/search.json?{params}"
        req = urllib.request.Request(url, headers={"User-Agent": "SkinWiseAI/0.8"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        results: list[RawSearchResult] = []
        for item in data.get("shopping_results", [])[:max_results]:
            link = _safe_http_url(item.get("link") or item.get("product_link"))
            if not link:
                continue
            price = _parse_inr_price(item.get("extracted_price") or item.get("price"))
            results.append(
                RawSearchResult(
                    title=item.get("title", "Unnamed product"),
                    retailer=item.get("source", "Unknown retailer"),
                    product_url=link,
                    source_url=link,
                    image_url=_safe_http_url(item.get("thumbnail")),
                    price_inr=price,
                    price_verified=price is not None,
                    snippet=item.get("snippet", ""),
                    # A search listing or price does not prove current stock.
                    availability_status=AvailabilityStatus.UNVERIFIED_AVAILABILITY,
                )
            )
        return results


class BraveSearchProvider:
    """General India web search via Brave Search API (BRAVE_SEARCH_API_KEY)."""

    name = "Brave Search API (India)"

    def __init__(self, api_key: str) -> None:
        self._api_key = api_key

    def search(self, query: str, max_results: int = 5) -> list[RawSearchResult]:
        params = urllib.parse.urlencode(
            {"q": f"{query} India", "country": "IN", "count": max_results}
        )
        url = f"https://api.search.brave.com/res/v1/web/search?{params}"
        req = urllib.request.Request(
            url,
            headers={
                "Accept": "application/json",
                "X-Subscription-Token": self._api_key,
                "User-Agent": "SkinWiseAI/0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        results: list[RawSearchResult] = []
        for item in data.get("web", {}).get("results", [])[:max_results]:
            link = _safe_http_url(item.get("url"))
            if not link:
                continue
            domain = urllib.parse.urlparse(link).netloc.replace("www.", "")
            results.append(
                RawSearchResult(
                    title=item.get("title", "Unnamed product"),
                    retailer=domain or "Web result",
                    product_url=link,
                    source_url=link,
                    snippet=item.get("description", ""),
                    availability_status=AvailabilityStatus.UNVERIFIED_AVAILABILITY,
                )
            )
        return results


def get_configured_provider() -> ProductSearchProvider | None:
    """Return the first configured search provider from environment variables."""
    serpapi_key = os.environ.get("SERPAPI_API_KEY", "").strip()
    if serpapi_key:
        return SerpApiShoppingProvider(serpapi_key)

    brave_key = os.environ.get("BRAVE_SEARCH_API_KEY", "").strip()
    if brave_key:
        return BraveSearchProvider(brave_key)

    return None


def build_india_retailer_search_links(query: str) -> list[FallbackSearchLinkSchema]:
    """Build direct search URLs for legitimate Indian retailers when no API is configured."""
    encoded = urllib.parse.quote_plus(query)
    return [
        FallbackSearchLinkSchema(retailer="Nykaa", search_url=f"https://www.nykaa.com/search/result/?q={encoded}"),
        FallbackSearchLinkSchema(retailer="Purplle", search_url=f"https://www.purplle.com/search?q={encoded}"),
        FallbackSearchLinkSchema(retailer="Tira", search_url=f"https://www.tirabeauty.com/products/?q={encoded}"),
        FallbackSearchLinkSchema(retailer="Myntra", search_url=f"https://www.myntra.com/{encoded}"),
        FallbackSearchLinkSchema(retailer="Tata 1mg", search_url=f"https://www.1mg.com/search/all?name={encoded}"),
    ]
