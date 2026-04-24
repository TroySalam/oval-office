import type { GameState, ScenarioId, Budget, DebtState, FederalReserve, WinProgress } from "./types";
import { buildStates } from "./states";
import { buildTrade } from "./trade";
import { buildTech } from "./tech";
import { buildLobbies } from "./lobbying";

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

    tech: buildTech(),
    rAndDProgress: 0,
    projects: [],

    winConditions: WIN_LABELS.map((w) => ({ ...w })),
    gameOver: null,

    macroHistory: [],
  };
}
