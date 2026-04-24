import React, { useState } from "react";
import { useGame } from "@/game/context";
import { PARTNERS, PARTNER_RESOURCES } from "@/game/trade";
import { RESOURCE_META, ALL_RESOURCES, type ResourceId } from "@/game/industry";
import type { Partner } from "@/game/types";
import { X, Info, Plus, Trash2 } from "lucide-react";

export default function TradeDealsPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [showNew, setShowNew] = useState(false);
  const [partner, setPartner] = useState<Partner>("china");
  const [direction, setDirection] = useState<"sell" | "buy">("sell");
  const [resource, setResource] = useState<ResourceId>("steel");
  const [qty, setQty] = useState(20);
  const [duration, setDuration] = useState(6);

  const partnerStock = state.partnerStockpile[partner] || {};
  const rel = state.trade.relations[partner] || 50;
  const priceMult = direction === "sell" ? 0.9 + rel / 500 : 1.1 - rel / 500;
  const marketPrice = state.resourcePrices[resource] || RESOURCE_META[resource].basePrice;
  const pricePerUnit = marketPrice * priceMult;

  return (
    <div className="p-4 h-full overflow-y-auto" data-testid="trade-deals-panel">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Global Trade Deals</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>Active deals transfer goods each month. Relations affect price.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <section className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] font-mono uppercase text-muted-foreground tracking-widest">Active Deals ({state.tradeDeals.length})</div>
          <button
            onClick={() => setShowNew((v) => !v)}
            className="text-[10px] font-mono px-2 py-1 rounded border border-gold/60 text-gold hover-elevate"
            data-testid="btn-new-deal"
          >
            <Plus size={10} className="inline"/> New Deal
          </button>
        </div>
        <div className="space-y-1">
          {state.tradeDeals.length === 0 && (
            <div className="text-[11px] text-muted-foreground italic">No deals. Create one above.</div>
          )}
          {state.tradeDeals.map((d) => {
            const p = PARTNERS.find((x) => x.id === d.partner);
            return (
              <div key={d.id} className="flex items-center justify-between p-2 rounded border border-panel bg-panel-darker text-[11px] font-mono">
                <div>
                  {p?.flag} {p?.name} · {d.direction.toUpperCase()} {d.quantityPerMonth} {RESOURCE_META[d.resource as ResourceId]?.name || d.resource}/mo
                  <span className="text-muted-foreground"> @ ${d.pricePerUnit.toFixed(0)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gold">{d.monthsRemaining}mo</span>
                  <button
                    onClick={() => dispatch({ type: "CANCEL_TRADE_DEAL", id: d.id })}
                    className="text-neg hover-elevate rounded p-1"
                  >
                    <Trash2 size={10}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {showNew && (
        <section className="mt-4 p-3 rounded border border-gold/30 bg-gold/5 space-y-2">
          <div className="text-[10px] font-mono uppercase text-gold tracking-widest">Configure Deal</div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <label className="block">
              <div className="text-muted-foreground mb-0.5">Partner</div>
              <select value={partner} onChange={(e) => setPartner(e.target.value as Partner)}
                className="w-full bg-panel-darker border border-panel rounded px-1 py-1">
                {PARTNERS.map((p) => <option key={p.id} value={p.id}>{p.flag} {p.name}</option>)}
              </select>
            </label>
            <label className="block">
              <div className="text-muted-foreground mb-0.5">Direction</div>
              <select value={direction} onChange={(e) => setDirection(e.target.value as any)}
                className="w-full bg-panel-darker border border-panel rounded px-1 py-1">
                <option value="sell">Sell (US → partner)</option>
                <option value="buy">Buy (partner → US)</option>
              </select>
            </label>
            <label className="block">
              <div className="text-muted-foreground mb-0.5">Resource</div>
              <select value={resource} onChange={(e) => setResource(e.target.value as ResourceId)}
                className="w-full bg-panel-darker border border-panel rounded px-1 py-1">
                {ALL_RESOURCES.map((r) => <option key={r} value={r}>{RESOURCE_META[r].name}</option>)}
              </select>
            </label>
            <label className="block">
              <div className="text-muted-foreground mb-0.5">Qty / mo</div>
              <input type="number" min={1} value={qty} onChange={(e) => setQty(parseInt(e.target.value) || 1)}
                className="w-full bg-panel-darker border border-panel rounded px-1 py-1"/>
            </label>
            <label className="block col-span-2">
              <div className="text-muted-foreground mb-0.5">Duration (months): {duration}</div>
              <input type="range" min={1} max={36} value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full"/>
            </label>
          </div>
          <div className="text-[11px] font-mono text-muted-foreground">
            Relations: <span className="text-gold">{rel.toFixed(0)}</span>
            {" · "}Price/unit: <span className="text-gold">${pricePerUnit.toFixed(0)}</span>
            {direction === "buy" && (
              <span className="ml-2">Partner stock: {((partnerStock[resource] as number) || 0).toFixed(0)}</span>
            )}
          </div>
          <button
            onClick={() => {
              dispatch({
                type: "NEW_TRADE_DEAL",
                deal: { partner, direction, resource, quantityPerMonth: qty, durationMonths: duration, pricePerUnit },
              });
              setShowNew(false);
            }}
            className="w-full py-2 rounded border border-pos/60 bg-pos/20 text-pos hover-elevate text-[11px] font-mono"
            data-testid="btn-confirm-deal"
          >
            Create Deal
          </button>
        </section>
      )}

      <section className="mt-4">
        <div className="text-[10px] font-mono uppercase text-muted-foreground mb-2 tracking-widest">Partner Stockpiles</div>
        <div className="space-y-1">
          {PARTNERS.map((p) => (
            <details key={p.id} className="border border-panel rounded">
              <summary className="px-2 py-1.5 cursor-pointer text-[11px] font-mono flex items-center justify-between">
                <span>{p.flag} {p.name}</span>
                <span className="text-muted-foreground">
                  Rel {state.trade.relations[p.id]?.toFixed(0) || 50} · Tariff {((state.trade.tariffs[p.id] || 0) * 100).toFixed(0)}%
                </span>
              </summary>
              <div className="p-2 border-t border-panel text-[10px] font-mono grid grid-cols-2 gap-1">
                {Object.entries(state.partnerStockpile[p.id] || {}).map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between">
                    <span>{RESOURCE_META[k as ResourceId]?.name || k}</span>
                    <span className="text-gold">{(v as number).toFixed(0)}</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
