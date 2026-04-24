import React from "react";
import { useGame } from "@/game/context";
import { Landmark, DollarSign, Gavel, Globe, FlaskConical, Users, Trophy, LogOut, Warehouse, Factory, Handshake } from "lucide-react";

const ITEMS: { id: any; label: string; icon: React.ReactNode }[] = [
  { id: "stockpile", label: "Stockpile", icon: <Warehouse size={14}/> },
  { id: "factories", label: "Factories", icon: <Factory size={14}/> },
  { id: "deals", label: "Deals", icon: <Handshake size={14}/> },
  { id: "fed", label: "Fed",    icon: <Landmark size={14}/> },
  { id: "budget", label: "Budget", icon: <DollarSign size={14}/> },
  { id: "laws", label: "Laws",  icon: <Gavel size={14}/> },
  { id: "trade", label: "Trade",  icon: <Globe size={14}/> },
  { id: "tech", label: "Tech",   icon: <FlaskConical size={14}/> },
  { id: "lobby", label: "Lobby", icon: <Users size={14}/> },
  { id: "win", label: "Win",   icon: <Trophy size={14}/> },
];

export default function SidePanelLauncher() {
  const { state, dispatch } = useGame();
  const active = state.ui.activePanel;
  return (
    <div className="flex flex-col gap-1" data-testid="panel-launcher">
      <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-1">Panels</div>
      {ITEMS.map((it) => (
        <button
          key={it.id}
          onClick={() => dispatch({ type: "SET_PANEL", panel: active === it.id ? null : it.id })}
          className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[11px] font-mono border hover-elevate ${
            active === it.id ? "bg-gold/20 text-gold border-gold/50" : "border-panel text-muted-foreground"
          }`}
          data-testid={`panel-${it.id}`}
        >
          {it.icon}
          <span className="uppercase tracking-wide">{it.label}</span>
        </button>
      ))}
      <div className="mt-3 pt-3 border-t border-panel">
        <button
          onClick={() => { if (confirm("Retire from office? Your final score will be posted.")) dispatch({ type: "RETIRE" }); }}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded text-[11px] font-mono border border-destructive/50 text-destructive hover-elevate w-full"
          data-testid="btn-retire"
        >
          <LogOut size={12}/> <span className="uppercase">Retire</span>
        </button>
      </div>
    </div>
  );
}
