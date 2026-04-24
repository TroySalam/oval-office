import type { Bill, GameState } from "./types";

let bid = 0;
const newBillId = () => `bill_${++bid}`;

// Templates with computed support based on party balance
export function getBillTemplates(g: GameState): Bill[] {
  const month = g.month + (g.year - g.startYear) * 12;
  const demShareHouse = g.congress.houseDem / 435;
  const demShareSenate = g.congress.senateDem / 100;

  const D_support = (demBias: number) =>
    Math.round(50 + (demShareHouse - 0.5) * 100 * demBias);
  const D_senateSupport = (demBias: number) =>
    Math.round(50 + (demShareSenate - 0.5) * 100 * demBias);

  return [
    {
      id: newBillId(),
      title: "Corporate Tax Hike (+5%)",
      type: "tax",
      description: "Raise corporate tax rate from 21% to 26% to reduce deficit.",
      politicalCost: 15,
      senateSupport: D_senateSupport(1.0),
      houseSupport: D_support(1.0),
      effects: [
        { label: "Debt -$0.5T (tax revenue)", apply: "tax_revenue", magnitude: 0.5 },
        { label: "GDP -$0.2T (growth drag)", apply: "gdp", magnitude: -0.2 },
        { label: "Approval -2 (upper class)", apply: "approval", magnitude: -2 },
      ],
      status: "draft",
      monthsInVoting: 0,
      createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Middle Class Tax Cut",
      type: "tax",
      description: "10% tax cut for households under $200K income.",
      politicalCost: 10,
      senateSupport: 62,
      houseSupport: 58,
      effects: [
        { label: "Debt +$0.4T", apply: "debt", magnitude: 0.4 },
        { label: "GDP +$0.3T", apply: "gdp", magnitude: 0.3 },
        { label: "Approval +5", apply: "approval", magnitude: 5 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Infrastructure Investment ($1.2T)",
      type: "spending",
      description: "Roads, bridges, broadband, grid modernization.",
      politicalCost: 20,
      senateSupport: D_senateSupport(0.7),
      houseSupport: D_support(0.7),
      effects: [
        { label: "Debt +$1.2T", apply: "debt", magnitude: 1.2 },
        { label: "GDP +$0.8T (long-term)", apply: "gdp", magnitude: 0.8 },
        { label: "Unemployment -0.5%", apply: "unemployment", magnitude: -0.005 },
        { label: "Approval +4", apply: "approval", magnitude: 4 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Universal Childcare Program",
      type: "social",
      description: "Federal funding for childcare for all families under $300K.",
      politicalCost: 25,
      senateSupport: D_senateSupport(1.2),
      houseSupport: D_support(1.2),
      effects: [
        { label: "Debt +$0.6T", apply: "debt", magnitude: 0.6 },
        { label: "GDP +$0.3T (labor force)", apply: "gdp", magnitude: 0.3 },
        { label: "Approval +6", apply: "approval", magnitude: 6 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "China Tariff Act (25% on imports)",
      type: "tariff",
      description: "Broad tariffs on Chinese manufactured goods.",
      politicalCost: 18,
      senateSupport: 58,
      houseSupport: 56,
      effects: [
        { label: "Debt -$0.2T (tariff revenue)", apply: "tax_revenue", magnitude: 0.2 },
        { label: "Inflation +0.8%", apply: "inflation", magnitude: 0.008 },
        { label: "Approval +3", apply: "approval", magnitude: 3 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Deregulation Omnibus",
      type: "regulation",
      description: "Streamline federal regulations on energy, finance, manufacturing.",
      politicalCost: 12,
      senateSupport: D_senateSupport(-1.0),
      houseSupport: D_support(-1.0),
      effects: [
        { label: "GDP +$0.5T", apply: "gdp", magnitude: 0.5 },
        { label: "Emissions +60", apply: "emissions", magnitude: 60 },
        { label: "Approval -1", apply: "approval", magnitude: -1 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Green New Deal Framework",
      type: "social",
      description: "Massive renewable investment, climate adaptation, green jobs.",
      politicalCost: 35,
      senateSupport: D_senateSupport(1.6),
      houseSupport: D_support(1.6),
      effects: [
        { label: "Debt +$2.0T", apply: "debt", magnitude: 2.0 },
        { label: "Emissions -200", apply: "emissions", magnitude: -200 },
        { label: "Renewable share +10%", apply: "renewable", magnitude: 0.1 },
        { label: "Unemployment -0.8%", apply: "unemployment", magnitude: -0.008 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Healthcare Public Option",
      type: "social",
      description: "Create a public health insurance option available to all Americans.",
      politicalCost: 30,
      senateSupport: D_senateSupport(1.3),
      houseSupport: D_support(1.3),
      effects: [
        { label: "Debt +$0.8T", apply: "debt", magnitude: 0.8 },
        { label: "Approval +3", apply: "approval", magnitude: 3 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "CHIPS + R&D Act",
      type: "spending",
      description: "$280B to subsidize domestic semiconductor manufacturing and AI.",
      politicalCost: 15,
      senateSupport: 68,
      houseSupport: 62,
      effects: [
        { label: "Debt +$0.28T", apply: "debt", magnitude: 0.28 },
        { label: "GDP +$0.4T", apply: "gdp", magnitude: 0.4 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
    {
      id: newBillId(),
      title: "Border Security Package",
      type: "spending",
      description: "Enhanced border enforcement + immigration reform.",
      politicalCost: 14,
      senateSupport: 56,
      houseSupport: 52,
      effects: [
        { label: "Debt +$0.15T", apply: "debt", magnitude: 0.15 },
        { label: "Approval +2", apply: "approval", magnitude: 2 },
      ],
      status: "draft", monthsInVoting: 0, createdMonth: month,
    },
  ];
}
