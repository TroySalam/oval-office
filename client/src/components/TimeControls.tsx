import React from "react";
import { useGame } from "@/game/context";
import { monthName } from "@/game/format";
import { Pause, Play, FastForward, Zap } from "lucide-react";

export default function TimeControls() {
  const { state, dispatch } = useGame();
  const speeds: (1 | 2 | 5)[] = [1, 2, 5];

  return (
    <div className="flex items-center gap-2">
      <div className="font-mono text-sm text-gold tracking-wider">
        {monthName(state.month)} {state.year}
      </div>
      <div className="flex items-center bg-panel rounded-md border border-panel overflow-hidden">
        <button
          onClick={() => dispatch({ type: "TOGGLE_PAUSE" })}
          className="px-3 py-1.5 hover-elevate text-xs font-mono border-r border-panel"
          data-testid="btn-pause"
          title="Pause / Resume (space)"
        >
          {state.paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
        {speeds.map((sp, i) => (
          <button
            key={sp}
            onClick={() => dispatch({ type: "SET_SPEED", speed: sp })}
            className={`px-2.5 py-1.5 hover-elevate text-xs font-mono border-r border-panel last:border-r-0 ${
              !state.paused && state.speed === sp ? "bg-primary/30 text-primary" : ""
            }`}
            data-testid={`btn-speed-${sp}`}
            title={`${sp}x speed`}
          >
            {sp === 1 ? <span>1×</span> : sp === 2 ? <FastForward size={12} /> : <Zap size={12} />}
          </button>
        ))}
      </div>
    </div>
  );
}
