import React from "react";
import { useGame } from "@/game/context";
import { Info, X, Trophy } from "lucide-react";

export default function WinPanel({ onClose }: { onClose: () => void }) {
  const { state } = useGame();
  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Win Conditions</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/>
            <span>Achieve 3 conditions for victory. Game continues — stack more for higher score.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="space-y-2">
        {state.winConditions.map((w) => (
          <div key={w.id} className={`p-3 rounded border ${w.achieved ? "border-gold bg-gold/10" : "border-panel bg-panel"}`}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Trophy size={14} className={w.achieved ? "text-gold" : "text-muted-foreground"} />
                <span className="text-sm font-semibold">{w.label}</span>
              </div>
              {w.achieved && <span className="text-[10px] font-mono text-gold">ACHIEVED</span>}
            </div>
            <div className="h-1.5 rounded-sm overflow-hidden bg-panel border border-panel">
              <div className="h-full" style={{ width: `${w.progress*100}%`, background: w.achieved ? "hsl(42 96% 51%)" : "hsl(217 91% 60%)" }} />
            </div>
            <div className="text-[10px] font-mono mt-1 text-muted-foreground">{(w.progress*100).toFixed(0)}%</div>
          </div>
        ))}
      </div>
    </div>
  );
}
