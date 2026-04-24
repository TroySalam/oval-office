import React, { useState } from "react";
import { useGame } from "@/game/context";
import { X, Info, ArrowUp, ArrowDown } from "lucide-react";
import { ALL_RESOURCES, RESOURCE_META, NATURAL_IDS, type ResourceId } from "@/game/industry";

export default function StockpilePanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [filter, setFilter] = useState<"all" | "natural" | "manufactured">("all");

  const list = ALL_RESOURCES.filter((id) => {
    if (filter === "natural") return RESOURCE_META[id].natural;
    if (filter === "manufactured") return !RESOURCE_META[id].natural;
    return true;
  });

  return (
    <div className="p-4 h-full overflow-y-auto" data-testid="stockpile-panel">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">National Stockpile</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>Buy/Sell at market ±15%. Prices float with supply.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="flex items-center justify-between mt-3 mb-2 gap-2">
        <div className="flex gap-1 text-[10px] font-mono">
          {(["all", "natural", "manufactured"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2 py-1 rounded border ${filter === f ? "border-primary/60 text-primary bg-primary/10" : "border-panel text-muted-foreground hover-elevate"}`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="text-xs font-mono">
          <span className="text-muted-foreground">Cash </span>
          <span className="text-gold font-bold">${state.cash.toFixed(0)}M</span>
        </div>
      </div>

      <table className="w-full text-[11px] font-mono">
        <thead>
          <tr className="text-muted-foreground border-b border-panel">
            <th className="text-left py-2">Resource</th>
            <th className="text-right">Stock</th>
            <th className="text-right">Δ/mo</th>
            <th className="text-right">Price</th>
            <th className="text-right w-32">Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((id) => <ResourceRow key={id} id={id} />)}
        </tbody>
      </table>
    </div>
  );
}

function ResourceRow({ id }: { id: ResourceId }) {
  const { state, dispatch } = useGame();
  const [qty, setQty] = useState<number>(10);
  const stock = state.stockpile[id] || 0;
  const delta = state.stockpileDelta?.[id] || 0;
  const price = state.resourcePrices[id] || RESOURCE_META[id].basePrice;
  const meta = RESOURCE_META[id];
  return (
    <tr className="border-b border-panel/40 hover:bg-panel/50">
      <td className="py-1.5 pr-2">
        <div className="flex items-center gap-2">
          <span className="text-gold w-6 text-center">{meta.icon}</span>
          <div>
            <div className="text-foreground">{meta.name}</div>
            <div className="text-[9px] text-muted-foreground">{meta.natural ? "natural" : "manufactured"}</div>
          </div>
        </div>
      </td>
      <td className="text-right">{stock.toFixed(1)}</td>
      <td className={`text-right ${delta > 0 ? "text-pos" : delta < 0 ? "text-neg" : "text-muted-foreground"}`}>
        {delta > 0 ? "+" : ""}{delta.toFixed(1)}
      </td>
      <td className="text-right">${price.toFixed(0)}</td>
      <td>
        <div className="flex items-center gap-1 justify-end">
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-12 bg-panel-darker border border-panel rounded px-1 py-0.5 text-[10px] font-mono text-right"
          />
          <button
            onClick={() => dispatch({ type: "SELL_RESOURCE", resource: id, qty })}
            className="px-1.5 py-0.5 rounded border border-pos/50 text-pos hover-elevate text-[10px]"
            data-testid={`sell-${id}`}
            title={`Sell at $${(price * 0.85).toFixed(0)}`}
          >
            <ArrowUp size={10} />
          </button>
          <button
            onClick={() => dispatch({ type: "BUY_RESOURCE", resource: id, qty })}
            className="px-1.5 py-0.5 rounded border border-neg/50 text-neg hover-elevate text-[10px]"
            data-testid={`buy-${id}`}
            title={`Buy at $${(price * 1.15).toFixed(0)}`}
          >
            <ArrowDown size={10} />
          </button>
        </div>
      </td>
    </tr>
  );
}
