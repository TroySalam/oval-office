import React from "react";
import { useGame } from "@/game/context";
import type { MediaHeadline } from "@/game/types";

const OUTLET_COLOR: Record<MediaHeadline["outlet"], string> = {
  Fox: "text-red-400",
  MSNBC: "text-blue-400",
  NYT: "text-gray-300",
  WSJ: "text-yellow-400",
  Reuters: "text-amber-300",
};

export default function MediaFeed() {
  const { state } = useGame();
  return (
    <div className="flex flex-col bg-panel border border-panel rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-panel bg-panel-darker flex items-center justify-between">
        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Media Feed</div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-[220px]">
        {state.headlines.length === 0 && <div className="text-xs text-muted-foreground italic p-2">No headlines yet.</div>}
        {state.headlines.slice(0, 25).map((h) => (
          <div key={h.id} className="p-2 rounded border border-panel text-[11px] leading-snug" data-testid={`headline-${h.id}`}>
            <div className={`font-mono uppercase text-[9px] ${OUTLET_COLOR[h.outlet]}`}>{h.outlet}</div>
            <div className={h.tone === "pos" ? "text-pos" : h.tone === "neg" ? "text-neg" : "text-foreground"}>
              {h.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
