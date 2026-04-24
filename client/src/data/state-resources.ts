// Natural resource endowments per state. 10 natural resources.
// Values: 0 = none, 1 = minor, 2 = moderate, 3 = abundant.
// These drive monthly auto-production of raw resources.

export type NaturalResource =
  | "iron" | "coal" | "oil" | "copper" | "gold"
  | "tungsten" | "phosphate" | "titanium" | "aluminum" | "uranium";

export const NATURAL_RESOURCES: NaturalResource[] = [
  "iron", "coal", "oil", "copper", "gold",
  "tungsten", "phosphate", "titanium", "aluminum", "uranium",
];

export type ResourceProfile = Partial<Record<NaturalResource, number>>;

export const STATE_RESOURCES: Record<string, ResourceProfile> = {
  AL: { coal: 2, iron: 2 },
  AK: { oil: 3, gold: 2, coal: 2, copper: 1 },
  AZ: { copper: 3, gold: 1, uranium: 1 },
  AR: { phosphate: 1, oil: 1 },
  CA: { oil: 2, gold: 2, titanium: 1, tungsten: 1 },
  CO: { coal: 2, uranium: 1, gold: 1, oil: 1 },
  CT: {},
  DE: {},
  DC: {},
  FL: { phosphate: 3, titanium: 1 },
  GA: { titanium: 1 },
  HI: {},
  ID: { phosphate: 1, gold: 1 },
  IL: { coal: 2, oil: 1 },
  IN: { coal: 2 },
  IA: {},
  KS: { oil: 1 },
  KY: { coal: 3 },
  LA: { oil: 2, coal: 1 },
  ME: {},
  MD: { coal: 1 },
  MA: {},
  MI: { iron: 3, copper: 1 },
  MN: { iron: 3 },
  MS: { oil: 1 },
  MO: { iron: 1, coal: 1 },
  MT: { coal: 2, copper: 2, gold: 1, oil: 1 },
  NE: { oil: 1 },
  NV: { gold: 3, copper: 2, titanium: 2 },
  NH: {},
  NJ: {},
  NM: { uranium: 2, oil: 2, coal: 1, copper: 1 },
  NY: {},
  NC: { phosphate: 1, titanium: 1 },
  ND: { oil: 3, coal: 2 },
  OH: { coal: 2, oil: 1 },
  OK: { oil: 2, coal: 1 },
  OR: {},
  PA: { coal: 3, oil: 1 },
  RI: {},
  SC: {},
  SD: { gold: 1 },
  TN: { coal: 1, titanium: 1 },
  TX: { oil: 3, coal: 1, copper: 1, aluminum: 1 },
  UT: { coal: 2, copper: 2, uranium: 1, gold: 1 },
  VT: {},
  VA: { coal: 2, titanium: 1 },
  WA: { aluminum: 2, gold: 1 },
  WV: { coal: 3 },
  WI: {},
  WY: { coal: 3, uranium: 2, oil: 2 },
};

// Monthly auto-production units per deposit level (per state).
// (level is 0..3; multiplier is level * baseRate)
export const BASE_RATE_PER_LEVEL: Record<NaturalResource, number> = {
  iron:     8,
  coal:     10,
  oil:      6,
  copper:   4,
  gold:     0.8,
  tungsten: 0.5,
  phosphate:6,
  titanium: 1.0,
  aluminum: 3,
  uranium:  0.4,
};

export function stateResourceScore(state: string): number {
  const r = STATE_RESOURCES[state] || {};
  return Object.values(r).reduce((a, b) => a + (b || 0), 0);
}

export function monthlyExtractionFor(state: string): Record<NaturalResource, number> {
  const out = Object.fromEntries(NATURAL_RESOURCES.map((r) => [r, 0])) as Record<NaturalResource, number>;
  const profile = STATE_RESOURCES[state] || {};
  for (const [k, lvl] of Object.entries(profile)) {
    const key = k as NaturalResource;
    out[key] = (lvl || 0) * BASE_RATE_PER_LEVEL[key];
  }
  return out;
}
