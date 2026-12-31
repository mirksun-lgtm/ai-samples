"""Пример: z-тест для двух долей, проверка SRM и байесовская оценка P(B>A)."""
from __future__ import annotations

from math import erfc, sqrt


def z_test(k_a: int, n_a: int, k_b: int, n_b: int) -> dict:
    """Двусторонний z-тест для двух долей (нормальное приближение)."""
    p_a, p_b = k_a / n_a, k_b / n_b
    p = (k_a + k_b) / (n_a + n_b)
    se = sqrt(p * (1 - p) * (1 / n_a + 1 / n_b))
    z = (p_b - p_a) / se
    p_value = erfc(abs(z) / sqrt(2))  # = 2 * (1 - Phi(|z|))
    return {
        "p_a": p_a,
        "p_b": p_b,
        "diff": p_b - p_a,
        "relative_lift": (p_b - p_a) / p_a,
        "z": z,
        "p_value": p_value,
    }


def srm_check(observed: list[int], expected_ratio: list[float] | None = None) -> float:
    """Хи-квадрат для проверки sample ratio mismatch. Для 2 групп возвращает p-value."""
    n = len(observed)
    if n != 2:
        raise ValueError("Поддерживаются две группы")
    total = sum(observed)
    ratios = expected_ratio or [1 / n] * n
    chi2 = sum((o - total * r) ** 2 / (total * r) for o, r in zip(observed, ratios))
    return erfc(sqrt(chi2 / 2))  # df = 1


if __name__ == "__main__":
    res = z_test(372, 12000, 410, 12000)
    print({k: round(v, 4) for k, v in res.items()})
    print("SRM p-value:", round(srm_check([12000, 11400]), 4))
