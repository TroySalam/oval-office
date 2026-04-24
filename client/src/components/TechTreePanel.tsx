import React, { useState } from "react";
import { useGame } from "@/game/context";
import { Info, X, FlaskConical, Plus } from "lucide-react";

const BRANCHES = [
  { id: "economic", label: "Economic", color: "text-gold" },
  { id: "political", label: "Political", color: "text-primary" },
  { id: "industrial", label: "Industrial", color: "text-pos" },
  { id: "energy", label: "Energy", color: "text-[#fb923c]" },
  { id: "science", label: "Science", color: "text-[#a78bfa]" },
  { id: "social", label: "Social", color: "text-[#f472b6]" },
] as const;

export default function TechTreePanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch } = useGame();
  const [branch, setBranch] = useState<typeof BRANCHES[number]["id"]>("economic");

  const queue = state.researchQueue || [];
  const list = state.tech.filter((t: any) => t.branch === branch);

  function toggleQueue(id: string) {
    if (queue.includes(id)) {
      dispatch({ type: "SET_RESEARCH_QUEUE", queue: queue.filter((x) => x !== id) });
    } else if (queue.length < 3) {
      dispatch({ type: "SET_RESEARCH_QUEUE", queue: [...queue, id] });
    }
  }

  return (
    <div className="p-4 h-full overflow-y-auto" data-testid="tech-panel">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">R&D Tech Tree</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0" />
            <span>Queue up to 3 techs. Parallel research has diminishing efficiency (1.0 → 0.7 → 0.5).</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      {/* Current queue */}
      <div className="mt-3 p-2 rounded border border-gold/30 bg-gold/5">
        <div className="text-[10px] font-mono uppercase text-gold mb-1 tracking-widest">Research Queue ({queue.length}/3)</div>
        {queue.length === 0 ? (
          <div className="text-[11px] text-muted-foreground italic">No techs queued. Click below to add.</div>
        ) : (
          <div className="flex flex-col gap-1">
            {queue.map((id, i) => {
              const t = state.tech.find((x: any) => x.id === id);
              if (!t) return null;
              const pct = Math.min(1, t.progress / t.cost);
              return (
                <div key={id} className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="text-gold w-4">{i+1}.</span>
                  <span className="flex-1">{t.name}</span>
                  <span className="w-24 h-1 bg-panel rounded overflow-hidden">
                    <span className="block h-full bg-pos" style={{ width: `${pct*100}%` }} />
                  </span>
                  <span className="text-muted-foreground w-14 text-right">{t.progress.toFixed(1)}/{t.cost}</span>
                  <button onClick={() => toggleQueue(id)} className="text-neg px-1">×</button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Branch tabs */}
      <div className="flex gap-1 mt-4 border-b border-panel">
        {BRANCHES.map((b) => (
          <button
            key={b.id}
            onClick={() => setBranch(b.id)}
            className={`px-2 py-1.5 text-[10px] font-mono uppercase border-b-2 transition-colors ${
              branch === b.id ? `border-gold ${b.color}` : "border-transparent text-muted-foreground hover-elevate"
            }`}
          >
            {b.label} ({state.tech.filter((t:any) => t.branch === b.id).filter((t:any)=>t.unlocked).length}/{state.tech.filter((t:any) => t.branch === b.id).length})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        {list.map((t: any) => {
          const pct = Math.min(1, t.progress / t.cost);
          const locked = t.prereq && !t.prereq.every((p: string) => state.tech.find((x:any) => x.id===p)?.unlocked);
          const queued = queue.includes(t.id);
          return (
            <div key={t.id} className={`p-3 rounded border ${t.unlocked ? "border-pos/50 bg-pos/10" : locked ? "border-panel bg-panel/60 opacity-60" : queued ? "border-gold/60 bg-gold/10" : "border-panel bg-panel"}`}>
              <div className="flex items-center gap-2 mb-1">
                <FlaskConical size={14} className={t.unlocked ? "text-pos" : queued ? "text-gold" : "text-muted-foreground"} />
                <span className="text-sm font-semibold">{t.name}</span>
                <span className="text-[9px] text-muted-foreground ml-auto">L{t.level}</span>
              </div>
              <div className="text-[10px] font-mono text-muted-foreground mb-2">{t.bonus}</div>
              {t.unlocked ? (
                <div className="text-[11px] font-mono text-pos">UNLOCKED</div>
              ) : (
                <>
                  <div className="h-1.5 rounded-sm overflow-hidden bg-panel border border-panel">
                    <div className="h-full" style={{ width: `${pct*100}%`, background: "hsl(158 64% 45%)" }} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono mt-1">
                    <span>{t.progress.toFixed(1)} / {t.cost}</span>
                    {!locked && (
                      <button
                        onClick={() => toggleQueue(t.id)}
                        disabled={!queued && queue.length >= 3}
                        className={`px-2 py-0.5 rounded border ${queued ? "border-gold/60 text-gold" : "border-panel hover-elevate"} disabled:opacity-40`}
                        data-testid={`tech-queue-${t.id}`}
                      >
                        {queued ? "Queued" : <>+ Queue</>}
                      </button>
                    )}
                  </div>
                  {t.prereq && (
                    <div className="text-[9px] text-gold mt-1">Req: {t.prereq.join(", ")}</div>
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
