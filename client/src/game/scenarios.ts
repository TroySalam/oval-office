import type { GameState, ScenarioId, Budget, DebtState, FederalReserve, WinProgress, Partner } from "./types";
import { buildStates } from "./states";
import { buildTrade, PARTNER_RESOURCES } from "./trade";
import { buildTech } from "./tech";
import { buildLobbies } from "./lobbying";
import { emptyStockpile, computeAllPrices, ALL_RESOURCES, FACTORY_RECIPES, type FactoryInstance, type FactoryType } from "./industry";
import { CITIES_BY_STATE } from "@/data/cities";

function pickCity(state: string, nameMatch?: string) {
  const pool = CITIES_BY_STATE[state] || [];
  if (nameMatch) {
    const m = pool.find((c) => c.name.toLowerCase().startsWith(nameMatch.toLowerCase()));
    if (m) return m;
  }
  return pool[0];
}

// Pre-placed factories for the starting 2024 scenario (25 across states).
const PRE_BUILT: Array<{ state: string; city?: string; type: FactoryType }> = [
  // TX — oil heartland + electronics + aircraft
  { state: "TX", city: "Houston", type: "refinery" },
  { state: "TX", city: "Houston", type: "refinery" },
  { state: "TX", city: "Houston", type: "refinery" },
  { state: "TX", city: "Houston", type: "munitions" },
  { state: "TX", city: "Austin",  type: "electronics" },
  { state: "TX", city: "Dallas",  type: "aircraft" },
  // CA
  { state: "CA", city: "San Francisco", type: "electronics" },
  { state: "CA", city: "San Jose",      type: "electronics" },
  { state: "CA", city: "Los Angeles",   type: "civilian" },
  { state: "CA", city: "Los Angeles",   type: "aircraft" },
  // OH — rust belt
  { state: "OH", city: "Cleveland", type: "steel" },
  { state: "OH", city: "Cleveland", type: "steel" },
  { state: "OH", city: "Columbus",  type: "motor" },
  // MI
  { state: "MI", city: "Detroit", type: "motor" },
  { state: "MI", city: "Detroit", type: "motor" },
  { state: "MI", city: "Grand Rapids", type: "steel" },
  // PA
  { state: "PA", city: "Pittsburgh", type: "steel" },
  { state: "PA", city: "Philadelphia", type: "munitions" },
  // WA
  { state: "WA", city: "Seattle", type: "aircraft" },
  { state: "WA", city: "Seattle", type: "electronics" },
  // FL
  { state: "FL", city: "Tampa",        type: "fertilizer" },
  { state: "FL", city: "Jacksonville", type: "civilian" },
  // NY
  { state: "NY", city: "New York", type: "electronics" },
  { state: "NY", city: "New York", type: "civilian" },
  // IL
  { state: "IL", city: "Chicago", type: "steel" },
  { state: "IL", city: "Chicago", type: "motor" },
  // GA
  { state: "GA", city: "Atlanta", type: "civilian" },
  { state: "GA", city: "Atlanta", type: "aircraft" },
];

function buildInitialFactories(): FactoryInstance[] {
  return PRE_BUILT.map((p, i) => {
    const c = pickCity(p.state, p.city);
    if (!c) return null;
    return {
      id: `f-${i}-${p.state}-${p.type}`,
      type: p.type,
      cityId: c.id,
      state: p.state,
      status: "active" as const,
      monthsRemaining: 0,
      productivity: 1,
    };
  }).filter(Boolean) as FactoryInstance[];
}

function makeBudget(year: number): Budget {
  return {
    defense: 0.13,
    healthcare: 0.24,
    education: 0.03,
    infrastructure: 0.03,
    socialSecurity: 0.22,
    rAndD: 0.02,
    other: 0.15,
    totalSpending: year >= 2024 ? 6.8 : year >= 2020 ? 6.5 : 3.5,
  };
}

function makeFed(year: number): FederalReserve {
  if (year === 2008) return { interestRate: 0.05, targetRate: 0.05, moneySupply: 8.0, qeThisMonth: 0 };
  if (year === 2020) return { interestRate: 0.005, targetRate: 0.005, moneySupply: 16, qeThisMonth: 0 };
  if (year === 2024) return { interestRate: 0.0525, targetRate: 0.0525, moneySupply: 21, qeThisMonth: 0 };
  return { interestRate: 0.035, targetRate: 0.035, moneySupply: 24, qeThisMonth: 0 };
}

function makeDebt(year: number): DebtState {
  const debt =
    year === 2008 ? 10 :
    year === 2020 ? 23 :
    year === 2024 ? 35 : 42;
  return {
    totalDebt: debt,
    yearlyDeficit: year === 2020 ? 3.1 : year === 2024 ? 1.8 : 1.0,
    creditRating: debt > 42 ? "AA+" : debt > 30 ? "AAA" : "AAA",
    bondYield10y: year === 2008 ? 0.035 : year === 2020 ? 0.008 : year === 2024 ? 0.045 : 0.038,
    interestExpense: debt * 0.038,
  };
}

const WIN_LABELS: WinProgress[] = [
  { id: "hegemony",        label: "Economic Hegemony (USD reserve 10yr)", progress: 0, achieved: false },
  { id: "full_employment", label: "Full Employment (<3% for 5 years)",    progress: 0, achieved: false },
  { id: "zero_poverty",    label: "Zero Poverty (<1%)",                    progress: 0, achieved: false },
  { id: "balanced_budget", label: "Balanced Budget (3 years no deficit)",  progress: 0, achieved: false },
  { id: "tech_supremacy",  label: "Tech Supremacy (all techs unlocked)",   progress: 0, achieved: false },
  { id: "green_transition",label: "Green Transition (80% renewable)",      progress: 0, achieved: false },
  { id: "debt_hawk",       label: "Debt Hawk (<50% debt-to-GDP)",          progress: 0, achieved: false },
];

export function createInitialState(scenario: ScenarioId): GameState {
  const startYear = parseInt(scenario);
  const states = buildStates();
  const trade = buildTrade();
  const fed = makeFed(startYear);
  const debt = makeDebt(startYear);
  const budget = makeBudget(startYear);

  // Scenario-specific starting values
  const macro = {
    gdp: scenario === "2008" ? 14.7 : scenario === "2020" ? 20.5 : scenario === "2024" ? 27.0 : 30.5,
    inflation: scenario === "2008" ? 0.038 : scenario === "2020" ? 0.012 : scenario === "2024" ? 0.032 : 0.022,
    unemployment: scenario === "2008" ? 0.055 : scenario === "2020" ? 0.135 : scenario === "2024" ? 0.041 : 0.045,
    approval: scenario === "2008" ? 32 : scenario === "2020" ? 45 : scenario === "2024" ? 42 : 50,
  };

  // Scenario modifiers to state pops
  if (scenario === "2008") {
    states.forEach((s) => {
      s.unemployment = 0.055 + Math.random() * 0.03;
      s.happiness = 40 + Math.random() * 10;
    });
  }
  if (scenario === "2020") {
    states.forEach((s) => {
      s.unemployment = 0.12 + Math.random() * 0.05;
      s.happiness = 35 + Math.random() * 10;
    });
  }

  const population = states.reduce((a, s) => a + s.population, 0);

  return {
    scenario,
    year: startYear,
    month: 1,
    startYear,
    paused: true,
    speed: 1,

    gdp: macro.gdp,
    gdpPrev: macro.gdp,
    gdpGrowth: 0.02,
    inflation: macro.inflation,
    unemployment: macro.unemployment,
    population,
    povertyRate: 0.115,
    gini: 0.41,
    emissions: 5000,
    renewableShare: scenario === "2024" ? 0.22 : scenario === "2020" ? 0.18 : 0.12,

    states,
    fed,
    debt,
    budget,
    trade,
    congress: {
      houseDem: 222,
      houseRep: 213,
      senateDem: 51,
      senateRep: 49,
      activeBills: [],
      passedBills: [],
      failedBills: [],
    },

    approval: macro.approval,
    approvalByClass: { poor: macro.approval - 8, middle: macro.approval, upper: macro.approval + 10 },
    politicalCapital: 40,
    cabinet: [
      { role: "treasury", name: "J. Yellen", bonus: "+0.2% GDP growth" },
      { role: "fed_chair", name: "J. Powell", bonus: "Smoother rate changes" },
      { role: "commerce", name: "G. Raimondo", bonus: "-5% tariff backlash" },
    ],
    lobby: buildLobbies(),

    activeEvents: [],
    eventLog: [],
    headlines: [
      { id: "h0", outlet: "Reuters", text: `${startYear} economic briefing: you have taken office.`, tone: "neutral", month: 0 },
    ],
    tickLog: [`Game started — ${scenario} scenario.`],
    stocks: [
      { name: "DOW",    value: scenario === "2008" ? 11000 : scenario === "2020" ? 24000 : 38000, change: 0 },
      { name: "SP500",  value: scenario === "2008" ? 1200  : scenario === "2020" ? 2800  : 5100, change: 0 },
      { name: "NASDAQ", value: scenario === "2008" ? 2300  : scenario === "2020" ? 9000  : 16000, change: 0 },
    ],
    stockHistory: [],

    tech: buildTech() as any,
    rAndDProgress: 0,
    researchQueue: [],
    projects: [],

    // ---- Industry ----
    factories: buildInitialFactories(),
    stockpile: (() => {
      const sp = emptyStockpile();
      // moderate starting reserves
      sp.iron = 200; sp.coal = 300; sp.oil = 250; sp.copper = 120; sp.gold = 30;
      sp.phosphate = 150; sp.aluminum = 120; sp.titanium = 40; sp.tungsten = 30; sp.uranium = 25;
      sp.steel = 180; sp.motor_parts = 100; sp.electronics = 220; sp.fertilizer = 120;
      sp.aircraft_parts = 30; sp.consumer_goods = 400; sp.refined_fuel = 200;
      sp.munitions = 80; sp.enriched_uranium = 5; sp.electricity = 400;
      return sp;
    })(),
    stockpileDelta: emptyStockpile(),
    resourcePrices: (() => {
      const sp = emptyStockpile();
      Object.assign(sp, { iron: 200, coal: 300, oil: 250, copper: 120, gold: 30,
        phosphate: 150, aluminum: 120, titanium: 40, tungsten: 30, uranium: 25,
        steel: 180, motor_parts: 100, electronics: 220, fertilizer: 120,
        aircraft_parts: 30, consumer_goods: 400, refined_fuel: 200,
        munitions: 80, enriched_uranium: 5, electricity: 400 });
      return computeAllPrices(sp);
    })(),
    cash: 600,  // $M seed cash for building
    partnerStockpile: (() => {
      const out: Record<Partner, Partial<Record<string, number>>> = {} as any;
      (Object.keys(PARTNER_RESOURCES) as Partner[]).forEach((p) => {
        out[p] = { ...PARTNER_RESOURCES[p] };
      });
      return out;
    })(),
    tradeDeals: [],

    winConditions: WIN_LABELS.map((w) => ({ ...w })),
    gameOver: null,

    macroHistory: [],
  };
}
