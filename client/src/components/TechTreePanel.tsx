import React from "react";
import { useGame } from "@/game/context";
import { Info, X, FlaskConical } from "lucide-react";

export default function TechTreePanel({ onClose }: { onClose: () => void }) {
  const { state } = useGame();
  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">R&D Tech Tree</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/>
            <span>Increase R&D budget share in Budget panel to progress faster.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {state.tech.map((t) => {
          const pct = Math.min(1, t.progress / t.cost);
          const locked = t.prereq && !t.prereq.every((p) => state.tech.find((x) => x.id===p)?.unlocked);
          return (
            <div key={t.id} className={`p-3 rounded border ${t.unlocked ? "border-pos/50 bg-pos/10" : locked ? "border-panel bg-panel/60 opacity-60" : "border-panel bg-panel"}`}>
              <div className="flex items-center gap-2 mb-1">
                <FlaskConical size={14} className={t.unlocked ? "text-pos" : "text-muted-foreground"} />
                <span className="text-sm font-semibold">{t.name}</span>
              </div>
              <div className="text-[10px] font-mono text-muted-foreground mb-2">{t.bonus}</div>
              {t.unlocked ? (
                <div className="text-[11px] font-mono text-pos">UNLOCKED</div>
              ) : (
                <>
                  <div className="h-1.5 rounded-sm overflow-hidden bg-panel border border-panel">
                    <div className="h-full" style={{ width: `${pct*100}%`, background: "hsl(158 64% 45%)" }} />
                  </div>
                  <div className="text-[10px] font-mono mt-1">{t.progress.toFixed(1)} / {t.cost}</div>
                  {t.prereq && (
                    <div className="text-[10px] text-gold">Req: {t.prereq.join(", ")}</div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
