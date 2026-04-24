// Game State Types — single source of truth

export type Party = "D" | "R" | "I";
export type PartyAlign = "progressive" | "liberal" | "moderate" | "conservative" | "libertarian";
export type WealthClass = "poor" | "middle" | "upper";
export type Profession =
  | "manufacturing"
  | "service"
  | "farmer"
  | "oil_mining"
  | "tech"
  | "retail"
  | "healthcare"
  | "construction"
  | "unemployed";

export type IndustryType = "manufacturing" | "tech" | "farming" | "mining" | "oil" | "services" | "finance" | "retail";

export type MapMode =
  | "political"
  | "economic"
  | "employment"
  | "happiness"
  | "cost_of_living"
  | "industry"
  | "trade_flow"
  | "crime"
  | "approval"
  | "emissions"
  | "factories"
  | "resources";

export type ScenarioId = "2008" | "2020" | "2024" | "2030";

export interface PopGroup {
  profession: Profession;
  wealth: WealthClass;
  align: PartyAlign;
  size: number;         // number of people
  wage: number;         // annual $/person
  happiness: number;    // 0..100
  productivity: number; // 0..1.3
}

export interface StateData {
  id: string;         // two-letter code
  name: string;
  gridRow: number;
  gridCol: number;
  population: number;
  gdpPerCapita: number;
  governor: Party;
  senators: [Party, Party];
  houseSeats: number;
  electoralVotes: number;
  dominantIndustry: IndustryType;
  industries: IndustryType[];
  unemployment: number;  // 0..1
  happiness: number;     // 0..100 avg
  approval: number;      // 0..100 for president
  crime: number;         // 0..100
  costOfLiving: number;  // index, 100 = national avg
  emissions: number;     // relative emissions 0..200
  pops: PopGroup[];
  lawsuit?: { bill: string; filedMonth: number } | null;
  strikeLevel: number;   // 0..100
}

export interface FederalReserve {
  interestRate: number;      // 0..0.10  (5.25% => 0.0525)
  targetRate: number;        // intended
  moneySupply: number;       // M2 in trillions
  qeThisMonth: number;       // QE injections
}

export interface DebtState {
  totalDebt: number;         // $ trillions
  yearlyDeficit: number;     // $ trillions/year (projected)
  creditRating: "AAA" | "AA+" | "AA" | "A" | "BBB" | "JUNK";
  bondYield10y: number;      // 0..0.20
  interestExpense: number;   // yearly $ trillions
}

export interface Budget {
  // as percentages of total budget (must sum roughly to 1.0)
  defense: number;
  healthcare: number;
  education: number;
  infrastructure: number;
  socialSecurity: number;
  rAndD: number;
  other: number;
  // interest calculated automatically
  totalSpending: number;     // $ trillions/year
}

export type GoodId =
  | "oil" | "natural_gas" | "coal" | "corn" | "wheat" | "soybeans" | "beef" | "lumber"
  | "steel" | "microchips" | "automobiles" | "pharmaceuticals" | "software" | "electronics"
  | "textiles" | "lithium" | "rare_earths" | "aerospace" | "weapons" | "agri_equipment";

export interface Good {
  id: GoodId;
  name: string;
  basePrice: number;
  category: "energy" | "agri" | "industrial" | "consumer" | "tech" | "defense";
  supply: number;
  demand: number;
  currentPrice: number;
}

export type Partner = "china" | "eu" | "mexico" | "canada" | "japan" | "india" | "brazil" | "middle_east";

export interface TradeState {
  goods: Record<GoodId, Good>;
  tariffs: Record<Partner, number>; // 0..1
  categoryTariffs: Partial<Record<Good["category"], number>>;
  relations: Record<Partner, number>; // 0..100
  tradeBalance: number; // $ trillions / year
}

export interface TradeDeal {
  id: string;
  partner: Partner;
  resource: string;       // ResourceId from industry.ts
  direction: "sell" | "buy";
  quantityPerMonth: number;
  durationMonths: number;
  monthsRemaining: number;
  pricePerUnit: number;
}

export interface Bill {
  id: string;
  title: string;
  type: "tax" | "spending" | "tariff" | "regulation" | "social";
  description: string;
  politicalCost: number;  // political capital to propose
  senateSupport: number;  // derived projection 0..100
  houseSupport: number;
  effects: BillEffect[];
  status: "draft" | "voting" | "passed" | "failed" | "filibustered";
  monthsInVoting: number;
  createdMonth: number;
}

export interface BillEffect {
  label: string;
  apply: string;     // tag — simulation reads tags
  magnitude: number;
}

export interface Congress {
  houseDem: number;   // total 435
  houseRep: number;
  senateDem: number;  // total 100
  senateRep: number;
  activeBills: Bill[];
  passedBills: Bill[];
  failedBills: Bill[];
}

export interface GameEventOption {
  text: string;
  tooltip?: string;
  effects: Array<{
    type: string;     // e.g., "gdp", "approval", "debt", "inflation", "politicalCapital"
    value: number;
  }>;
}

export interface GameEvent {
  id: string;
  title: string;
  body: string;
  severity: "info" | "warn" | "crisis";
  stateId?: string; // which state it flares on
  month: number;    // month fired
  options: GameEventOption[];
  resolved: boolean;
}

export interface MediaHeadline {
  id: string;
  outlet: "Fox" | "MSNBC" | "NYT" | "WSJ" | "Reuters";
  text: string;
  tone: "pos" | "neg" | "neutral";
  month: number;
}

export interface LobbyGroup {
  id: string;
  name: string;
  favor: number; // -100..100
  money: number; // cash donated
}

export interface TechNode {
  id: string;
  name: string;
  cost: number;  // R&D $B needed
  progress: number;  // 0..cost
  unlocked: boolean;
  bonus: string;
  prereq?: string[];
}

export interface CabinetSlot {
  role: "treasury" | "fed_chair" | "commerce" | "labor" | "state";
  name: string;
  bonus: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  cost: number;       // total $B
  progress: number;   // 0..cost
  monthsRemaining: number;
  active: boolean;
  bonus: string;
}

export type WinConditionId =
  | "hegemony"
  | "full_employment"
  | "zero_poverty"
  | "balanced_budget"
  | "tech_supremacy"
  | "green_transition"
  | "debt_hawk";

export interface WinProgress {
  id: WinConditionId;
  label: string;
  progress: number; // 0..1
  achieved: boolean;
  monthAchieved?: number;
}

export interface StockIndex {
  name: "DOW" | "SP500" | "NASDAQ";
  value: number;
  change: number;
}

export interface GameState {
  // time
  scenario: ScenarioId;
  year: number;
  month: number;       // 1..12
  startYear: number;
  paused: boolean;
  speed: 1 | 2 | 5;

  // macro
  gdp: number;              // $ trillions
  gdpPrev: number;
  gdpGrowth: number;        // yearly
  inflation: number;        // yearly
  unemployment: number;     // 0..1
  population: number;
  povertyRate: number;
  gini: number;             // 0..1
  emissions: number;        // MT CO2
  renewableShare: number;   // 0..1

  // entities
  states: StateData[];
  fed: FederalReserve;
  debt: DebtState;
  budget: Budget;
  trade: TradeState;
  congress: Congress;

  // politics
  approval: number;            // 0..100
  approvalByClass: Record<WealthClass, number>;
  politicalCapital: number;    // 0..100
  cabinet: CabinetSlot[];
  lobby: LobbyGroup[];

  // events & feed
  activeEvents: GameEvent[];   // unresolved
  eventLog: GameEvent[];       // resolved
  headlines: MediaHeadline[];  // last ~40
  tickLog: string[];           // last ~50 lines
  stocks: StockIndex[];
  stockHistory: Array<{ month: number; sp500: number; dow: number; nasdaq: number }>;

  // tech & projects
  tech: TechNode[];
  rAndDProgress: number;  // global R&D pool this month
  researchQueue: string[]; // tech ids being researched (max 3)
  projects: Project[];

  // RoN-style industry
  factories: import("./industry").FactoryInstance[];
  stockpile: import("./industry").Stockpile;
  stockpileDelta: import("./industry").Stockpile; // last-tick delta per resource
  resourcePrices: Record<string, number>;          // current unit price
  cash: number;                                    // $M liquid (used for factory builds, market ops)

  // Global trade deals & partner stockpiles
  partnerStockpile: Record<Partner, Partial<Record<string, number>>>;
  tradeDeals: TradeDeal[];

  // win/loss
  winConditions: WinProgress[];
  gameOver: null | { outcome: "victory" | "defeat" | "retired"; reason: string };

  // series for graphs
  macroHistory: Array<{
    month: number; gdp: number; inflation: number; unemployment: number;
    debt: number; approval: number; interestRate: number;
  }>;
}
