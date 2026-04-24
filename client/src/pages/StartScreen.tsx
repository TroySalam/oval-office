import React, { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Trophy } from "lucide-react";

const SCENARIOS: { id: "2008" | "2020" | "2024" | "2030"; title: string; desc: string; difficulty: string; tags: string[] }[] = [
  {
    id: "2008",
    title: "2008 — Financial Crisis",
    desc: "Banks collapsing. Housing market in freefall. Credit frozen. Inherit the wreckage of a decade of deregulation.",
    difficulty: "Hard",
    tags: ["crisis", "bailouts", "recession"],
  },
  {
    id: "2020",
    title: "2020 — Pandemic",
    desc: "A novel pathogen. Locked-down economy. 13% unemployment. $3T deficit needed. Save lives and the economy.",
    difficulty: "Extreme",
    tags: ["stimulus", "lockdown", "unemployment"],
  },
  {
    id: "2024",
    title: "2024 — Post-Inflation Recovery",
    desc: "Inflation just under control but rates at 5.25%. Economy slowing. Debt at $35T. The soft landing is yours to botch.",
    difficulty: "Medium",
    tags: ["fed", "recovery", "rates"],
  },
  {
    id: "2030",
    title: "2030 — Sandbox",
    desc: "Open-ended future. Moderate starting conditions. Experiment with policy.",
    difficulty: "Easy",
    tags: ["sandbox", "custom"],
  },
];

export default function StartScreen() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="min-h-full w-full overflow-y-auto bg-background grid-bg">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <header className="mb-10">
          <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-muted-foreground">Command Economy Terminal</div>
          <h1 className="text-5xl font-bold tracking-tight mt-2">
            <span className="text-foreground">OVAL</span>
            <span className="text-gold">/</span>
            <span className="text-primary">OFFICE</span>
          </h1>
          <p className="mt-3 text-muted-foreground max-w-2xl">
            You are the <span className="text-foreground">President</span>, the <span className="text-gold">Treasury</span>, and the <span className="text-primary">Federal Reserve</span>, combined.
            Steer the US economy through crisis and opportunity. Set rates, pass laws, impose tariffs, respond to events.
            Win conditions are many; failure is one email alert away.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s.id)}
              className={`text-left p-5 rounded-lg border-2 transition-all hover-elevate ${
                selected === s.id ? "border-gold bg-gold/5 glow-gold" : "border-panel bg-panel"
              }`}
              data-testid={`scenario-${s.id}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-2xl font-bold">{s.title}</div>
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                  s.difficulty === "Easy" ? "border-pos/50 text-pos" :
                  s.difficulty === "Medium" ? "border-gold/50 text-gold" : "border-destructive/50 text-destructive"
                }`}>{s.difficulty}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{s.desc}</p>
              <div className="flex gap-1.5 flex-wrap">
                {s.tags.map((t) => <span key={t} className="text-[10px] font-mono px-2 py-0.5 rounded bg-panel-darker border border-panel">{t}</span>)}
              </div>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {selected ? (
            <Link
              href={`/play/${selected}`}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-md font-semibold hover-elevate glow-blue"
              data-testid="btn-start"
            >
              Take the Oath <ArrowRight size={16}/>
            </Link>
          ) : (
            <button disabled className="inline-flex items-center gap-2 bg-panel text-muted-foreground px-6 py-3 rounded-md font-semibold cursor-not-allowed">
              Select a scenario
            </button>
          )}

          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-2 border border-panel px-5 py-3 rounded-md font-semibold hover-elevate"
            data-testid="btn-leaderboard"
          >
            <Trophy size={16}/> Leaderboard
          </Link>
        </div>

        <footer className="mt-16 text-[11px] font-mono text-muted-foreground/70 border-t border-panel pt-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <div className="text-foreground mb-2">The Loop</div>
              Each tick is a month. Pause any time with Space. Set rates, pass bills, deal with crises.
            </div>
            <div>
              <div className="text-foreground mb-2">Systems</div>
              50 states · 9 pop professions · 20 trade goods · 7 trade partners · 20+ crisis events · 8 tech breakthroughs · bicameral Congress.
            </div>
            <div>
              <div className="text-foreground mb-2">Win</div>
              Hit 3 of 7 win conditions — or see how long you can keep approval above 10% and debt-to-GDP below 300%.
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
