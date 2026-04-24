import React from "react";
import { useGame } from "@/game/context";
import type { MapMode } from "@/game/types";
import {
  Vote, TrendingUp, Briefcase, Smile, DollarSign, Factory, Network, AlertTriangle, ThumbsUp, Wind, Pickaxe, Warehouse
} from "lucide-react";

const MODES: { id: MapMode; label: string; icon: React.ReactNode; hint: string }[] = [
  { id: "political", label: "Political", icon: <Vote size={14} />, hint: "Governor party + EVs" },
  { id: "economic", label: "Economic", icon: <TrendingUp size={14} />, hint: "GDP per capita" },
  { id: "employment", label: "Employment", icon: <Briefcase size={14} />, hint: "Unemployment rate" },
  { id: "happiness", label: "Happiness", icon: <Smile size={14} />, hint: "Avg pop happiness" },
  { id: "cost_of_living", label: "Cost", icon: <DollarSign size={14} />, hint: "Price index" },
  { id: "industry", label: "Industries", icon: <Factory size={14} />, hint: "Dominant sector" },
  { id: "factories", label: "Factories", icon: <Warehouse size={14} />, hint: "Factories per state" },
  { id: "resources", label: "Resources", icon: <Pickaxe size={14} />, hint: "Natural resource richness" },
  { id: "approval", label: "Approval", icon: <ThumbsUp size={14} />, hint: "Presidential approval" },
  { id: "crime", label: "Crime", icon: <AlertTriangle size={14} />, hint: "Crime heatmap" },
  { id: "emissions", label: "Emissions", icon: <Wind size={14} />, hint: "CO₂ per state" },
  { id: "trade_flow", label: "Trade Flow", icon: <Network size={14} />, hint: "Trade network" },
];

export default function MapModeSelector() {
  const { state, dispatch } = useGame();
  return (
    <div className="flex flex-col gap-1" data-testid="map-mode-selector">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Map Modes</div>
      {MODES.map((m) => {
        const active = state.ui.mapMode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => dispatch({ type: "SET_MAP_MODE", mode: m.id })}
            title={m.hint}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[11px] font-mono border hover-elevate ${
              active ? "bg-primary/20 text-primary border-primary/50" : "border-panel text-muted-foreground"
            }`}
            data-testid={`mode-${m.id}`}
          >
            {m.icon}
            <span className="uppercase tracking-wide">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
