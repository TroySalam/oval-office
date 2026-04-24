import React from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Trophy } from "lucide-react";

export default function LeaderboardPage() {
  const { data, isLoading, error } = useQuery<any[]>({ queryKey: ["/api/leaderboard"] });

  return (
    <div className="min-h-full w-full overflow-y-auto bg-background grid-bg">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm font-mono mb-6" data-testid="link-home">
          <ArrowLeft size={14}/> Back
        </Link>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Trophy className="text-gold"/> Leaderboard
        </h1>

        <div className="mt-6">
          {isLoading && <div className="text-muted-foreground">Loading…</div>}
          {error && <div className="text-neg">Failed to load leaderboard.</div>}
          {!isLoading && !error && data && data.length === 0 && (
            <div className="text-muted-foreground italic">No runs yet. Be the first President to finish a term.</div>
          )}
          {data && data.length > 0 && (
            <div className="rounded-lg border border-panel overflow-hidden bg-panel">
              <div className="grid grid-cols-7 gap-2 text-[10px] font-mono uppercase text-muted-foreground px-3 py-2 border-b border-panel bg-panel-darker">
                <div>Rank</div>
                <div className="col-span-2">Name</div>
                <div>Scenario</div>
                <div>Outcome</div>
                <div>Year</div>
                <div className="text-right">Score</div>
              </div>
              {data.map((r, i) => (
                <div key={r.id} className="grid grid-cols-7 gap-2 text-sm font-mono px-3 py-2 border-b border-panel last:border-b-0 hover-elevate" data-testid={`leaderboard-row-${i}`}>
                  <div className="text-gold">#{i+1}</div>
                  <div className="col-span-2 font-bold">{r.playerName}</div>
                  <div className="text-muted-foreground">{r.scenario}</div>
                  <div className={r.outcome === "victory" ? "text-pos" : r.outcome === "defeat" ? "text-neg" : "text-gold"}>
                    {r.outcome}
                  </div>
                  <div>{r.finalYear}</div>
                  <div className="text-right text-gold font-bold">{r.score.toLocaleString()}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
