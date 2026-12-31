"""Пример: сборка контекста с цитатами и автопроверка цифр в ответе LLM."""
from __future__ import annotations

import re


def build_context(chunks: list[dict], k: int = 5) -> str:
    """chunks: dict(id, doc, section, text, date). Формирует нумерованные фрагменты."""
    lines = []
    for i, c in enumerate(chunks[:k], 1):
        lines.append(f"[{i}] {c['doc']}, {c['section']} (ред. {c['date']}):\n{c['text']}")
    return "\n\n".join(lines)


def find_unsupported_numbers(answer: str, cited_chunks: list[dict]) -> list[str]:
    """Возвращает числа из ответа, которых нет в процитированных фрагментах."""
    cited = " ".join(c["text"] for c in cited_chunks)
    nums = set(re.findall(r"\d+(?:[.,]\d+)?", answer))
    return sorted(n for n in nums if n not in cited)


if __name__ == "__main__":
    chunks = [
        {"id": 1, "doc": "Правила охраны труда", "section": "п. 8", "text": "Поверка проводится не реже одного раза в 6 лет.", "date": "2025-03-01"},
        {"id": 2, "doc": "Регламент закупок", "section": "п. 4.2", "text": "Заявка подаётся за 10 рабочих дней.", "date": "2026-01-15"},
    ]
    answer = "Поверка проводится раз в 4 года [1]."
    print(find_unsupported_numbers(answer, chunks))  # ['4']
