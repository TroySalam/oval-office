import React from "react";
import { useGame } from "@/game/context";
import { PARTNERS, TRADE_NODES } from "@/game/trade";
import { Info, X } from "lucide-react";
import { fmtT } from "@/game/format";

export default function TradePanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Trade & Tariffs</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/>
            <span>Set tariffs per partner. Higher tariffs → more domestic production + higher consumer prices + retaliation.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="flex items-center justify-between text-sm font-mono">
        <span className="text-muted-foreground">Trade Balance</span>
        <span className={state.trade.tradeBalance < 0 ? "text-neg" : "text-pos"}>{fmtT(state.trade.tradeBalance, 2)}/yr</span>
      </div>

      <section>
        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Partners</div>
        <div className="space-y-2">
          {PARTNERS.map((p) => {
            const tar = state.trade.tariffs[p.id];
            const rel = state.trade.relations[p.id];
            return (
              <div key={p.id} className="p-2 rounded border border-panel">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold">{p.flag} {p.name}</span>
                  <span className="text-[11px] font-mono">
                    Tariff <span className="text-gold">{(tar*100).toFixed(0)}%</span> · Rel <span className={rel < 40 ? "text-neg" : rel > 70 ? "text-pos" : "text-gold"}>{rel.toFixed(0)}</span>
                  </span>
                </div>
                <input
                  type="range" min={0} max={60} step={1}
                  value={tar*100}
                  onChange={(e) => dispatch({ type: "SET_TARIFF", partner: p.id, value: parseFloat(e.target.value)/100 })}
                  className="w-full h-1 accent-primary"
                  data-testid={`tariff-${p.id}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section className="pt-3 border-t border-panel">
        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Trade Nodes</div>
        <div className="grid grid-cols-2 gap-2">
          {TRADE_NODES.map((n) => (
            <div key={n.id} className="p-2 rounded border border-panel text-[11px] font-mono">
              <div className="font-semibold text-sm">{n.name}</div>
              <div className="text-muted-foreground">State: {n.state}</div>
              <div className="text-muted-foreground">Throughput: {(n.throughput*100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-3 border-t border-panel">
        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Goods Markets</div>
        <div className="max-h-[220px] overflow-y-auto space-y-1">
          {Object.values(state.trade.goods).slice(0, 20).map((g) => (
            <div key={g.id} className="flex items-center justify-between text-[11px] font-mono">
              <span>{g.name}</span>
              <span className="text-muted-foreground">${g.currentPrice.toFixed(0)} <span className="text-gold">({g.category})</span></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
