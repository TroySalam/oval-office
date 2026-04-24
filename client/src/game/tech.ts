import type { TechNode } from "./types";

export type TechBranch = "economic" | "political" | "industrial" | "energy" | "science" | "social";

export interface TechNodeExt extends TechNode {
  branch: TechBranch;
  level: number;       // 1..5 within branch chain
  researching?: boolean;
}

export function buildTech(): TechNodeExt[] {
  const t: TechNodeExt[] = [
    // ============ ECONOMIC (10) ============
    { id: "econ_1",  branch: "economic", level: 1, name: "Economic Improvements I", cost: 25,  progress: 0, unlocked: false, bonus: "+10% tax revenue" },
    { id: "econ_2",  branch: "economic", level: 2, name: "Electronic Payments",     cost: 45,  progress: 0, unlocked: false, bonus: "+20% bank/tech tax", prereq: ["econ_1"] },
    { id: "econ_3",  branch: "economic", level: 3, name: "Digital Currency",        cost: 70,  progress: 0, unlocked: false, bonus: "+25% tax, -10% corruption", prereq: ["econ_2"] },
    { id: "econ_4",  branch: "economic", level: 2, name: "Monetary Policy",         cost: 50,  progress: 0, unlocked: false, bonus: "+50% Fed effectiveness", prereq: ["econ_1"] },
    { id: "econ_5",  branch: "economic", level: 3, name: "Supply Chain Opt.",       cost: 60,  progress: 0, unlocked: false, bonus: "+20% factory output", prereq: ["econ_4"] },
    { id: "econ_6",  branch: "economic", level: 4, name: "Automation",              cost: 80,  progress: 0, unlocked: false, bonus: "-30% labor cost, -jobs", prereq: ["econ_5"] },
    { id: "econ_7",  branch: "economic", level: 5, name: "Robotics Industry",       cost: 110, progress: 0, unlocked: false, bonus: "New Robotics Factory type", prereq: ["econ_6"] },
    { id: "econ_8",  branch: "economic", level: 5, name: "AI-driven Manufacturing", cost: 130, progress: 0, unlocked: false, bonus: "+50% factory output", prereq: ["econ_7"] },
    { id: "econ_9",  branch: "economic", level: 4, name: "Smart Grid",              cost: 55,  progress: 0, unlocked: false, bonus: "+30% energy efficiency", prereq: ["econ_5"] },
    { id: "econ_10", branch: "economic", level: 5, name: "Quantum Finance",         cost: 150, progress: 0, unlocked: false, bonus: "+100% stock-market gains", prereq: ["econ_3"] },

    // ============ POLITICAL (6) ============
    { id: "pol_1", branch: "political", level: 1, name: "Political Science",   cost: 20, progress: 0, unlocked: false, bonus: "+0.5 Political Capital / mo" },
    { id: "pol_2", branch: "political", level: 2, name: "Lobbying Reform",     cost: 40, progress: 0, unlocked: false, bonus: "-50% lobby influence", prereq: ["pol_1"] },
    { id: "pol_3", branch: "political", level: 3, name: "Anti-Corruption",     cost: 55, progress: 0, unlocked: false, bonus: "-15% corruption", prereq: ["pol_2"] },
    { id: "pol_4", branch: "political", level: 3, name: "Executive Power",     cost: 60, progress: 0, unlocked: false, bonus: "-10 PC cost per bill", prereq: ["pol_1"] },
    { id: "pol_5", branch: "political", level: 4, name: "Political Cap Boost", cost: 70, progress: 0, unlocked: false, bonus: "+30 PC cap", prereq: ["pol_4"] },
    { id: "pol_6", branch: "political", level: 5, name: "Media Control",       cost: 90, progress: 0, unlocked: false, bonus: "+10 approval permanent", prereq: ["pol_3", "pol_5"] },

    // ============ INDUSTRIAL (10) ============
    { id: "ind_1",  branch: "industrial", level: 1, name: "Metallurgy",             cost: 30,  progress: 0, unlocked: false, bonus: "+15% Steel output" },
    { id: "ind_2",  branch: "industrial", level: 2, name: "Chemical Engineering",   cost: 40,  progress: 0, unlocked: false, bonus: "+15% Fertilizer output", prereq: ["ind_1"] },
    { id: "ind_3",  branch: "industrial", level: 2, name: "Refinery Tech",          cost: 45,  progress: 0, unlocked: false, bonus: "+20% Refinery output", prereq: ["ind_1"] },
    { id: "ind_4",  branch: "industrial", level: 3, name: "Mass Production",        cost: 60,  progress: 0, unlocked: false, bonus: "-25% factory build time", prereq: ["ind_2"] },
    { id: "ind_5",  branch: "industrial", level: 3, name: "Civilian Prod. Boost",   cost: 55,  progress: 0, unlocked: false, bonus: "+30% Consumer Goods", prereq: ["ind_2"] },
    { id: "ind_6",  branch: "industrial", level: 4, name: "Heavy Industry",         cost: 70,  progress: 0, unlocked: false, bonus: "+20% Motor + Steel", prereq: ["ind_4"] },
    { id: "ind_7",  branch: "industrial", level: 4, name: "Aerospace",              cost: 90,  progress: 0, unlocked: false, bonus: "+25% Aircraft output", prereq: ["ind_3"] },
    { id: "ind_8",  branch: "industrial", level: 5, name: "Bioplastics",            cost: 85,  progress: 0, unlocked: false, bonus: "-15% oil consumption", prereq: ["ind_5"] },
    { id: "ind_9",  branch: "industrial", level: 5, name: "Precision Manufacturing",cost: 100, progress: 0, unlocked: false, bonus: "+30% Electronics", prereq: ["ind_6"] },
    { id: "ind_10", branch: "industrial", level: 5, name: "Nanomaterials",          cost: 140, progress: 0, unlocked: false, bonus: "+50% all manufactured", prereq: ["ind_9", "ind_7"] },

    // ============ ENERGY (6) ============
    { id: "eng_1", branch: "energy", level: 1, name: "Combined Cycle",   cost: 30,  progress: 0, unlocked: false, bonus: "+25% Power Plant output" },
    { id: "eng_2", branch: "energy", level: 2, name: "Nuclear Reactors", cost: 70,  progress: 0, unlocked: false, bonus: "Nuclear Power Plant unlocked", prereq: ["eng_1"] },
    { id: "eng_3", branch: "energy", level: 2, name: "Solar",            cost: 40,  progress: 0, unlocked: false, bonus: "+renewable share, -emissions", prereq: ["eng_1"] },
    { id: "eng_4", branch: "energy", level: 3, name: "Wind",             cost: 45,  progress: 0, unlocked: false, bonus: "+renewable share, -emissions", prereq: ["eng_3"] },
    { id: "eng_5", branch: "energy", level: 4, name: "Fusion Core",      cost: 120, progress: 0, unlocked: false, bonus: "Enables Fusion Reactor", prereq: ["eng_2", "eng_4"] },
    { id: "eng_6", branch: "energy", level: 5, name: "Fusion Reactor",   cost: 200, progress: 0, unlocked: false, bonus: "-60% emissions, +cheap power", prereq: ["eng_5"] },

    // ============ SCIENCE (5) ============
    { id: "sci_1", branch: "science", level: 1, name: "Research Bureau",      cost: 20,  progress: 0, unlocked: false, bonus: "+10% R&D efficiency" },
    { id: "sci_2", branch: "science", level: 2, name: "Universities Network", cost: 45,  progress: 0, unlocked: false, bonus: "+20% R&D output", prereq: ["sci_1"] },
    { id: "sci_3", branch: "science", level: 3, name: "National Labs",        cost: 65,  progress: 0, unlocked: false, bonus: "+30% R&D + tech speed", prereq: ["sci_2"] },
    { id: "sci_4", branch: "science", level: 4, name: "DARPA",                cost: 80,  progress: 0, unlocked: false, bonus: "+Breakthrough chance", prereq: ["sci_3"] },
    { id: "sci_5", branch: "science", level: 5, name: "Supercomputers",       cost: 110, progress: 0, unlocked: false, bonus: "+50% R&D points", prereq: ["sci_4"] },

    // ============ SOCIAL (3) ============
    { id: "soc_1", branch: "social", level: 1, name: "Public Health",       cost: 30, progress: 0, unlocked: false, bonus: "+5 happiness all pops" },
    { id: "soc_2", branch: "social", level: 2, name: "Welfare Systems",     cost: 55, progress: 0, unlocked: false, bonus: "-poverty rate", prereq: ["soc_1"] },
    { id: "soc_3", branch: "social", level: 3, name: "Universal Basic Income", cost: 110, progress: 0, unlocked: false, bonus: "-poverty, +approval, +debt", prereq: ["soc_2"] },
  ];
  return t;
}
