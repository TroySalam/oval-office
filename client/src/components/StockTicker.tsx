import React from "react";
import { useGame } from "@/game/context";

export default function StockTicker() {
  const { state } = useGame();
  return (
    <div className="bg-panel border border-panel rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-panel bg-panel-darker">
        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Markets</div>
      </div>
      <div className="p-2 space-y-1.5">
        {state.stocks.map((s) => {
          const up = s.change >= 0;
          return (
            <div key={s.name} className="flex items-center justify-between text-xs font-mono" data-testid={`stock-${s.name}`}>
              <span className="font-bold">{s.name}</span>
              <span className="text-foreground">{Math.round(s.value).toLocaleString()}</span>
              <span className={up ? "text-pos" : "text-neg"}>
                {up ? "▲" : "▼"} {(s.change*100).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
      {/* Mini sparkline */}
      {state.stockHistory.length > 2 && (
        <div className="px-2 pb-2">
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-8">
            <polyline
              fill="none"
              stroke="hsl(158 64% 45%)"
              strokeWidth="1"
              points={state.stockHistory.slice(-40).map((h, i, arr) => {
                const x = (i / Math.max(1, arr.length - 1)) * 100;
                const vals = arr.map((a) => a.sp500);
                const min = Math.min(...vals);
                const max = Math.max(...vals);
                const range = Math.max(1, max - min);
                const y = 30 - ((h.sp500 - min) / range) * 28 - 1;
                return `${x},${y}`;
              }).join(" ")}
            />
          </svg>
        </div>
      )}
    </div>
  );
}
