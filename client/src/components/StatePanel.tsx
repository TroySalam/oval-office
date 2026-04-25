import React from "react";
import { useGame } from "@/game/context";
import { fmtNumber } from "@/game/format";
import { X } from "lucide-react";

export default function StatePanel() {
  const { state, dispatch } = useGame();
  const s = state.states.find((x) => x.id === state.ui.selectedStateId);
  if (!s) return null;

  const popsByProf: Record<string, number> = {};
  s.pops.forEach((p) => { popsByProf[p.profession] = (popsByProf[p.profession] || 0) + p.size; });

  return (
    <div className="fixed right-0 top-0 bottom-0 w-full sm:w-[380px] max-w-full bg-panel border-l border-panel shadow-2xl z-50 overflow-y-auto" data-testid="state-panel">
      <div className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-2xl font-bold tracking-tight">{s.name}</div>
            <div className="text-xs font-mono text-muted-foreground">
              Governor: <span className={s.governor === "R" ? "text-rep" : "text-dem"}>{s.governor === "R" ? "Republican" : s.governor === "D" ? "Democrat" : "Independent"}</span>
              {" · "} EC {s.electoralVotes}
              {" · "} Pop {fmtNumber(s.population/1_000_000)}M
            </div>
          </div>
          <button onClick={() => dispatch({ type: "SELECT_STATE", stateId: null })} className="p-1 hover-elevate rounded">
            <X size={16}/>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
          <Stat label="GDP / capita" value={`$${(s.gdpPerCapita/1000).toFixed(0)}K`} />
          <Stat label="Unemployment" value={`${(s.unemployment*100).toFixed(1)}%`} />
          <Stat label="Happiness" value={s.happiness.toFixed(0)} />
          <Stat label="Approval" value={s.approval.toFixed(0)} />
          <Stat label="Crime" value={s.crime.toFixed(0)} />
          <Stat label="Cost of Living" value={s.costOfLiving.toFixed(0)} />
          <Stat label="Emissions" value={s.emissions.toFixed(0)} />
          <Stat label="Strike Level" value={s.strikeLevel.toFixed(0)} />
        </div>

        <section>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Industries</div>
          <div className="flex gap-1 flex-wrap">
            {s.industries.map((i) => (
              <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded border border-panel bg-panel">
                {i}{i === s.dominantIndustry ? " ★" : ""}
              </span>
            ))}
          </div>
        </section>

        <section>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Senate Delegation</div>
          <div className="flex gap-2">
            <span className={`text-[11px] font-mono px-2 py-1 rounded border ${s.senators[0] === "R" ? "border-rep/50 text-rep" : s.senators[0] === "D" ? "border-dem/50 text-dem" : "border-panel"}`}>
              Sen A: {s.senators[0]}
            </span>
            <span className={`text-[11px] font-mono px-2 py-1 rounded border ${s.senators[1] === "R" ? "border-rep/50 text-rep" : s.senators[1] === "D" ? "border-dem/50 text-dem" : "border-panel"}`}>
              Sen B: {s.senators[1]}
            </span>
            <span className="text-[11px] font-mono px-2 py-1 rounded border border-panel">
              House: {s.houseSeats}
            </span>
          </div>
        </section>

        <section>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Workforce Breakdown</div>
          <div className="space-y-1">
            {Object.entries(popsByProf).sort((a,b) => b[1]-a[1]).map(([prof, size]) => {
              const pct = size / s.population;
              return (
                <div key={prof}>
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span>{prof}</span>
                    <span className="text-muted-foreground">{(pct*100).toFixed(0)}% · {(size/1_000_000).toFixed(1)}M</span>
                  </div>
                  <div className="h-1 rounded-sm overflow-hidden bg-panel">
                    <div className="h-full" style={{ width: `${pct*100}%`, background: "hsl(42 96% 51%)" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Political Alignment (sampled)</div>
          <div className="space-y-1">
            {["progressive","liberal","moderate","conservative","libertarian"].map((al) => {
              const sz = s.pops.filter((p) => p.align === al).reduce((a, p) => a + p.size, 0);
              const pct = sz / s.population;
              return (
                <div key={al} className="flex items-center justify-between text-[11px] font-mono">
                  <span>{al}</span>
                  <span className="text-muted-foreground">{(pct*100).toFixed(0)}%</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-2 rounded border border-panel">
      <div className="text-[10px] uppercase text-muted-foreground">{label}</div>
      <div className="text-sm font-bold">{value}</div>
    </div>
  );
}
