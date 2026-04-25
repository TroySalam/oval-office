import React, { useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { geoAlbersUsa, geoPath } from "d3-geo";
import topoData from "@/data/states-10m.json";
import { FIPS_TO_USPS } from "@/data/fips";
import { CITIES } from "@/data/cities";
import { stateResourceScore } from "@/data/state-resources";
import { useGame } from "@/game/context";
import type { MapMode, StateData } from "@/game/types";

// Convert topo once (module level)
const statesFC: FeatureCollection<Geometry, { name?: string }> = feature(
  topoData as any,
  (topoData as any).objects.states
) as any;

type RGB = [number, number, number];
function lerpColor(a: RGB, b: RGB, t: number): string {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function colorForState(s: StateData | undefined, mode: MapMode, factoryCount = 0, resourceScore = 0): string {
  if (!s) return "rgb(30,41,59)";
  switch (mode) {
    case "political":
      if (s.governor === "R") return "rgb(153, 27, 27)";
      if (s.governor === "D") return "rgb(30, 64, 175)";
      return "rgb(100,100,110)";
    case "economic": {
      const t = Math.min(1, Math.max(0, (s.gdpPerCapita - 40000) / 80000));
      return lerpColor([153, 27, 27], [16, 185, 129], t);
    }
    case "employment": {
      const t = Math.min(1, s.unemployment / 0.12);
      return lerpColor([16, 185, 129], [220, 38, 38], t);
    }
    case "happiness": {
      const t = Math.min(1, s.happiness / 100);
      return lerpColor([120, 30, 30], [16, 185, 129], t);
    }
    case "cost_of_living": {
      const t = Math.min(1, (s.costOfLiving - 40) / 180);
      return lerpColor([16, 185, 129], [234, 88, 12], t);
    }
    case "industry":
      return "rgb(30, 41, 59)";
    case "crime": {
      const t = Math.min(1, s.crime / 100);
      return lerpColor([30, 41, 59], [220, 38, 38], t);
    }
    case "approval": {
      const t = Math.min(1, s.approval / 100);
      return lerpColor([120, 30, 30], [37, 99, 235], t);
    }
    case "trade_flow":
      return "rgb(30, 41, 59)";
    case "emissions": {
      const t = Math.min(1, s.emissions / 200);
      return lerpColor([16, 185, 129], [234, 88, 12], t);
    }
    case "factories": {
      const t = Math.min(1, factoryCount / 6);
      return lerpColor([20, 30, 50], [245, 158, 11], t);
    }
    case "resources": {
      const t = Math.min(1, resourceScore / 8);
      return lerpColor([20, 30, 50], [16, 185, 129], t);
    }
    default:
      return "rgb(30, 41, 59)";
  }
}

function cityRadius(pop: number): number {
  return Math.max(3, Math.min(10, 2 + Math.log10(Math.max(10000, pop)) * 0.9));
}

function cityFill(factoriesOnCity: number, slots: number): string {
  if (slots <= 0) return "#f59e0b";
  if (factoriesOnCity === 0) return "#94a3b8";
  if (factoriesOnCity >= slots) return "#22c55e";
  return "#f59e0b";
}

const DEFAULT_WIDTH = 975;
const DEFAULT_HEIGHT = 610;

export default function USMap() {
  const { state, dispatch } = useGame();
  const { mapMode, selectedStateId, selectedCityId } = state.ui;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number; text: string } | null>(null);
  const [showCities, setShowCities] = useState(true);

  // Projection + path setup (fixed viewBox ratio)
  const { projection, pathGen } = useMemo(() => {
    const p = geoAlbersUsa().scale(1300).translate([DEFAULT_WIDTH / 2, DEFAULT_HEIGHT / 2]);
    const g = geoPath(p);
    return { projection: p, pathGen: g };
  }, []);

  // Build quick lookup maps
  const stateByUsps = useMemo(() => {
    const m = new Map<string, StateData>();
    for (const s of state.states) m.set(s.id, s);
    return m;
  }, [state.states]);

  const factoriesByState = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of state.factories) m.set(f.state, (m.get(f.state) || 0) + 1);
    return m;
  }, [state.factories]);

  const factoriesByCity = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of state.factories) m.set(f.cityId, (m.get(f.cityId) || 0) + 1);
    return m;
  }, [state.factories]);

  const eventStates = useMemo(
    () => new Set(state.activeEvents.map((e) => e.stateId).filter(Boolean) as string[]),
    [state.activeEvents]
  );

  // Compute state paths
  const statePaths = useMemo(() => {
    return (statesFC.features as Feature<Geometry, any>[]).map((feat) => {
      const fips = String(feat.id).padStart(2, "0");
      const usps = FIPS_TO_USPS[fips];
      const d = pathGen(feat) || "";
      return { feat, fips, usps, d };
    });
  }, [pathGen]);

  // Projected city coords (once per cities list; CITIES is static)
  const projCities = useMemo(() => {
    return CITIES.map((c) => {
      const p = projection([c.lng, c.lat]);
      return { ...c, x: p ? p[0] : null, y: p ? p[1] : null };
    }).filter((c) => c.x !== null && c.y !== null) as Array<typeof CITIES[number] & { x: number; y: number }>;
  }, [projection]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full grid-bg overflow-hidden rounded-lg border border-panel bg-panel-darker"
      data-testid="us-map"
    >
      <div className="absolute inset-0 scanline pointer-events-none" />

      {/* Title */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-3">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
          Map Mode
        </div>
        <div className="text-sm font-bold text-gold uppercase tracking-wide">
          {mapMode.replace(/_/g, " ")}
        </div>
      </div>

      {/* Cities toggle */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
        <label className="flex items-center gap-1 cursor-pointer">
          <input
            type="checkbox"
            checked={showCities}
            onChange={(e) => setShowCities(e.target.checked)}
            className="accent-primary"
            data-testid="toggle-cities"
          />
          <span>Cities</span>
        </label>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 text-[10px] font-mono text-muted-foreground bg-panel/60 px-2 py-1 rounded border border-panel max-w-[60%]">
        {legendFor(mapMode)}
      </div>

      <svg
        viewBox={`0 0 ${DEFAULT_WIDTH} ${DEFAULT_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
      >
        <rect x="0" y="0" width={DEFAULT_WIDTH} height={DEFAULT_HEIGHT} fill="transparent" />

        {/* States */}
        <g className="states">
          {statePaths.map(({ feat, fips, usps, d }) => {
            if (!d) return null;
            const s = usps ? stateByUsps.get(usps) : undefined;
            const fCount = usps ? factoriesByState.get(usps) || 0 : 0;
            const rScore = usps ? stateResourceScore(usps) : 0;
            const fill = colorForState(s, mapMode, fCount, rScore);
            const selected = selectedStateId && usps === selectedStateId;
            const hasEvent = usps ? eventStates.has(usps) : false;
            return (
              <path
                key={fips}
                d={d}
                fill={fill}
                stroke={selected ? "hsl(42 96% 51%)" : hasEvent ? "hsl(0 74% 50%)" : "hsl(215 28% 30%)"}
                strokeWidth={selected ? 2 : hasEvent ? 1.5 : 0.6}
                className="cursor-pointer transition-[fill,stroke] duration-150 hover:opacity-90"
                data-state-fips={fips}
                data-state-usps={usps || ""}
                data-testid={`state-${usps || fips}`}
                onClick={() => {
                  if (usps) dispatch({ type: "SELECT_STATE", stateId: usps });
                }}
                onMouseMove={(e) => {
                  if (!s) return;
                  const rect = containerRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  setHover({
                    x: e.clientX - rect.left + 12,
                    y: e.clientY - rect.top + 12,
                    text: `${s.name} — U ${(s.unemployment * 100).toFixed(1)}% · APP ${s.approval.toFixed(0)} · F${fCount}`,
                  });
                }}
                onMouseLeave={() => setHover(null)}
              />
            );
          })}
        </g>

        {/* Cities */}
        {showCities && (
          <g className="cities">
            {projCities.map((c) => {
              const r = cityRadius(c.population);
              const built = factoriesByCity.get(c.id) || 0;
              const fill = cityFill(built, c.buildSlots);
              const selected = selectedCityId === c.id;
              const onSelect = (e: React.SyntheticEvent) => {
                e.stopPropagation();
                dispatch({ type: "SELECT_CITY", cityId: c.id });
              };
              return (
                <g key={c.id} className="cursor-pointer" onClick={onSelect} onTouchEnd={onSelect}>
                  {/* Invisible larger hit-target for touch (min ~12px radius for fingers) */}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={Math.max(r + 6, 12)}
                    fill="transparent"
                    style={{ pointerEvents: "all" }}
                    data-testid={`city-hit-${c.id}`}
                  />
                  {/* Visible dot */}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={selected ? r + 1.5 : r}
                    fill={fill}
                    fillOpacity={0.9}
                    stroke={selected ? "#f59e0b" : "#0a0e1a"}
                    strokeWidth={selected ? 2 : 1}
                    className="transition-[r,stroke] duration-150 hover:stroke-white pointer-events-none"
                    data-testid={`city-${c.id}`}
                    onMouseMove={(e) => {
                      const rect = containerRef.current?.getBoundingClientRect();
                      if (!rect) return;
                      setHover({
                        x: e.clientX - rect.left + 12,
                        y: e.clientY - rect.top + 12,
                        text: `${c.name}, ${c.state} — Pop ${(c.population / 1000).toFixed(0)}K · Slots ${built}/${c.buildSlots}`,
                      });
                    }}
                    onMouseLeave={() => setHover(null)}
                  />
                </g>
              );
            })}
          </g>
        )}
      </svg>

      {hover && (
        <div
          className="absolute pointer-events-none z-20 text-[10px] font-mono bg-black/85 border border-gold/40 text-gold px-2 py-1 rounded shadow-xl"
          style={{ left: hover.x, top: hover.y }}
        >
          {hover.text}
        </div>
      )}
    </div>
  );
}

function legendFor(mode: MapMode): string {
  switch (mode) {
    case "political": return "Red = Republican gov  •  Blue = Democrat gov";
    case "economic": return "Red = low GDP/cap  →  Green = high GDP/cap";
    case "employment": return "Green = low unemp  →  Red = high unemp";
    case "happiness": return "Red = low  →  Green = high";
    case "cost_of_living": return "Green = affordable  →  Orange = expensive";
    case "industry": return "Dominant industry per state";
    case "crime": return "Dark = low crime  →  Red = high crime";
    case "approval": return "Red = disapprove  →  Blue = approve";
    case "emissions": return "Green = clean  →  Orange = high CO₂";
    case "trade_flow": return "Trade flows across major ports";
    case "factories": return "Dark = few factories  →  Gold = industrial heavyweight";
    case "resources": return "Dark = few deposits  →  Green = resource-rich state";
    default: return "";
  }
}
