import type { GameState, MediaHeadline } from "./types";

let idCounter = 0;

const OUTLETS: MediaHeadline["outlet"][] = ["Fox", "MSNBC", "NYT", "WSJ", "Reuters"];

function outletBias(outlet: MediaHeadline["outlet"]): number {
  switch (outlet) {
    case "Fox": return -1;
    case "WSJ": return -0.4;
    case "Reuters": return 0;
    case "NYT": return 0.6;
    case "MSNBC": return 1;
  }
}

export function generateHeadline(g: GameState): MediaHeadline | null {
  if (Math.random() > 0.55) return null;
  const outlet = OUTLETS[Math.floor(Math.random() * OUTLETS.length)];
  const bias = outletBias(outlet);
  const approvalRel = (g.approval - 50) / 10;
  const score = approvalRel - bias * 2;

  const positives = [
    `GDP growth accelerates to ${(g.gdpGrowth*100).toFixed(1)}% — markets cheer`,
    `Unemployment ticks down to ${(g.unemployment*100).toFixed(1)}% — admin celebrates`,
    `Stock indices hit new highs as policy gains traction`,
    `Voters warming to economic stewardship`,
    `Inflation stabilizing at ${(g.inflation*100).toFixed(1)}% — Fed vindicated`,
  ];
  const negatives = [
    `Inflation at ${(g.inflation*100).toFixed(1)}% — families squeezed`,
    `Deficit explodes: debt now ${((g.debt.totalDebt/g.gdp)*100).toFixed(0)}% of GDP`,
    `Jobless claims surge — ${(g.unemployment*100).toFixed(1)}% unemployment`,
    `Wall Street pans latest policy move`,
    `Approval slips to ${g.approval.toFixed(0)}% — trouble ahead?`,
  ];
  const neutrals = [
    `Fed holds rate steady at ${(g.fed.interestRate*100).toFixed(2)}%`,
    `Congress debates new spending package`,
    `Trade balance widens to $${(g.trade.tradeBalance*1000).toFixed(0)}B`,
    `GDP revisions expected in quarterly update`,
  ];

  let pool: string[];
  let tone: MediaHeadline["tone"];
  if (score > 1) { pool = positives; tone = "pos"; }
  else if (score < -1) { pool = negatives; tone = "neg"; }
  else { pool = neutrals; tone = "neutral"; }

  return {
    id: `hd_${++idCounter}`,
    outlet,
    text: pool[Math.floor(Math.random() * pool.length)],
    tone,
    month: g.month + (g.year - g.startYear) * 12,
  };
}
