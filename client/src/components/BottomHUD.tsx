import React from "react";
import { useGame } from "@/game/context";
import { fmtT, fmtPct, fmtPctVal } from "@/game/format";

function Stat({ label, value, sub, tone }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "pos" | "neg" | "neutral" | "gold" }) {
  const color = tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : tone === "gold" ? "text-gold" : "text-foreground";
  return (
    <div className="flex flex-col px-4 border-r border-panel min-w-[130px]" data-testid={`hud-${label}`}>
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`text-xl font-mono font-bold leading-tight ${color}`}>{value}</div>
      {sub && <div className="text-[10px] font-mono text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function BottomHUD() {
  const { state } = useGame();
  const debtRatio = state.debt.totalDebt / state.gdp;
  const gdpTone = state.gdpGrowth > 0.025 ? "pos" : state.gdpGrowth < 0 ? "neg" : "neutral";
  const infTone = state.inflation < 0.03 ? "pos" : state.inflation > 0.05 ? "neg" : "gold";
  const unempTone = state.unemployment < 0.045 ? "pos" : state.unemployment > 0.07 ? "neg" : "gold";
  const debtTone = debtRatio > 1.5 ? "neg" : debtRatio > 1.0 ? "gold" : "pos";
  const appTone = state.approval > 55 ? "pos" : state.approval < 40 ? "neg" : "gold";
  const marketTone = state.stocks[1]?.change > 0 ? "pos" : "neg";

  return (
    <div className="h-16 bg-panel-darker border-t border-panel flex items-center overflow-x-auto">
      <Stat
        label="GDP"
        value={fmtT(state.gdp, 2)}
        sub={<span className={gdpTone === "pos" ? "text-pos" : gdpTone === "neg" ? "text-neg" : ""}>
          {state.gdpGrowth >= 0 ? "▲" : "▼"} {(state.gdpGrowth*100).toFixed(2)}% YoY
        </span>}
        tone={gdpTone}
      />
      <Stat
        label="Inflation"
        value={fmtPct(state.inflation, 2)}
        sub={<span>Target 2%</span>}
        tone={infTone}
      />
      <Stat
        label="Unemployment"
        value={fmtPct(state.unemployment, 2)}
        sub={`${(state.population/1_000_000).toFixed(0)}M workers`}
        tone={unempTone}
      />
      <Stat
        label="Fed Rate"
        value={fmtPct(state.fed.interestRate, 2)}
        sub={`Target ${(state.fed.targetRate*100).toFixed(2)}%`}
        tone="gold"
      />
      <Stat
        label="Debt"
        value={fmtT(state.debt.totalDebt, 1)}
        sub={`${(debtRatio*100).toFixed(0)}% of GDP · ${state.debt.creditRating}`}
        tone={debtTone}
      />
      <Stat
        label="Approval"
        value={fmtPctVal(state.approval, 0)}
        sub={<span className="text-[10px]">P{state.approvalByClass.poor.toFixed(0)} · M{state.approvalByClass.middle.toFixed(0)} · U{state.approvalByClass.upper.toFixed(0)}</span>}
        tone={appTone}
      />
      <Stat
        label="Pol. Capital"
        value={`${state.politicalCapital.toFixed(0)}`}
        sub="Max 100"
        tone="gold"
      />
      <Stat
        label="S&P 500"
        value={Math.round(state.stocks[1]?.value ?? 0).toLocaleString()}
        sub={<span className={marketTone === "pos" ? "text-pos" : "text-neg"}>
          {state.stocks[1]?.change >= 0 ? "+" : ""}{((state.stocks[1]?.change ?? 0)*100).toFixed(2)}%
        </span>}
        tone={marketTone}
      />
      <Stat
        label="Poverty"
        value={fmtPct(state.povertyRate, 1)}
        sub={`Gini ${state.gini.toFixed(2)}`}
      />
    </div>
  );
}
