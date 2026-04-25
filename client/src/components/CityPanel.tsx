import React, { useState } from "react";
import { useGame } from "@/game/context";
import { CITIES } from "@/data/cities";
import { STATE_RESOURCES } from "@/data/state-resources";
import { FACTORY_LIST, FACTORY_RECIPES, RESOURCE_META, type FactoryType } from "@/game/industry";
import { X, Hammer, AlertTriangle } from "lucide-react";

export default function CityPanel() {
  const { state, dispatch } = useGame();
  const cityId = state.ui.selectedCityId;
  const city = CITIES.find((c) => c.id === cityId);
  const [picking, setPicking] = useState(false);
  if (!city) return null;

  const factories = state.factories.filter((f) => f.cityId === city.id);
  const built = factories.length;
  const remaining = Math.max(0, city.buildSlots - built);
  const stateRes = STATE_RESOURCES[city.state] || {};

  return (
    <div
      className="fixed right-0 top-0 bottom-0 w-full sm:w-[420px] max-w-full bg-panel border-l border-panel shadow-2xl z-50 overflow-y-auto"
      data-testid="city-panel"
    >
      <div className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xl font-bold tracking-tight">
              {city.name}
              {city.isCapital && <span className="ml-2 text-[10px] text-gold">★ capital</span>}
            </div>
            <div className="text-xs font-mono text-muted-foreground">
              {city.state} · Pop {(city.population / 1000).toFixed(0)}K
            </div>
          </div>
          <button
            onClick={() => dispatch({ type: "SELECT_CITY", cityId: null })}
            className="p-1 hover-elevate rounded"
            data-testid="btn-close-city"
          >
            <X size={16} />
          </button>
        </div>

        {/* Slots */}
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: city.buildSlots }).map((_, i) => {
            const filled = i < built;
            return (
              <div
                key={i}
                className={`h-10 rounded border text-[10px] font-mono flex items-center justify-center ${
                  filled ? "border-gold/60 bg-gold/15 text-gold" : "border-dashed border-panel text-muted-foreground"
                }`}
                data-testid={`slot-${i}`}
              >
                {filled ? "●" : "○"}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-muted-foreground">Build Slots</span>
          <span><span className="text-gold">{built}</span> / {city.buildSlots}</span>
        </div>

        {/* State resources */}
        <section>
          <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1 tracking-widest">State Deposits</div>
          {Object.keys(stateRes).length === 0 ? (
            <div className="text-[11px] text-muted-foreground italic">No major natural resource deposits in {city.state}.</div>
          ) : (
            <div className="flex flex-wrap gap-1">
              {Object.entries(stateRes).map(([k, lvl]) => (
                <span key={k} className="text-[10px] font-mono px-2 py-0.5 rounded border border-pos/30 bg-pos/10 text-pos">
                  {RESOURCE_META[k as keyof typeof RESOURCE_META]?.name ?? k}
                  <span className="ml-1 opacity-70">×{lvl}</span>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Existing factories */}
        <section>
          <div className="text-[10px] font-mono uppercase text-muted-foreground mb-1 tracking-widest">Factories</div>
          {factories.length === 0 ? (
            <div className="text-[11px] text-muted-foreground italic">No factories yet.</div>
          ) : (
            <div className="space-y-1">
              {factories.map((f) => {
                const r = FACTORY_RECIPES[f.type];
                return (
                  <div key={f.id} className="flex items-center justify-between p-2 rounded border border-panel bg-panel-darker">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{r.icon}</span>
                      <div>
                        <div className="text-[11px] font-semibold">{r.name}</div>
                        <div className="text-[9px] text-muted-foreground font-mono">
                          {f.status === "building" ? `Building · ${f.monthsRemaining} mo` : `Active · ${(f.productivity * 100).toFixed(0)}% capacity`}
                        </div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground">
                      {Object.entries(r.output).map(([k, v]) => (
                        <div key={k}>+{(v! * f.productivity).toFixed(1)} {RESOURCE_META[k as keyof typeof RESOURCE_META].name}</div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Build controls */}
        <section>
          <button
            disabled={remaining <= 0}
            onClick={() => setPicking(!picking)}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded border ${
              remaining <= 0 ? "border-panel text-muted-foreground cursor-not-allowed"
                             : "border-gold/60 text-gold hover-elevate bg-gold/10"
            }`}
            data-testid="btn-open-build"
          >
            <Hammer size={14} />
            {remaining <= 0 ? "All slots full" : `Build Factory (${remaining} slot${remaining === 1 ? "" : "s"} left)`}
          </button>

          {picking && remaining > 0 && (
            <div className="mt-2 space-y-1">
              {FACTORY_LIST.map((r) => {
                const canAfford = state.cash >= r.cost;
                const needsFromState = Object.entries(r.input).some(([k]) => {
                  const meta = RESOURCE_META[k as keyof typeof RESOURCE_META];
                  if (!meta?.natural) return false;
                  return !stateRes[k as keyof typeof stateRes];
                });
                return (
                  <button
                    key={r.type}
                    disabled={!canAfford}
                    onClick={() => {
                      dispatch({ type: "BUILD_FACTORY", cityId: city.id, state: city.state, factoryType: r.type as FactoryType });
                      setPicking(false);
                    }}
                    className={`w-full text-left p-2 rounded border ${
                      canAfford ? "border-panel hover-elevate" : "border-panel opacity-50 cursor-not-allowed"
                    }`}
                    data-testid={`build-${r.type}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{r.icon}</span>
                        <span className="text-[11px] font-semibold">{r.name}</span>
                      </div>
                      <div className="text-[10px] font-mono">
                        <span className="text-gold">${r.cost}M</span>
                        <span className="text-muted-foreground"> · {r.buildTime}mo</span>
                      </div>
                    </div>
                    <div className="mt-1 text-[9px] font-mono text-muted-foreground flex flex-wrap gap-2">
                      <span>In: {Object.entries(r.input).map(([k, v]) => `${v} ${RESOURCE_META[k as keyof typeof RESOURCE_META].name.split(" ")[0]}`).join(", ") || "—"}</span>
                      <span>Out: {Object.entries(r.output).map(([k, v]) => `${v} ${RESOURCE_META[k as keyof typeof RESOURCE_META].name.split(" ")[0]}`).join(", ")}</span>
                    </div>
                    {needsFromState && (
                      <div className="mt-1 text-[9px] font-mono text-gold flex items-center gap-1">
                        <AlertTriangle size={10} /> This state lacks some natural inputs — will rely on national stockpile.
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
