from __future__ import annotations

from dataclasses import dataclass

import yfinance as yf


@dataclass
class MarketSnapshot:
    current_price: float
    short_ma: float
    long_ma: float
    trend: str
    recent_change_pct: float


def _fallback_snapshot() -> MarketSnapshot:
    return MarketSnapshot(
        current_price=0.0,
        short_ma=0.0,
        long_ma=0.0,
        trend="neutral",
        recent_change_pct=0.0,
    )


def get_market_snapshot(symbol: str) -> MarketSnapshot:
    try:
        ticker = yf.Ticker(symbol)
        history = ticker.history(period="6mo")
        if history.empty:
            info = ticker.fast_info or {}
            current_price = float(info.get("lastPrice", 0.0) or 0.0)
            return MarketSnapshot(
                current_price=current_price,
                short_ma=current_price,
                long_ma=current_price,
                trend="neutral",
                recent_change_pct=0.0,
            )

        close_series = history["Close"].dropna()
        current_price = float(close_series.iloc[-1])
        short_ma = float(close_series.tail(20).mean())
        long_ma = float(close_series.tail(50).mean()) if len(close_series) >= 50 else short_ma
        first_recent = float(close_series.iloc[-5]) if len(close_series) >= 5 else float(close_series.iloc[0])
        recent_change_pct = ((current_price - first_recent) / first_recent) if first_recent else 0.0

        if short_ma > long_ma * 1.01:
            trend = "bullish"
        elif short_ma < long_ma * 0.99:
            trend = "bearish"
        else:
            trend = "neutral"

        return MarketSnapshot(
            current_price=current_price,
            short_ma=short_ma,
            long_ma=long_ma,
            trend=trend,
            recent_change_pct=recent_change_pct,
        )
    except Exception:
        return _fallback_snapshot()
