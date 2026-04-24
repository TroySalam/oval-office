import React from "react";
import { useGame } from "@/game/context";
import { Info, X, Users } from "lucide-react";

export default function LobbyPanel({ onClose }: { onClose: () => void }) {
  const { state } = useGame();
  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Lobbies & Interests</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/>
            <span>Policy choices shift favor. Hostile groups fund opposition ads.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="space-y-2">
        {state.lobby.map((l) => (
          <div key={l.id} className="p-3 rounded border border-panel">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-gold"/>
                <span className="text-sm font-semibold">{l.name}</span>
              </div>
              <span className={l.favor > 20 ? "text-pos" : l.favor < -20 ? "text-neg" : "text-muted-foreground"}>
                {l.favor > 0 ? "+" : ""}{l.favor}
              </span>
            </div>
            <div className="h-1.5 rounded-sm overflow-hidden bg-panel border border-panel">
              <div
                className="h-full"
                style={{
                  width: `${Math.abs(l.favor)}%`,
                  background: l.favor > 0 ? "hsl(158 64% 45%)" : "hsl(0 74% 50%)",
                  marginLeft: l.favor < 0 ? "0" : "50%",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-panel">
        <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Cabinet</div>
        {state.cabinet.map((c) => (
          <div key={c.role} className="flex items-center justify-between py-1 text-[11px] font-mono">
            <span className="uppercase">{c.role.replace(/_/g, " ")}</span>
            <span className="text-gold">{c.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
