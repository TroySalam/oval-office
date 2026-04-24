import type { StateData, IndustryType, Party, PopGroup, Profession, PartyAlign, WealthClass } from "./types";

// Grid approximation of US (row, col). 12 rows, 13 cols.
// Position states by rough geographic placement for an abstract map.

type RawState = {
  id: string;
  name: string;
  r: number;
  c: number;
  pop: number;          // millions
  gdpPc: number;        // $K per capita
  gov: Party;
  senA: Party;
  senB: Party;
  house: number;
  ec: number;
  ind: IndustryType;
  industries: IndustryType[];
};

const RAW: RawState[] = [
  // West Coast
  { id: "WA", name: "Washington",  r: 1, c: 1,  pop: 7.8, gdpPc: 90, gov: "D", senA: "D", senB: "D", house: 10, ec: 12, ind: "tech", industries: ["tech","manufacturing","farming"] },
  { id: "OR", name: "Oregon",      r: 2, c: 1,  pop: 4.2, gdpPc: 72, gov: "D", senA: "D", senB: "D", house: 6,  ec: 8,  ind: "tech", industries: ["tech","services","farming"] },
  { id: "CA", name: "California",  r: 4, c: 1,  pop: 39.0, gdpPc: 95, gov: "D", senA: "D", senB: "D", house: 52, ec: 54, ind: "tech", industries: ["tech","services","farming","manufacturing"] },
  { id: "NV", name: "Nevada",      r: 4, c: 2,  pop: 3.2, gdpPc: 66, gov: "D", senA: "D", senB: "D", house: 4,  ec: 6,  ind: "services", industries: ["services","mining"] },
  { id: "AZ", name: "Arizona",     r: 5, c: 3,  pop: 7.4, gdpPc: 60, gov: "D", senA: "D", senB: "I", house: 9,  ec: 11, ind: "tech", industries: ["tech","services","mining"] },

  // Mountain
  { id: "ID", name: "Idaho",       r: 2, c: 3,  pop: 1.9, gdpPc: 56, gov: "R", senA: "R", senB: "R", house: 2,  ec: 4,  ind: "farming", industries: ["farming","tech","services"] },
  { id: "MT", name: "Montana",     r: 1, c: 3,  pop: 1.1, gdpPc: 54, gov: "R", senA: "R", senB: "D", house: 2,  ec: 4,  ind: "mining", industries: ["mining","farming"] },
  { id: "WY", name: "Wyoming",     r: 2, c: 4,  pop: 0.6, gdpPc: 72, gov: "R", senA: "R", senB: "R", house: 1,  ec: 3,  ind: "oil", industries: ["oil","mining"] },
  { id: "UT", name: "Utah",        r: 3, c: 3,  pop: 3.4, gdpPc: 68, gov: "R", senA: "R", senB: "R", house: 4,  ec: 6,  ind: "tech", industries: ["tech","services","mining"] },
  { id: "CO", name: "Colorado",    r: 3, c: 4,  pop: 5.9, gdpPc: 78, gov: "D", senA: "D", senB: "D", house: 8,  ec: 10, ind: "tech", industries: ["tech","oil","services"] },
  { id: "NM", name: "New Mexico",  r: 5, c: 4,  pop: 2.1, gdpPc: 52, gov: "D", senA: "D", senB: "D", house: 3,  ec: 5,  ind: "oil", industries: ["oil","farming","services"] },

  // Plains
  { id: "ND", name: "North Dakota",r: 1, c: 5,  pop: 0.8, gdpPc: 78, gov: "R", senA: "R", senB: "R", house: 1,  ec: 3,  ind: "oil", industries: ["oil","farming"] },
  { id: "SD", name: "South Dakota",r: 2, c: 5,  pop: 0.9, gdpPc: 68, gov: "R", senA: "R", senB: "R", house: 1,  ec: 3,  ind: "farming", industries: ["farming","finance"] },
  { id: "NE", name: "Nebraska",    r: 3, c: 5,  pop: 2.0, gdpPc: 70, gov: "R", senA: "R", senB: "R", house: 3,  ec: 5,  ind: "farming", industries: ["farming","services"] },
  { id: "KS", name: "Kansas",      r: 4, c: 5,  pop: 2.9, gdpPc: 66, gov: "R", senA: "R", senB: "R", house: 4,  ec: 6,  ind: "farming", industries: ["farming","manufacturing"] },
  { id: "OK", name: "Oklahoma",    r: 5, c: 5,  pop: 4.1, gdpPc: 56, gov: "R", senA: "R", senB: "R", house: 5,  ec: 7,  ind: "oil", industries: ["oil","farming"] },
  { id: "TX", name: "Texas",       r: 6, c: 5,  pop: 30.5, gdpPc: 72, gov: "R", senA: "R", senB: "R", house: 38, ec: 40, ind: "oil", industries: ["oil","tech","manufacturing","services","farming"] },

  // Midwest
  { id: "MN", name: "Minnesota",   r: 1, c: 6,  pop: 5.7, gdpPc: 76, gov: "D", senA: "D", senB: "D", house: 8,  ec: 10, ind: "manufacturing", industries: ["manufacturing","farming","tech"] },
  { id: "IA", name: "Iowa",        r: 2, c: 6,  pop: 3.2, gdpPc: 68, gov: "R", senA: "R", senB: "R", house: 4,  ec: 6,  ind: "farming", industries: ["farming","manufacturing"] },
  { id: "MO", name: "Missouri",    r: 3, c: 6,  pop: 6.2, gdpPc: 58, gov: "R", senA: "R", senB: "R", house: 8,  ec: 10, ind: "services", industries: ["services","farming","manufacturing"] },
  { id: "AR", name: "Arkansas",    r: 5, c: 6,  pop: 3.0, gdpPc: 52, gov: "R", senA: "R", senB: "R", house: 4,  ec: 6,  ind: "farming", industries: ["farming","services"] },
  { id: "LA", name: "Louisiana",   r: 6, c: 6,  pop: 4.6, gdpPc: 58, gov: "R", senA: "R", senB: "R", house: 6,  ec: 8,  ind: "oil", industries: ["oil","services"] },

  { id: "WI", name: "Wisconsin",   r: 1, c: 7,  pop: 5.9, gdpPc: 64, gov: "D", senA: "D", senB: "R", house: 8,  ec: 10, ind: "manufacturing", industries: ["manufacturing","farming"] },
  { id: "IL", name: "Illinois",    r: 2, c: 7,  pop: 12.5, gdpPc: 78, gov: "D", senA: "D", senB: "D", house: 17, ec: 19, ind: "services", industries: ["services","finance","manufacturing","farming"] },
  { id: "IN", name: "Indiana",     r: 3, c: 7,  pop: 6.8, gdpPc: 60, gov: "R", senA: "R", senB: "R", house: 9,  ec: 11, ind: "manufacturing", industries: ["manufacturing","services"] },
  { id: "KY", name: "Kentucky",    r: 4, c: 7,  pop: 4.5, gdpPc: 54, gov: "D", senA: "R", senB: "R", house: 6,  ec: 8,  ind: "mining", industries: ["mining","manufacturing"] },
  { id: "TN", name: "Tennessee",   r: 5, c: 7,  pop: 7.0, gdpPc: 58, gov: "R", senA: "R", senB: "R", house: 9,  ec: 11, ind: "manufacturing", industries: ["manufacturing","services"] },
  { id: "MS", name: "Mississippi", r: 6, c: 7,  pop: 2.9, gdpPc: 46, gov: "R", senA: "R", senB: "R", house: 4,  ec: 6,  ind: "farming", industries: ["farming","services"] },

  { id: "MI", name: "Michigan",    r: 1, c: 8,  pop: 10.0, gdpPc: 58, gov: "D", senA: "D", senB: "D", house: 13, ec: 15, ind: "manufacturing", industries: ["manufacturing","services"] },
  { id: "OH", name: "Ohio",        r: 2, c: 8,  pop: 11.8, gdpPc: 62, gov: "R", senA: "R", senB: "R", house: 15, ec: 17, ind: "manufacturing", industries: ["manufacturing","services"] },
  { id: "WV", name: "West Virginia",r: 3, c: 8,  pop: 1.8, gdpPc: 50, gov: "R", senA: "R", senB: "D", house: 2,  ec: 4,  ind: "mining", industries: ["mining"] },
  { id: "AL", name: "Alabama",     r: 5, c: 8,  pop: 5.0, gdpPc: 52, gov: "R", senA: "R", senB: "R", house: 7,  ec: 9,  ind: "manufacturing", industries: ["manufacturing","farming"] },
  { id: "GA", name: "Georgia",     r: 6, c: 8,  pop: 10.9, gdpPc: 62, gov: "R", senA: "D", senB: "D", house: 14, ec: 16, ind: "services", industries: ["services","farming","manufacturing"] },
  { id: "FL", name: "Florida",     r: 7, c: 8,  pop: 22.6, gdpPc: 60, gov: "R", senA: "R", senB: "R", house: 28, ec: 30, ind: "services", industries: ["services","farming","tech"] },

  // East
  { id: "PA", name: "Pennsylvania",r: 2, c: 9,  pop: 13.0, gdpPc: 66, gov: "D", senA: "D", senB: "D", house: 17, ec: 19, ind: "manufacturing", industries: ["manufacturing","services","finance"] },
  { id: "VA", name: "Virginia",    r: 4, c: 9,  pop: 8.7, gdpPc: 72, gov: "R", senA: "D", senB: "D", house: 11, ec: 13, ind: "services", industries: ["services","tech","finance"] },
  { id: "NC", name: "North Carolina",r: 5, c: 9, pop: 10.7, gdpPc: 62, gov: "D", senA: "R", senB: "R", house: 14, ec: 16, ind: "services", industries: ["services","manufacturing","tech"] },
  { id: "SC", name: "South Carolina",r: 6, c: 9, pop: 5.3, gdpPc: 52, gov: "R", senA: "R", senB: "R", house: 7,  ec: 9,  ind: "manufacturing", industries: ["manufacturing","services"] },

  // Northeast
  { id: "NY", name: "New York",    r: 1, c: 10, pop: 19.5, gdpPc: 92, gov: "D", senA: "D", senB: "D", house: 26, ec: 28, ind: "finance", industries: ["finance","services","tech"] },
  { id: "NJ", name: "New Jersey",  r: 2, c: 10, pop: 9.3, gdpPc: 82, gov: "D", senA: "D", senB: "D", house: 12, ec: 14, ind: "finance", industries: ["finance","services"] },
  { id: "DE", name: "Delaware",    r: 3, c: 10, pop: 1.0, gdpPc: 80, gov: "D", senA: "D", senB: "D", house: 1,  ec: 3,  ind: "finance", industries: ["finance","services"] },
  { id: "MD", name: "Maryland",    r: 3, c: 9,  pop: 6.2, gdpPc: 78, gov: "D", senA: "D", senB: "D", house: 8,  ec: 10, ind: "services", industries: ["services","tech"] },
  { id: "DC", name: "D.C.",        r: 4, c: 10, pop: 0.7, gdpPc: 200, gov: "D", senA: "D", senB: "D", house: 0, ec: 3,  ind: "services", industries: ["services"] },

  { id: "CT", name: "Connecticut", r: 0, c: 10, pop: 3.6, gdpPc: 85, gov: "D", senA: "D", senB: "D", house: 5,  ec: 7,  ind: "finance", industries: ["finance","services"] },
  { id: "RI", name: "Rhode Island",r: 0, c: 11, pop: 1.1, gdpPc: 66, gov: "D", senA: "D", senB: "D", house: 2,  ec: 4,  ind: "services", industries: ["services"] },
  { id: "MA", name: "Massachusetts",r:-1, c:10, pop: 7.0, gdpPc: 98, gov: "D", senA: "D", senB: "D", house: 9,  ec: 11, ind: "tech", industries: ["tech","finance","services"] },
  { id: "VT", name: "Vermont",     r:-1, c: 9,  pop: 0.6, gdpPc: 60, gov: "R", senA: "D", senB: "I", house: 1,  ec: 3,  ind: "farming", industries: ["farming","services"] },
  { id: "NH", name: "New Hampshire",r:-1, c:11, pop: 1.4, gdpPc: 72, gov: "R", senA: "D", senB: "D", house: 2,  ec: 4,  ind: "services", industries: ["services","tech"] },
  { id: "ME", name: "Maine",       r:-2, c:11, pop: 1.4, gdpPc: 58, gov: "D", senA: "I", senB: "R", house: 2,  ec: 4,  ind: "services", industries: ["services","farming"] },

  // Outliers
  { id: "AK", name: "Alaska",      r: 9, c: 0,  pop: 0.7, gdpPc: 88, gov: "R", senA: "R", senB: "R", house: 1,  ec: 3,  ind: "oil", industries: ["oil","mining"] },
  { id: "HI", name: "Hawaii",      r: 9, c: 2,  pop: 1.4, gdpPc: 70, gov: "D", senA: "D", senB: "D", house: 2,  ec: 4,  ind: "services", industries: ["services"] },
];

// Pop archetype mapping based on industry and class
function mkPops(state: RawState): PopGroup[] {
  const totalPop = state.pop * 1_000_000;

  // Breakdown per profession — varies by industry
  const profDist: Record<Profession, number> = {
    manufacturing: 0, service: 0.12, farmer: 0, oil_mining: 0, tech: 0,
    retail: 0.08, healthcare: 0.08, construction: 0.05, unemployed: 0.04,
  };
  if (state.ind === "manufacturing") profDist.manufacturing = 0.18;
  if (state.ind === "tech") profDist.tech = 0.16;
  if (state.ind === "farming") profDist.farmer = 0.14;
  if (state.ind === "mining") profDist.oil_mining = 0.12;
  if (state.ind === "oil") profDist.oil_mining = 0.14;
  if (state.ind === "services" || state.ind === "finance") profDist.service = 0.24;

  // Normalize (fill remainder with service)
  const baseSum = Object.values(profDist).reduce((a, b) => a + b, 0);
  profDist.service += Math.max(0, 1 - baseSum);

  // Party alignment derived from governor
  const basePartyDist: Record<PartyAlign, number> =
    state.gov === "D"
      ? { progressive: 0.22, liberal: 0.28, moderate: 0.20, conservative: 0.22, libertarian: 0.08 }
      : { progressive: 0.12, liberal: 0.18, moderate: 0.22, conservative: 0.36, libertarian: 0.12 };

  // Wealth split 40/50/10
  const wealthDist: Record<WealthClass, number> = { poor: 0.40, middle: 0.50, upper: 0.10 };

  const wageByProfClass: Record<Profession, Record<WealthClass, number>> = {
    manufacturing: { poor: 38000, middle: 62000, upper: 120000 },
    service:       { poor: 32000, middle: 55000, upper: 140000 },
    farmer:        { poor: 28000, middle: 52000, upper: 180000 },
    oil_mining:    { poor: 52000, middle: 82000, upper: 220000 },
    tech:          { poor: 60000, middle: 110000, upper: 260000 },
    retail:        { poor: 28000, middle: 42000, upper: 90000 },
    healthcare:    { poor: 36000, middle: 72000, upper: 220000 },
    construction:  { poor: 40000, middle: 60000, upper: 130000 },
    unemployed:    { poor: 16000, middle: 22000, upper: 28000 },
  };

  const pops: PopGroup[] = [];
  // Use a reduced matrix: for each profession, create 3 wealth tiers with dominant alignment
  for (const [profStr, profFrac] of Object.entries(profDist)) {
    const prof = profStr as Profession;
    if (profFrac <= 0.001) continue;
    for (const [wStr, wFrac] of Object.entries(wealthDist)) {
      const wealth = wStr as WealthClass;
      const size = Math.round(totalPop * profFrac * wFrac);
      if (size < 1000) continue;

      // Pick alignment representative of group
      let align: PartyAlign;
      if (prof === "tech") align = wealth === "upper" ? "liberal" : "progressive";
      else if (prof === "oil_mining") align = "conservative";
      else if (prof === "farmer") align = "conservative";
      else if (prof === "manufacturing") align = wealth === "poor" ? "moderate" : "moderate";
      else if (prof === "service") align = wealth === "poor" ? "progressive" : "liberal";
      else if (prof === "healthcare") align = "liberal";
      else if (prof === "unemployed") align = "progressive";
      else align = "moderate";

      // Slight state-party bias
      if (state.gov === "R" && align === "progressive") align = "liberal";
      if (state.gov === "R" && align === "liberal") align = "moderate";

      const wage = wageByProfClass[prof][wealth];
      pops.push({
        profession: prof,
        wealth,
        align,
        size,
        wage,
        happiness: 60 + Math.random() * 10,
        productivity: 0.9 + Math.random() * 0.2,
      });
    }
  }
  return pops;
}

export function buildStates(): StateData[] {
  return RAW.map((r) => {
    // Shift grid so minimum row is 0
    const state: StateData = {
      id: r.id,
      name: r.name,
      gridRow: r.r + 2, // shift to make room
      gridCol: r.c,
      population: r.pop * 1_000_000,
      gdpPerCapita: r.gdpPc * 1000,
      governor: r.gov,
      senators: [r.senA, r.senB],
      houseSeats: r.house,
      electoralVotes: r.ec,
      dominantIndustry: r.ind,
      industries: r.industries,
      unemployment: 0.035 + Math.random() * 0.02,
      happiness: 55 + Math.random() * 10,
      approval: 45 + Math.random() * 15,
      crime: 30 + Math.random() * 40,
      costOfLiving: r.gdpPc * 1.2 + Math.random() * 10,   // rough
      emissions: r.ind === "oil" || r.ind === "mining" ? 140 + Math.random() * 40 : 60 + Math.random() * 40,
      pops: [],
      strikeLevel: 0,
      lawsuit: null,
    };
    state.pops = mkPops(r);
    return state;
  });
}

export const GRID_ROWS = 11;
export const GRID_COLS = 13;
