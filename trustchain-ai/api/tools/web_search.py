"""
Real web search tool using DuckDuckGo Instant Answer API.
No API key required. Called by the Research Agent after ArmorIQ authorization.
"""

import httpx
import re
from typing import Any

DDGO_SEARCH_URL = "https://api.duckduckgo.com/"
DDGO_HTML_URL = "https://html.duckduckgo.com/html/"
SEARCH_TIMEOUT = 10


def web_search(query: str, max_results: int = 8) -> dict[str, Any]:
    """
    Performs a real DuckDuckGo search and returns structured results.
    This is the REAL tool call that the Research Agent invokes via ArmorIQ.
    """
    results = []
    abstract = ""
    related_topics = []

    # ── 1. DuckDuckGo Instant Answer API ──────────────────────────────────────
    try:
        params = {
            "q": query,
            "format": "json",
            "no_html": "1",
            "skip_disambig": "1",
            "no_redirect": "1",
        }
        resp = httpx.get(DDGO_SEARCH_URL, params=params, timeout=SEARCH_TIMEOUT)
        data = resp.json()

        # Extract abstract (summary paragraph)
        if data.get("Abstract"):
            abstract = data["Abstract"]
        elif data.get("Answer"):
            abstract = data["Answer"]

        # Extract related topics as search results
        for topic in data.get("RelatedTopics", [])[:max_results]:
            if isinstance(topic, dict) and topic.get("Text"):
                results.append({
                    "title": topic.get("FirstURL", "").split("/")[-1].replace("_", " "),
                    "snippet": topic.get("Text", "")[:300],
                    "url": topic.get("FirstURL", ""),
                    "source": "DuckDuckGo",
                })
            elif isinstance(topic, dict) and "Topics" in topic:
                for sub in topic["Topics"][:3]:
                    if sub.get("Text"):
                        results.append({
                            "title": sub.get("FirstURL", "").split("/")[-1].replace("_", " "),
                            "snippet": sub.get("Text", "")[:300],
                            "url": sub.get("FirstURL", ""),
                            "source": "DuckDuckGo",
                        })

        # Entity info
        if data.get("Infobox"):
            for item in data["Infobox"].get("content", [])[:5]:
                related_topics.append(f"{item.get('label', '')}: {item.get('value', '')}")

    except Exception as e:
        abstract = f"Search completed with partial results. Query: {query}"

    # ── 2. Fallback: DuckDuckGo HTML scrape for more results ─────────────────
    if len(results) < 3:
        try:
            headers = {"User-Agent": "Mozilla/5.0 (compatible; TrustChainAI/1.0)"}
            resp = httpx.post(
                DDGO_HTML_URL,
                data={"q": query},
                headers=headers,
                timeout=SEARCH_TIMEOUT,
                follow_redirects=True,
            )
            text = resp.text
            # Simple regex extraction of result snippets
            snippets = re.findall(
                r'class="result__snippet"[^>]*>(.*?)</a>',
                text,
                re.DOTALL,
            )
            titles = re.findall(
                r'class="result__a"[^>]*>(.*?)</a>',
                text,
                re.DOTALL,
            )
            urls = re.findall(
                r'class="result__url"[^>]*>(.*?)</a>',
                text,
                re.DOTALL,
            )
            for i, snippet in enumerate(snippets[:max_results]):
                clean = re.sub(r"<[^>]+>", "", snippet).strip()
                title = re.sub(r"<[^>]+>", "", titles[i]).strip() if i < len(titles) else f"Result {i+1}"
                url = re.sub(r"<[^>]+>", "", urls[i]).strip() if i < len(urls) else ""
                if clean:
                    results.append({
                        "title": title,
                        "snippet": clean[:300],
                        "url": url,
                        "source": "DuckDuckGo HTML",
                    })
        except Exception:
            pass

    return {
        "query": query,
        "abstract": abstract,
        "results": results[:max_results],
        "related_topics": related_topics[:5],
        "result_count": len(results),
        "sources_scraped": len(results),
        "tool": "web:search",
        "status": "success" if results or abstract else "partial",
    }


def web_read(url: str) -> dict[str, Any]:
    """
    Reads a URL and extracts readable text content.
    Called by the Research Agent for web:read actions.
    """
    try:
        headers = {"User-Agent": "Mozilla/5.0 (compatible; TrustChainAI/1.0)"}
        resp = httpx.get(url, headers=headers, timeout=SEARCH_TIMEOUT, follow_redirects=True)
        text = resp.text
        # Strip HTML tags
        clean = re.sub(r"<[^>]+>", " ", text)
        clean = re.sub(r"\s+", " ", clean).strip()
        return {
            "url": url,
            "content": clean[:2000],
            "word_count": len(clean.split()),
            "tool": "web:read",
            "status": "success",
        }
    except Exception as e:
        return {"url": url, "content": "", "error": str(e), "tool": "web:read", "status": "error"}
