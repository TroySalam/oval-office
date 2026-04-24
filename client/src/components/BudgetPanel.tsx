import React from "react";
import { useGame } from "@/game/context";
import { fmtT } from "@/game/format";
import { Info, X } from "lucide-react";

const CATS: { key: keyof import("@/game/types").Budget; label: string; color: string; hint: string }[] = [
  { key: "defense", label: "Defense", color: "hsl(0 74% 50%)", hint: "Military, NATO, defense R&D" },
  { key: "healthcare", label: "Healthcare", color: "hsl(180 74% 50%)", hint: "Medicare, Medicaid, public health" },
  { key: "socialSecurity", label: "Social Security", color: "hsl(42 96% 51%)", hint: "Retirement, disability" },
  { key: "education", label: "Education", color: "hsl(270 74% 60%)", hint: "Schools, student aid" },
  { key: "infrastructure", label: "Infrastructure", color: "hsl(210 74% 55%)", hint: "Roads, rail, grid" },
  { key: "rAndD", label: "R&D", color: "hsl(140 74% 50%)", hint: "Science, tech, NIH, DARPA — drives tech tree" },
  { key: "other", label: "Other", color: "hsl(220 10% 50%)", hint: "Agencies, international aid, reserves" },
];

export default function BudgetPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const b = state.budget;
  const total = b.defense + b.healthcare + b.education + b.infrastructure + b.socialSecurity + b.rAndD + b.other;
  const interestShare = (state.debt.interestExpense / b.totalSpending);

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Federal Budget</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/> <span>Allocate spending percentages. R&D drives tech. Infrastructure boosts GDP. Social programs cut poverty.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="flex items-center justify-between text-sm font-mono">
        <span className="text-muted-foreground text-xs">Annual Total</span>
        <span className="text-gold font-bold">{fmtT(b.totalSpending, 1)}</span>
      </div>
      <input
        type="range" min={3} max={12} step={0.1}
        value={b.totalSpending}
        onChange={(e) => dispatch({ type: "SET_TOTAL_SPEND", value: parseFloat(e.target.value) })}
        className="w-full accent-gold"
        data-testid="input-total-spending"
      />
      <div className="text-[10px] font-mono text-muted-foreground">
        Debt interest (mandatory): <span className="text-neg">{fmtT(state.debt.interestExpense, 2)} ({(interestShare*100).toFixed(0)}% of budget)</span>
      </div>

      <div className="pt-3 border-t border-panel space-y-2">
        <div className="text-xs font-mono uppercase text-muted-foreground">Allocation ({(total*100).toFixed(0)}%)</div>
        {CATS.map((c) => {
          const v = b[c.key] as number;
          return (
            <div key={c.key}>
              <div className="flex items-center justify-between text-xs font-mono mb-0.5">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-sm" style={{ background: c.color }} />
                  <span>{c.label}</span>
                </span>
                <span className="text-foreground">{(v*100).toFixed(1)}% · {fmtT(b.totalSpending * v, 2)}</span>
              </div>
              <input
                type="range" min={0} max={0.4} step={0.005}
                value={v}
                onChange={(e) => dispatch({ type: "SET_BUDGET", key: c.key as any, value: parseFloat(e.target.value) })}
                className="w-full h-1 accent-primary"
                data-testid={`input-budget-${c.key}`}
              />
              <div className="text-[10px] text-muted-foreground">{c.hint}</div>
            </div>
          );
        })}
        <div className="mt-3 p-2 rounded border border-panel bg-panel">
          <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1">Allocation Bar</div>
          <div className="h-3 rounded-sm overflow-hidden flex">
            {CATS.map((c) => {
              const v = b[c.key] as number;
              return <div key={c.key} style={{ background: c.color, width: `${(v/total)*100}%` }} title={c.label} />;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
