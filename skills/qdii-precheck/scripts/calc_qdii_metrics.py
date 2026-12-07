#!/usr/bin/env python3
"""
Deterministic calculator for the qdii-precheck skill.
Computes:
  1. Closing premium rate (%) from closing price and latest published NAV
  2. Premium risk tier (objective label only, no action advice)
  3. Premium "time tax" (years required to break even on premium at net CAGR)
  4. 1-year 4-factor stress test matrix (index return calibrated to fund vol,
     FX change calibrated to currency vol, annual fee drag, ending premium),
     covering relatively optimistic to extreme downside scenarios.
"""

import argparse
import json
import math
from typing import Dict, List


def classify_premium(premium_pct: float) -> str:
    if premium_pct <= 0.0:
        return "折价/平价区间 (<= 0%)"
    if premium_pct <= 1.0:
        return "低溢价 / 贴近净值区间 (0% ~ 1%]"
    if premium_pct <= 3.0:
        return "轻度溢价 (1% ~ 3%]"
    if premium_pct <= 5.0:
        return "中度溢价 (3% ~ 5%]"
    if premium_pct <= 10.0:
        return "高溢价警示区 (5% ~ 10%]"
    return "极端高溢价红线区 (> 10%)"


def calc_time_tax_years(premium_rate: float, annual_return: float, total_fee: float) -> float:
    if premium_rate <= 0.0:
        return 0.0
    net_growth = annual_return - total_fee
    if net_growth <= 0.0:
        return float("inf")
    return math.log(1.0 + premium_rate) / math.log(1.0 + net_growth)


def calc_1y_scenario_return(
    r_p0: float,
    r_idx: float,
    r_fx: float,
    annual_fee: float,
    r_p1: float,
) -> float:
    return (
        (1.0 + r_idx) * (1.0 + r_fx) * (1.0 - annual_fee) * (1.0 + r_p1)
    ) / (1.0 + r_p0) - 1.0


def run_calculations(
    close_price: float,
    nav: float,
    mgmt_fee_pct: float,
    custody_fee_pct: float,
    index_vol_pct: float,
    fx_vol_pct: float = 4.0,
    fx_hedged: bool = False,
) -> Dict:
    if nav <= 0 or close_price <= 0:
        raise ValueError("close_price and nav must be positive numbers.")
    if index_vol_pct <= 0:
        raise ValueError("index_vol_pct must be a positive number (fund's 1Y annualized volatility %).")
    if fx_vol_pct < 0:
        raise ValueError("fx_vol_pct must be non-negative.")

    r_p0 = (close_price - nav) / nav
    premium_pct = r_p0 * 100.0
    total_fee_pct = mgmt_fee_pct + custody_fee_pct
    total_fee = total_fee_pct / 100.0

    time_tax_8 = calc_time_tax_years(r_p0, 0.08, total_fee)
    time_tax_10 = calc_time_tax_years(r_p0, 0.10, total_fee)

    sigma_idx = index_vol_pct / 100.0
    sigma_fx = 0.0 if fx_hedged else (fx_vol_pct / 100.0)

    # Optimistic ending premium: retain mild premium up to 2% if currently positive; else 0%
    opt_end_premium = min(r_p0, 0.02) if r_p0 > 0.0 else 0.0

    scenarios_spec = [
        (
            "情景1：相对乐观（标的+1σ + 汇率微顺风 + 溢价温和收敛）",
            1.0 * sigma_idx,
            0.5 * sigma_fx,
            opt_end_premium,
        ),
        (
            "情景2：温和上涨但遇双压（标的+0.5σ + 汇率-1σ_fx + 溢价归零）",
            0.5 * sigma_idx,
            -1.0 * sigma_fx,
            0.0,
        ),
        (
            "情景3：中性横盘（纯溢价归零 + 费率损耗基准）",
            0.0,
            0.0,
            0.0,
        ),
        (
            "情景4：中度三杀（标的-0.5σ + 汇率-1σ_fx + 溢价归零）",
            -0.5 * sigma_idx,
            -1.0 * sigma_fx,
            0.0,
        ),
        (
            "情景5：极端三杀（标的-1σ + 汇率-1.5σ_fx + 溢价归零）",
            -1.0 * sigma_idx,
            -1.5 * sigma_fx,
            0.0,
        ),
    ]

    scenarios: List[Dict] = []
    for name, r_idx, r_fx, r_p1 in scenarios_spec:
        total_ret = calc_1y_scenario_return(r_p0, r_idx, r_fx, total_fee, r_p1)
        scenarios.append(
            {
                "scenario": name,
                "index_return_pct": round(r_idx * 100.0, 2),
                "fx_change_pct": round(r_fx * 100.0, 2),
                "annual_fee_pct": round(-total_fee_pct, 2),
                "end_premium_pct": round(r_p1 * 100.0, 2),
                "total_return_1y_pct": round(total_ret * 100.0, 2),
            }
        )

    return {
        "inputs": {
            "close_price": close_price,
            "nav": nav,
            "mgmt_fee_pct": mgmt_fee_pct,
            "custody_fee_pct": custody_fee_pct,
            "total_fee_pct": round(total_fee_pct, 4),
            "index_vol_pct": index_vol_pct,
            "fx_vol_pct": 0.0 if fx_hedged else fx_vol_pct,
            "fx_hedged": fx_hedged,
        },
        "premium": {
            "formula": f"({close_price} - {nav}) / {nav} * 100%",
            "premium_pct": round(premium_pct, 2),
            "risk_tier": classify_premium(premium_pct),
        },
        "time_tax_years": {
            "at_8pct_gross_return": round(time_tax_8, 2),
            "at_10pct_gross_return": round(time_tax_10, 2),
            "net_cagr_8pct": round((0.08 - total_fee) * 100.0, 2),
            "net_cagr_10pct": round((0.10 - total_fee) * 100.0, 2),
        },
        "assumptions_basis": {
            "horizon": "未来 1 年（持有期 t = 1 年）",
            "index_basis": f"锚定该基金近 1 年实际年化波动率 σ = {index_vol_pct:.2f}%，取 +1σ / +0.5σ / 0 / -0.5σ / -1σ 五档",
            "fx_basis": (
                "基金已做汇率对冲，汇率变动固定为 0%"
                if fx_hedged
                else f"锚定对应计价货币兑人民币中长期年化波动率 σ_fx = {fx_vol_pct:.2f}%（USD/CNY 参考 CFETS 1Y-3Y 隐含波动率及近3~5年历史年化波动率 3.5%~4.0%），取 +0.5σ_fx / 0 / -1σ_fx / -1.5σ_fx"
            ),
            "fee_basis": f"显式扣除 1 年固定运作费率 f = {total_fee_pct:.2f}%（管理费 {mgmt_fee_pct:.2f}% + 托管费 {custody_fee_pct:.2f}%）",
            "formula": "R_1Y = ((1 + r_idx) * (1 + r_fx) * (1 - f) * (1 + r_p1)) / (1 + r_p0) - 1",
        },
        "stress_scenarios": scenarios,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Deterministic calculator for qdii-precheck.")
    parser.add_argument("--close", type=float, required=True, help="Last closing price in CNY")
    parser.add_argument("--nav", type=float, required=True, help="Latest published official NAV in CNY")
    parser.add_argument("--mgmt-fee", type=float, default=0.60, help="Annual management fee in percent (e.g. 0.60)")
    parser.add_argument("--custody-fee", type=float, default=0.20, help="Annual custody fee in percent (e.g. 0.20)")
    parser.add_argument(
        "--vol",
        type=float,
        required=True,
        help="Fund's 1-year annualized volatility (std dev) in percent (e.g. 15.05 or 23.67)",
    )
    parser.add_argument(
        "--fx-vol",
        type=float,
        default=4.0,
        help="Currency pair vs CNY 3-5Y annualized volatility in percent (default 4.0 for USD/CNY)",
    )
    parser.add_argument("--fx-hedged", action="store_true", help="Set if the fund is fully FX-hedged")
    args = parser.parse_args()

    result = run_calculations(
        close_price=args.close,
        nav=args.nav,
        mgmt_fee_pct=args.mgmt_fee,
        custody_fee_pct=args.custody_fee,
        index_vol_pct=args.vol,
        fx_vol_pct=args.fx_vol,
        fx_hedged=args.fx_hedged,
    )
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
