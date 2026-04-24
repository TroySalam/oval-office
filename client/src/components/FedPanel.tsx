import React from "react";
import { useGame } from "@/game/context";
import { fmtT, fmtPct, ratingColor } from "@/game/format";
import { Info, X, Zap } from "lucide-react";

export default function FedPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const debtRatio = state.debt.totalDebt / state.gdp;
  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <Header title="Federal Reserve" onClose={onClose} hint="Set interest rates, deploy QE, monitor bond markets. Lower rates boost growth but risk inflation. Higher rates crush inflation and raise unemployment." />

      <section>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase text-muted-foreground">Federal Funds Rate (Target)</span>
          <span className="text-3xl font-mono font-bold text-gold">{(state.fed.targetRate*100).toFixed(2)}%</span>
        </div>
        <input
          type="range" min={0} max={10} step={0.25}
          value={state.fed.targetRate * 100}
          onChange={(e) => dispatch({ type: "SET_FED_RATE", rate: parseFloat(e.target.value)/100 })}
          className="w-full accent-primary"
          data-testid="input-fed-rate"
        />
        <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
          <span>0%</span><span>2.5%</span><span>5%</span><span>7.5%</span><span>10%</span>
        </div>
        <div className="mt-1 text-[11px] font-mono text-muted-foreground">
          Current effective: <span className="text-foreground">{(state.fed.interestRate*100).toFixed(2)}%</span>
        </div>
      </section>

      <section className="pt-3 border-t border-panel">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase text-muted-foreground">Emergency Tools</span>
        </div>
        <button
          onClick={() => dispatch({ type: "QE_INJECT" })}
          className="w-full bg-destructive/20 text-destructive-foreground border border-destructive hover-elevate rounded-md py-2 px-3 font-mono text-sm flex items-center justify-center gap-2"
          data-testid="btn-qe"
        >
          <Zap size={14} /> DEPLOY QE: +$300B Liquidity (raises inflation 0.4%)
        </button>
      </section>

      <section className="pt-3 border-t border-panel space-y-2">
        <Row label="Money Supply (M2)" value={fmtT(state.fed.moneySupply, 1)} />
        <Row label="National Debt" value={fmtT(state.debt.totalDebt, 2)} tone={debtRatio > 1.5 ? "neg" : "neutral"} />
        <Row label="Debt / GDP" value={`${(debtRatio*100).toFixed(0)}%`} tone={debtRatio > 1.3 ? "neg" : "neutral"} />
        <Row label="Credit Rating" value={state.debt.creditRating} tone={ratingColor(state.debt.creditRating)} />
        <Row label="10Y Bond Yield" value={`${(state.debt.bondYield10y*100).toFixed(2)}%`} />
        <Row label="Yearly Interest Expense" value={fmtT(state.debt.interestExpense, 2)} />
        <Row label="Yearly Deficit (projected)" value={fmtT(state.debt.yearlyDeficit, 2)} tone={state.debt.yearlyDeficit > 0 ? "neg" : "pos"} />
      </section>
    </div>
  );
}

function Header({ title, onClose, hint }: { title: string; onClose: () => void; hint: string }) {
  return (
    <div className="flex items-start justify-between pb-3 border-b border-panel">
      <div>
        <div className="text-lg font-bold tracking-tight">{title}</div>
        <div className="text-[11px] font-mono text-muted-foreground mt-1 leading-snug max-w-[320px] flex gap-1">
          <Info size={12} className="mt-0.5 shrink-0 text-muted-foreground" /> <span>{hint}</span>
        </div>
      </div>
      <button onClick={onClose} className="p-1 hover-elevate rounded" data-testid="btn-close-panel"><X size={16} /></button>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="flex items-center justify-between text-sm font-mono">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className={tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : tone || ""}>{value}</span>
    </div>
  );
}
