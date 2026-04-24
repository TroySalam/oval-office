import React, { useEffect } from "react";
import { useGame } from "@/game/context";
import type { GameEvent } from "@/game/types";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";

export default function EventModal() {
  const { state, dispatch } = useGame();
  const active = state.activeEvents[0];

  // Auto-pause game when event opens
  useEffect(() => {
    if (active && !state.paused) {
      dispatch({ type: "SET_PAUSE", paused: true });
    }
  }, [active?.id]); // eslint-disable-line

  if (!active) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="event-modal">
      <div className={`w-full max-w-lg bg-panel-darker border-2 ${active.severity === "crisis" ? "border-destructive glow-red" : active.severity === "warn" ? "border-gold glow-gold" : "border-primary glow-blue"} rounded-lg shadow-2xl p-6`}>
        <div className="flex items-start gap-3 mb-4">
          <SeverityIcon s={active.severity} />
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              {active.severity === "crisis" ? "CRISIS EVENT" : active.severity === "warn" ? "WARNING" : "NOTIFICATION"}
              {active.stateId && ` · ${active.stateId}`}
            </div>
            <div className="text-xl font-bold">{active.title}</div>
          </div>
        </div>
        <div className="text-sm mb-6 leading-relaxed">{active.body}</div>
        <div className="space-y-2">
          {active.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => dispatch({ type: "RESOLVE_EVENT", eventId: active.id, option: opt })}
              className="w-full text-left p-3 rounded border border-panel bg-panel hover-elevate transition-all"
              data-testid={`event-option-${i}`}
            >
              <div className="text-sm font-semibold mb-1">{opt.text}</div>
              <div className="text-[11px] font-mono text-muted-foreground flex flex-wrap gap-2">
                {opt.effects.map((e, j) => (
                  <span key={j} className={effectColor(e)}>{effectLabel(e)}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SeverityIcon({ s }: { s: GameEvent["severity"] }) {
  if (s === "crisis") return <AlertTriangle className="text-destructive" size={28} />;
  if (s === "warn") return <AlertCircle className="text-gold" size={28} />;
  return <Info className="text-primary" size={28} />;
}

function effectLabel(e: { type: string; value: number }): string {
  const sign = e.value >= 0 ? "+" : "";
  if (e.type === "gdp") return `GDP ${sign}${e.value.toFixed(2)}T`;
  if (e.type === "debt") return `Debt ${sign}${e.value.toFixed(2)}T`;
  if (e.type === "approval") return `Approval ${sign}${e.value.toFixed(0)}`;
  if (e.type === "inflation") return `Inflation ${sign}${(e.value*100).toFixed(2)}%`;
  if (e.type === "unemployment") return `Unemp ${sign}${(e.value*100).toFixed(2)}%`;
  if (e.type === "stocks") return `Stocks ${sign}${e.value.toFixed(1)}%`;
  if (e.type === "rate") return `Fed rate ${sign}${(e.value*100).toFixed(2)}%`;
  if (e.type === "politicalCapital") return `PC ${sign}${e.value}`;
  if (e.type === "emissions") return `Emissions ${sign}${e.value}`;
  if (e.type === "tradeBalance") return `Trade ${sign}${e.value.toFixed(2)}T`;
  if (e.type === "relations_china") return `China rel ${sign}${e.value}`;
  if (e.type === "rAndD") return `R&D ${sign}${e.value}`;
  return `${e.type} ${sign}${e.value}`;
}

function effectColor(e: { type: string; value: number }) {
  const negEffects = ["debt", "inflation", "unemployment"];
  const good = negEffects.includes(e.type) ? e.value < 0 : e.value > 0;
  return good ? "text-pos" : "text-neg";
}
