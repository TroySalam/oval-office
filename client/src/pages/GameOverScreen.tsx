import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Trophy, Flag, RotateCcw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { computeScore } from "@/game/tick";

export default function GameOverScreen() {
  const [, navigate] = useLocation();
  const g = (window as any).__gameState;
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!g) navigate("/");
  }, [g, navigate]);

  if (!g) return null;

  const score = computeScore(g);
  const outcome = g.gameOver?.outcome ?? "retired";
  const reason = g.gameOver?.reason ?? "Stepped down.";
  const achieved = g.winConditions.filter((w: any) => w.achieved);
  const yearsPlayed = g.year - g.startYear + g.month / 12;

  const submit = async () => {
    if (!name.trim()) { setError("Enter a name first"); return; }
    try {
      await apiRequest("POST", "/api/leaderboard", {
        playerName: name.trim(),
        scenario: g.scenario,
        finalYear: g.year,
        finalMonth: g.month,
        score,
        winConditions: JSON.stringify(achieved.map((w: any) => w.id)),
        outcome,
        gdp: g.gdp,
        debt: g.debt.totalDebt,
        approval: g.approval,
      });
      setSubmitted(true);
    } catch (e: any) {
      setError(String(e?.message || e));
    }
  };

  const tone = outcome === "victory" ? "text-pos" : outcome === "defeat" ? "text-neg" : "text-gold";

  return (
    <div className="min-h-full w-full overflow-y-auto bg-background grid-bg">
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="text-[10px] font-mono uppercase tracking-[0.4em] text-muted-foreground">Final Report</div>
        <h1 className={`text-6xl font-bold mt-2 ${tone}`}>
          {outcome === "victory" ? "VICTORY" : outcome === "defeat" ? "DEFEAT" : "RETIRED"}
        </h1>
        <p className="text-muted-foreground mt-2">{reason}</p>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Score" value={score.toString()} tone={tone} />
          <Stat label="Years in office" value={yearsPlayed.toFixed(1)} />
          <Stat label="Final GDP" value={`$${g.gdp.toFixed(2)}T`} />
          <Stat label="Final Approval" value={`${g.approval.toFixed(0)}%`} />
          <Stat label="Debt-to-GDP" value={`${((g.debt.totalDebt/g.gdp)*100).toFixed(0)}%`} />
          <Stat label="Inflation" value={`${(g.inflation*100).toFixed(1)}%`} />
          <Stat label="Unemployment" value={`${(g.unemployment*100).toFixed(1)}%`} />
          <Stat label="Tech unlocked" value={`${g.tech.filter((t:any)=>t.unlocked).length}/${g.tech.length}`} />
        </div>

        <div className="mt-6 p-4 rounded-lg border border-panel bg-panel">
          <div className="text-xs font-mono uppercase text-muted-foreground mb-2">Win Conditions Achieved ({achieved.length})</div>
          {achieved.length === 0 && <div className="text-sm text-muted-foreground italic">None — no victory conditions met.</div>}
          {achieved.map((w: any) => (
            <div key={w.id} className="flex items-center gap-2 py-0.5 text-sm">
              <Trophy size={12} className="text-gold"/> {w.label}
            </div>
          ))}
        </div>

        {!submitted ? (
          <div className="mt-6 p-4 rounded-lg border border-panel bg-panel flex flex-col gap-3">
            <div className="text-xs font-mono uppercase text-muted-foreground">Submit to Leaderboard</div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Your name (e.g., P. Harris)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 bg-panel-darker border border-panel rounded px-3 py-2 text-sm font-mono"
                data-testid="input-name"
              />
              <button
                onClick={submit}
                className="bg-primary text-primary-foreground px-4 py-2 rounded font-semibold hover-elevate"
                data-testid="btn-submit-score"
              >Submit</button>
            </div>
            {error && <div className="text-xs text-neg">{error}</div>}
          </div>
        ) : (
          <div className="mt-6 p-4 rounded-lg border border-pos/50 bg-pos/10 text-pos">Score submitted!</div>
        )}

        <div className="mt-8 flex gap-3">
          <Link href="/leaderboard" className="inline-flex items-center gap-2 border border-panel px-5 py-3 rounded font-semibold hover-elevate">
            <Trophy size={16}/> View Leaderboard
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded font-semibold hover-elevate glow-blue">
            <RotateCcw size={16}/> Play Again
          </Link>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="p-3 rounded-lg border border-panel bg-panel">
      <div className="text-[10px] font-mono uppercase text-muted-foreground">{label}</div>
      <div className={`text-xl font-mono font-bold ${tone || ""}`}>{value}</div>
    </div>
  );
}
