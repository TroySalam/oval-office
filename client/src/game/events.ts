import type { GameEvent, GameState } from "./types";

/**
 * Effect types understood by `applyEventEffects` in tick.ts:
 *   gdp, debt, approval, inflation, unemployment, politicalCapital,
 *   rate (fed rate), emissions, stocks, relations_china, tradeBalance,
 *   rAndD, stateUnemp:STATE, stateApproval:STATE
 */

type EventFactory = (g: GameState) => GameEvent | null;

function pickRandomState(g: GameState): string {
  return g.states[Math.floor(Math.random() * g.states.length)].id;
}

let eventCounter = 0;
const nextId = () => `evt_${++eventCounter}`;

export const EVENT_POOL: EventFactory[] = [
  // Housing crash
  (g) => ({
    id: nextId(),
    title: "Housing Market Crash",
    body: "Mortgage defaults are spiking. Home prices down 18% YoY. Banks are wobbling.",
    severity: "crisis",
    stateId: pickRandomState(g),
    month: g.month,
    resolved: false,
    options: [
      { text: "Bailout the banks ($700B)", effects: [{type:"debt",value:0.7},{type:"approval",value:-6},{type:"stocks",value:8},{type:"gdp",value:0.3}] },
      { text: "Let them fail", effects: [{type:"approval",value:-4},{type:"stocks",value:-12},{type:"gdp",value:-0.8},{type:"unemployment",value:0.015}] },
      { text: "Homeowner relief package ($200B)", effects: [{type:"debt",value:0.2},{type:"approval",value:4},{type:"gdp",value:0.1}] },
    ],
  }),
  // Pandemic
  (g) => ({
    id: nextId(),
    title: "Global Pandemic Surges",
    body: "A novel pathogen is sweeping the nation. Hospitals overwhelmed, economy locking down.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "Full lockdown + stimulus ($2T)", effects: [{type:"debt",value:2.0},{type:"gdp",value:-1.5},{type:"approval",value:-2},{type:"unemployment",value:0.03}] },
      { text: "Targeted restrictions + checks ($900B)", effects: [{type:"debt",value:0.9},{type:"gdp",value:-0.6},{type:"approval",value:3},{type:"unemployment",value:0.015}] },
      { text: "Keep economy open", effects: [{type:"approval",value:-8},{type:"gdp",value:-0.2},{type:"stocks",value:-4}] },
    ],
  }),
  // Energy crisis
  (g) => ({
    id: nextId(),
    title: "Energy Crisis",
    body: "A supply shock in global oil markets. Gas prices up 45%. Consumers outraged.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "Release Strategic Petroleum Reserve", effects: [{type:"approval",value:3},{type:"inflation",value:-0.004}] },
      { text: "Accelerate renewable investment ($150B)", effects: [{type:"debt",value:0.15},{type:"approval",value:2},{type:"rAndD",value:10},{type:"emissions",value:-80}] },
      { text: "Fracking waiver + pipelines", effects: [{type:"emissions",value:40},{type:"approval",value:-2},{type:"gdp",value:0.2}] },
    ],
  }),
  // Banking collapse
  (g) => ({
    id: nextId(),
    title: "Major Bank Collapse (SVB-style)",
    body: "A top-20 bank has failed on unrealized bond losses. Depositors are panicking.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "FDIC guarantees all deposits", effects: [{type:"debt",value:0.1},{type:"approval",value:2},{type:"stocks",value:4}] },
      { text: "Fed emergency lending facility", effects: [{type:"rate",value:-0.0025},{type:"stocks",value:2}] },
      { text: "Force-sell to larger bank", effects: [{type:"approval",value:-1},{type:"stocks",value:-2}] },
    ],
  }),
  // Cyberattack
  (g) => ({
    id: nextId(),
    title: "Cyberattack on Power Grid",
    body: `A state-sponsored attack has knocked ${g.states[Math.floor(Math.random()*g.states.length)].name}'s grid offline.`,
    severity: "warn",
    stateId: pickRandomState(g),
    month: g.month,
    resolved: false,
    options: [
      { text: "Massive cyber defense fund ($80B)", effects: [{type:"debt",value:0.08},{type:"approval",value:3}] },
      { text: "Retaliate with sanctions", effects: [{type:"relations_china",value:-15},{type:"tradeBalance",value:-0.1}] },
      { text: "Downplay the attack", effects: [{type:"approval",value:-4}] },
    ],
  }),
  // Port strike
  (g) => ({
    id: nextId(),
    title: "Port Workers Strike",
    body: "Longshoremen at West Coast ports walk off the job. Supply chains are seizing up.",
    severity: "warn",
    stateId: "CA",
    month: g.month,
    resolved: false,
    options: [
      { text: "Invoke Taft-Hartley to end strike", effects: [{type:"approval",value:-3},{type:"gdp",value:0.2},{type:"stocks",value:3}] },
      { text: "Mediate with wage concessions", effects: [{type:"approval",value:2},{type:"inflation",value:0.003}] },
      { text: "Let it play out", effects: [{type:"gdp",value:-0.4},{type:"stocks",value:-5},{type:"inflation",value:0.005}] },
    ],
  }),
  // Hurricane
  (g) => ({
    id: nextId(),
    title: "Category 5 Hurricane Hits Gulf",
    body: "Devastating hurricane strikes Florida and Louisiana. Damages estimated at $120B.",
    severity: "crisis",
    stateId: "FL",
    month: g.month,
    resolved: false,
    options: [
      { text: "Full federal disaster relief ($120B)", effects: [{type:"debt",value:0.12},{type:"approval",value:5}] },
      { text: "Standard FEMA response", effects: [{type:"debt",value:0.03},{type:"approval",value:-2},{type:"stateApproval:FL",value:-15}] },
      { text: "Push costs to states", effects: [{type:"approval",value:-8},{type:"stateApproval:FL",value:-30}] },
    ],
  }),
  // Tech bubble
  (g) => ({
    id: nextId(),
    title: "Tech Stocks Bubble Pops",
    body: "Nasdaq down 22% in 3 weeks as AI valuations collapse.",
    severity: "warn",
    month: g.month,
    resolved: false,
    options: [
      { text: "Emergency Fed liquidity", effects: [{type:"stocks",value:6},{type:"inflation",value:0.003}] },
      { text: "New tech antitrust investigation", effects: [{type:"approval",value:2},{type:"stocks",value:-3}] },
      { text: "Do nothing — market must correct", effects: [{type:"gdp",value:-0.3},{type:"stocks",value:-5}] },
    ],
  }),
  // Trade war
  (g) => ({
    id: nextId(),
    title: "China Retaliates with 25% Tariffs",
    body: "Beijing has slapped punitive tariffs on US soybeans, aerospace, chips.",
    severity: "warn",
    month: g.month,
    resolved: false,
    options: [
      { text: "Escalate — 35% tariffs on Chinese goods", effects: [{type:"relations_china",value:-20},{type:"tradeBalance",value:-0.2},{type:"approval",value:3}] },
      { text: "Seek WTO resolution", effects: [{type:"approval",value:-2},{type:"tradeBalance",value:-0.05}] },
      { text: "Quiet diplomacy", effects: [{type:"relations_china",value:+5},{type:"approval",value:-4}] },
    ],
  }),
  // Corporate scandal
  (g) => ({
    id: nextId(),
    title: "Enron-style Corporate Fraud Exposed",
    body: "A Fortune 100 firm cooked its books. Accountants and lawyers indicted.",
    severity: "info",
    month: g.month,
    resolved: false,
    options: [
      { text: "Sweeping corporate reform law", effects: [{type:"approval",value:4},{type:"stocks",value:-3},{type:"politicalCapital",value:-10}] },
      { text: "DOJ prosecutions only", effects: [{type:"approval",value:1}] },
      { text: "Blame the individuals", effects: [{type:"approval",value:-3}] },
    ],
  }),
  // Pension crisis
  (g) => ({
    id: nextId(),
    title: "State Pension Fund Near Insolvency",
    body: `Public pensions in ${g.states[Math.floor(Math.random()*g.states.length)].name} face a $90B shortfall.`,
    severity: "warn",
    stateId: pickRandomState(g),
    month: g.month,
    resolved: false,
    options: [
      { text: "Federal bailout ($90B)", effects: [{type:"debt",value:0.09},{type:"approval",value:3}] },
      { text: "Restructure benefits", effects: [{type:"approval",value:-6}] },
      { text: "Let state default", effects: [{type:"approval",value:-10},{type:"stocks",value:-4}] },
    ],
  }),
  // Immigration surge
  (g) => ({
    id: nextId(),
    title: "Immigration Surge at Border",
    body: "400,000 asylum seekers crossed last month. Border states demand action.",
    severity: "warn",
    stateId: "TX",
    month: g.month,
    resolved: false,
    options: [
      { text: "Deploy National Guard", effects: [{type:"approval",value:2},{type:"politicalCapital",value:-5}] },
      { text: "Expand legal pathways", effects: [{type:"approval",value:-4},{type:"gdp",value:0.2}] },
      { text: "Mass deportations", effects: [{type:"approval",value:3},{type:"gdp",value:-0.3},{type:"politicalCapital",value:-8}] },
    ],
  }),
  // Labor strike wave
  (g) => ({
    id: nextId(),
    title: "Nationwide Auto Workers Strike",
    body: "UAW has called strikes at all Big Three plants.",
    severity: "warn",
    stateId: "MI",
    month: g.month,
    resolved: false,
    options: [
      { text: "Back workers publicly", effects: [{type:"approval",value:3},{type:"stocks",value:-3}] },
      { text: "Push mediation", effects: [{type:"approval",value:1}] },
      { text: "Back the companies", effects: [{type:"approval",value:-5},{type:"stocks",value:+3}] },
    ],
  }),
  // Debt ceiling
  (g) => ({
    id: nextId(),
    title: "Debt Ceiling Showdown",
    body: "Congress is deadlocked. Default in 18 days.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "Cut a deal with Speaker (spending cuts)", effects: [{type:"approval",value:-3},{type:"politicalCapital",value:-15},{type:"debt",value:-0.3}] },
      { text: "Invoke 14th Amendment", effects: [{type:"approval",value:-6},{type:"stocks",value:-5}] },
      { text: "Let default happen", effects: [{type:"stocks",value:-20},{type:"gdp",value:-1.2},{type:"approval",value:-15}] },
    ],
  }),
  // Oil shock
  (g) => ({
    id: nextId(),
    title: "Oil Price Shock — $140/barrel",
    body: "Middle East conflict has sent oil soaring. Pump prices at record highs.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "Suspend federal gas tax", effects: [{type:"approval",value:5},{type:"debt",value:0.02},{type:"inflation",value:-0.003}] },
      { text: "Open drilling on federal land", effects: [{type:"approval",value:2},{type:"emissions",value:100}] },
      { text: "Push EV rebates ($60B)", effects: [{type:"debt",value:0.06},{type:"emissions",value:-50},{type:"approval",value:-2}] },
    ],
  }),
  // Drought
  (g) => ({
    id: nextId(),
    title: "Agricultural Drought in Midwest",
    body: "Corn and wheat belts facing worst drought in 50 years.",
    severity: "warn",
    stateId: "IA",
    month: g.month,
    resolved: false,
    options: [
      { text: "Farm subsidies ($40B)", effects: [{type:"debt",value:0.04},{type:"approval",value:2}] },
      { text: "Food imports (drop tariffs)", effects: [{type:"tradeBalance",value:-0.1},{type:"inflation",value:-0.002}] },
      { text: "Market forces only", effects: [{type:"inflation",value:0.008},{type:"approval",value:-4}] },
    ],
  }),
  // Taiwan
  (g) => ({
    id: nextId(),
    title: "China Blockades Taiwan",
    body: "PLA Navy has encircled Taiwan. Chip supply chain in jeopardy.",
    severity: "crisis",
    month: g.month,
    resolved: false,
    options: [
      { text: "Freedom of Navigation operation", effects: [{type:"relations_china",value:-30},{type:"stocks",value:-6},{type:"approval",value:4}] },
      { text: "Massive chip subsidies ($280B)", effects: [{type:"debt",value:0.28},{type:"rAndD",value:20}] },
      { text: "Strategic silence", effects: [{type:"approval",value:-6},{type:"relations_china",value:-5}] },
    ],
  }),
  // Supreme Court ruling
  (g) => ({
    id: nextId(),
    title: "Supreme Court Strikes Down Key Agency",
    body: "SCOTUS has invalidated major regulatory authority. Markets confused.",
    severity: "warn",
    month: g.month,
    resolved: false,
    options: [
      { text: "Push new legislation through Congress", effects: [{type:"politicalCapital",value:-20},{type:"approval",value:-2}] },
      { text: "Executive workaround", effects: [{type:"approval",value:-4}] },
      { text: "Accept ruling", effects: [{type:"stocks",value:3},{type:"approval",value:-1}] },
    ],
  }),
  // Wildfire
  (g) => ({
    id: nextId(),
    title: "Massive Wildfire in the West",
    body: "5 million acres have burned. Thousands displaced.",
    severity: "warn",
    stateId: "CA",
    month: g.month,
    resolved: false,
    options: [
      { text: "Emergency federal aid ($60B)", effects: [{type:"debt",value:0.06},{type:"approval",value:3}] },
      { text: "Climate adaptation package ($150B)", effects: [{type:"debt",value:0.15},{type:"emissions",value:-40},{type:"approval",value:2}] },
      { text: "Standard response", effects: [{type:"stateApproval:CA",value:-12}] },
    ],
  }),
  // Cyber sanctions
  (g) => ({
    id: nextId(),
    title: "Russia/Iran Sanctions Escalate",
    body: "Allies want tougher sanctions. Some want carve-outs.",
    severity: "info",
    month: g.month,
    resolved: false,
    options: [
      { text: "Harshest sanctions package", effects: [{type:"approval",value:3},{type:"inflation",value:0.003}] },
      { text: "Targeted sanctions", effects: [{type:"approval",value:1}] },
      { text: "Withdraw for negotiations", effects: [{type:"approval",value:-4}] },
    ],
  }),
];

export function maybeFireEvent(g: GameState, chance = 0.22): GameEvent | null {
  if (Math.random() > chance) return null;
  const factory = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
  return factory(g);
}
