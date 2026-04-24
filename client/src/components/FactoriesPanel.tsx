import React from "react";
import { useGame } from "@/game/context";
import { CITIES } from "@/data/cities";
import { FACTORY_RECIPES, RESOURCE_META } from "@/game/industry";
import { X, Info } from "lucide-react";

export default function FactoriesPanel({ onClose }: { onClose: () => void }) {
  const { state } = useGame();
  const byType: Record<string, number> = {};
  for (const f of state.factories) byType[f.type] = (byType[f.type] || 0) + 1;
  const building = state.factories.filter((f) => f.status === "building");
  const active = state.factories.filter((f) => f.status === "active");

  return (
    <div className="p-4 h-full overflow-y-auto" data-testid="factories-panel">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Industrial Base</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>{active.length} active · {building.length} under construction</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <section className="mt-4">
        <div className="text-[10px] font-mono uppercase text-muted-foreground mb-2 tracking-widest">By Type</div>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(FACTORY_RECIPES).map(([t, r]) => (
            <div key={t} className="p-2 rounded border border-panel bg-panel-darker text-[11px] font-mono">
              <div className="flex items-center justify-between">
                <span>{r.icon} {r.name}</span>
                <span className="text-gold">{byType[t] || 0}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {building.length > 0 && (
        <section className="mt-4">
          <div className="text-[10px] font-mono uppercase text-muted-foreground mb-2 tracking-widest">Building Queue</div>
          <div className="space-y-1">
            {building.map((f) => {
              const city = CITIES.find((c) => c.id === f.cityId);
              const r = FACTORY_RECIPES[f.type];
              return (
                <div key={f.id} className="flex items-center justify-between p-2 rounded border border-panel">
                  <div className="text-[11px] font-mono">
                    <span className="text-lg mr-1">{r.icon}</span>
                    {r.name} <span className="text-muted-foreground">· {city?.name || f.cityId}</span>
                  </div>
                  <div className="text-[11px] font-mono text-gold">{f.monthsRemaining} mo</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-4">
        <div className="text-[10px] font-mono uppercase text-muted-foreground mb-2 tracking-widest">Active Factories</div>
        <div className="max-h-[400px] overflow-y-auto space-y-1">
          {active.map((f) => {
            const city = CITIES.find((c) => c.id === f.cityId);
            const r = FACTORY_RECIPES[f.type];
            return (
              <div key={f.id} className="flex items-center justify-between p-2 rounded border border-panel bg-panel-darker">
                <div className="text-[11px] font-mono">
                  <span className="text-lg mr-1">{r.icon}</span>
                  {r.name} <span className="text-muted-foreground">· {city?.name || f.cityId}, {f.state}</span>
                </div>
                <div className="text-[11px] font-mono">
                  <span className={f.productivity > 0.9 ? "text-pos" : f.productivity > 0.5 ? "text-gold" : "text-neg"}>
                    {(f.productivity * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
