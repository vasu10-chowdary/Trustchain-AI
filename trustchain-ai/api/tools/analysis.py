"""
Real analysis tool — processes actual research data from the Research Agent.
Extracts key themes, counts, patterns from real web search results.
Called by the Analysis Agent after ArmorIQ authorization.
"""

from typing import Any
import re
from collections import Counter


def analyze_data(research_data: dict[str, Any]) -> dict[str, Any]:
    """
    Analyzes real research data from the Research Agent.
    Extracts: key themes, frequency analysis, summary statistics, and insights.
    """
    results = research_data.get("results", [])
    abstract = research_data.get("abstract", "")
    query = research_data.get("query", "")

    # ── Combine all text for analysis ─────────────────────────────────────────
    all_text = abstract + " "
    for r in results:
        all_text += r.get("snippet", "") + " "
    all_text = all_text.lower()

    # ── Theme extraction via keyword frequency ─────────────────────────────────
    stop_words = {
        "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
        "of", "with", "by", "from", "is", "are", "was", "were", "be", "been",
        "being", "have", "has", "had", "do", "does", "did", "will", "would",
        "could", "should", "may", "might", "shall", "can", "it", "its", "this",
        "that", "these", "those", "which", "who", "whom", "whose", "where",
        "when", "why", "how", "all", "each", "every", "both", "few", "more",
        "most", "other", "some", "such", "no", "not", "only", "same", "so",
        "than", "too", "very", "just", "also", "as", "their", "they", "them",
        "he", "she", "we", "you", "i", "my", "your", "our", "his", "her",
    }
    words = re.findall(r"\b[a-z]{4,}\b", all_text)
    word_freq = Counter(w for w in words if w not in stop_words)
    top_themes = [{"theme": word, "frequency": count} for word, count in word_freq.most_common(10)]

    # ── Key sentences (those containing top themes) ───────────────────────────
    sentences = re.split(r"[.!?]+", all_text)
    top_theme_words = {t["theme"] for t in top_themes[:5]}
    key_sentences = []
    for s in sentences:
        s = s.strip()
        if len(s) > 40 and any(tw in s for tw in top_theme_words):
            key_sentences.append(s.capitalize() + ".")
        if len(key_sentences) >= 5:
            break

    # ── Source quality metrics ─────────────────────────────────────────────────
    sources_analyzed = research_data.get("sources_scraped", 0)
    result_count = research_data.get("result_count", 0)

    # ── Build structured insights ──────────────────────────────────────────────
    insights = []
    if abstract:
        insights.append({
            "type": "Summary",
            "content": abstract[:300],
            "confidence": 0.95,
        })
    for i, sentence in enumerate(key_sentences[:4]):
        insights.append({
            "type": "Key Finding",
            "content": sentence,
            "confidence": round(0.85 - i * 0.05, 2),
        })

    # ── Related topics coverage ────────────────────────────────────────────────
    related = research_data.get("related_topics", [])

    return {
        "query": query,
        "sources_analyzed": sources_analyzed,
        "result_count": result_count,
        "top_themes": top_themes,
        "key_insights": insights,
        "key_sentences": key_sentences[:5],
        "related_topics": related,
        "word_count_analyzed": len(words),
        "confidence_score": round(min(0.99, 0.7 + (result_count * 0.03)), 2),
        "tool": "data:analyze",
        "status": "success",
    }
