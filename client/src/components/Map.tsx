import React from "react";
import { useGame } from "@/game/context";
import { GRID_COLS, GRID_ROWS } from "@/game/states";
import type { StateData, MapMode } from "@/game/types";

function lerpColor(a: [number,number,number], b: [number,number,number], t: number): string {
  const c = a.map((v, i) => Math.round(v + (b[i]-v)*t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function colorForState(s: StateData, mode: MapMode): { bg: string; border?: string; glow?: string } {
  switch (mode) {
    case "political": {
      if (s.governor === "R") return { bg: "rgb(153, 27, 27)", border: "rgb(220,50,50)" };
      if (s.governor === "D") return { bg: "rgb(30, 64, 175)", border: "rgb(60,100,220)" };
      return { bg: "rgb(100,100,110)" };
    }
    case "economic": {
      const t = Math.min(1, Math.max(0, (s.gdpPerCapita - 40000) / 80000));
      return { bg: lerpColor([153,27,27], [16,185,129], t) };
    }
    case "employment": {
      const t = Math.min(1, s.unemployment / 0.12);
      return { bg: lerpColor([16,185,129], [220,38,38], t) };
    }
    case "happiness": {
      const t = Math.min(1, s.happiness / 100);
      return { bg: lerpColor([120,30,30], [16,185,129], t) };
    }
    case "cost_of_living": {
      const t = Math.min(1, (s.costOfLiving - 40) / 180);
      return { bg: lerpColor([16,185,129], [234,88,12], t) };
    }
    case "industry":
      return { bg: "rgb(30, 41, 59)", border: "rgb(50,65,85)" };
    case "crime": {
      const t = Math.min(1, s.crime / 100);
      return { bg: lerpColor([30,41,59], [220,38,38], t) };
    }
    case "approval": {
      const t = Math.min(1, s.approval / 100);
      return { bg: lerpColor([120,30,30], [37,99,235], t) };
    }
    case "trade_flow":
      return { bg: "rgb(30, 41, 59)" };
    case "emissions": {
      const t = Math.min(1, s.emissions / 200);
      return { bg: lerpColor([16,185,129], [234,88,12], t) };
    }
    default: return { bg: "rgb(30, 41, 59)" };
  }
}

const INDUSTRY_ICON: Record<string, string> = {
  manufacturing: "⚙",
  tech: "💻",
  farming: "🌾",
  mining: "⛏",
  oil: "🛢",
  services: "🏥",
  finance: "$",
  retail: "🛒",
};

function StateTile({ s, mode, onClick, isSelected, hasEvent }:
  { s: StateData; mode: MapMode; onClick: () => void; isSelected: boolean; hasEvent: boolean }) {
  const { bg, border } = colorForState(s, mode);
  const style: React.CSSProperties = {
    gridRow: s.gridRow + 1,
    gridColumn: s.gridCol + 1,
    background: bg,
    borderColor: border || "hsl(215 28% 20%)",
    boxShadow: isSelected ? "0 0 0 2px hsl(42 96% 51%), 0 0 16px hsl(42 96% 51% / 0.6)" : undefined,
  };
  return (
    <button
      onClick={onClick}
      className={`relative rounded-md border font-mono text-xs font-bold text-white/95 hover:brightness-125 transition-all flex flex-col items-center justify-center py-1 ${hasEvent ? "pulse-alert" : ""}`}
      style={style}
      data-testid={`state-${s.id}`}
      title={`${s.name} — ${s.electoralVotes} EV — ${(s.unemployment*100).toFixed(1)}% unemp`}
    >
      {mode === "industry" && (
        <span className="text-xl leading-none" aria-hidden>{INDUSTRY_ICON[s.dominantIndustry] || "•"}</span>
      )}
      {mode === "political" && (
        <span className="text-[10px] opacity-90">{s.electoralVotes}</span>
      )}
      <span className="text-xs">{s.id}</span>
      {mode === "economic" && (
        <span className="text-[9px] opacity-75">{(s.gdpPerCapita/1000).toFixed(0)}K</span>
      )}
      {mode === "employment" && (
        <span className="text-[9px] opacity-75">{(s.unemployment*100).toFixed(1)}</span>
      )}
      {mode === "approval" && (
        <span className="text-[9px] opacity-75">{s.approval.toFixed(0)}</span>
      )}
      {mode === "happiness" && (
        <span className="text-[9px] opacity-75">{s.happiness.toFixed(0)}</span>
      )}
      {mode === "crime" && (
        <span className="text-[9px] opacity-75">{s.crime.toFixed(0)}</span>
      )}
      {mode === "cost_of_living" && (
        <span className="text-[9px] opacity-75">{s.costOfLiving.toFixed(0)}</span>
      )}
      {mode === "emissions" && (
        <span className="text-[9px] opacity-75">{s.emissions.toFixed(0)}</span>
      )}
    </button>
  );
}

export default function Map() {
  const { state, dispatch } = useGame();
  const { mapMode, selectedStateId } = state.ui;

  // Events flag for states with active event
  const eventStates = new Set(state.activeEvents.map((e) => e.stateId).filter(Boolean));

  return (
    <div className="relative h-full w-full grid-bg overflow-hidden rounded-lg border border-panel bg-panel-darker">
      <div className="absolute inset-0 scanline pointer-events-none" />

      {/* Title bar */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-3">
        <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Map Mode</div>
        <div className="text-sm font-bold text-gold uppercase tracking-wide">{mapMode.replace(/_/g, " ")}</div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 text-[10px] font-mono text-muted-foreground bg-panel/60 px-2 py-1 rounded border border-panel">
        {legendFor(mapMode)}
      </div>

      <div
        className="h-full w-full p-6 grid gap-1"
        style={{
          gridTemplateRows: `repeat(${GRID_ROWS+1}, minmax(0, 1fr))`,
          gridTemplateColumns: `repeat(${GRID_COLS+1}, minmax(0, 1fr))`,
        }}
      >
        {state.states.map((s) => (
          <StateTile
            key={s.id}
            s={s}
            mode={mapMode}
            isSelected={selectedStateId === s.id}
            hasEvent={!!s.id && eventStates.has(s.id)}
            onClick={() => dispatch({ type: "SELECT_STATE", stateId: s.id })}
          />
        ))}
      </div>
    </div>
  );
}

function legendFor(mode: MapMode): string {
  switch (mode) {
    case "political": return "Red = Republican gov  •  Blue = Democrat gov  •  number = Electoral Votes";
    case "economic": return "Red = low GDP/cap  →  Green = high GDP/cap";
    case "employment": return "Green = low unemp  →  Red = high unemp";
    case "happiness": return "Red = low  →  Green = high";
    case "cost_of_living": return "Green = affordable  →  Orange = expensive";
    case "industry": return "Icon = dominant industry per state";
    case "crime": return "Dark = low crime  →  Red = high crime";
    case "approval": return "Red = disapprove  →  Blue = approve of President";
    case "emissions": return "Green = clean  →  Orange = high CO₂";
    case "trade_flow": return "Trade flow visualization";
    default: return "";
  }
}
