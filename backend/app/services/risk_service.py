from app.models.user import RiskTolerance


def recommend_allocation(age: int, income_level: str, risk_tolerance: str) -> tuple[list[dict], str]:
    normalized_income = income_level.lower()
    normalized_risk = risk_tolerance.lower()

    base_allocations = {
        "stocks": 45.0,
        "crypto": 10.0,
        "mutual_fund": 25.0,
        "gold": 10.0,
        "cash": 10.0,
    }

    if age < 35:
        base_allocations["stocks"] += 10
        base_allocations["cash"] -= 5
        base_allocations["gold"] -= 5
    elif age > 55:
        base_allocations["stocks"] -= 10
        base_allocations["mutual_fund"] += 5
        base_allocations["gold"] += 5

    if normalized_income in {"high", "very high"}:
        base_allocations["stocks"] += 5
        base_allocations["cash"] -= 5

    if normalized_risk == RiskTolerance.conservative.value:
        base_allocations["stocks"] -= 10
        base_allocations["crypto"] -= 7
        base_allocations["gold"] += 7
        base_allocations["cash"] += 10
    elif normalized_risk == RiskTolerance.aggressive.value:
        base_allocations["stocks"] += 10
        base_allocations["crypto"] += 8
        base_allocations["gold"] -= 8
        base_allocations["cash"] -= 10

    total = sum(base_allocations.values())
    recommendations = [
        {"category": key, "percentage": round((value / total) * 100, 2)}
        for key, value in base_allocations.items()
    ]

    explanation = (
        f"Recommended allocation is tilted for a {normalized_risk} investor, age {age}, "
        f"with {normalized_income} income. Younger and higher-income users are given slightly "
        "more growth exposure, while conservative profiles keep more gold and cash buffers."
    )
    return recommendations, explanation
