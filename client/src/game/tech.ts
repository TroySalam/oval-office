import type { TechNode } from "./types";

export function buildTech(): TechNode[] {
  return [
    { id: "ai",          name: "AI Breakthrough",      cost: 50,  progress: 0, unlocked: false, bonus: "+3% productivity all tech pops" },
    { id: "fusion",      name: "Fusion Energy",        cost: 120, progress: 0, unlocked: false, bonus: "-40% energy costs, -60% emissions" },
    { id: "quantum",     name: "Quantum Computing",    cost: 100, progress: 0, unlocked: false, bonus: "+2% GDP permanent", prereq: ["ai"] },
    { id: "biotech",     name: "Biotech",              cost: 60,  progress: 0, unlocked: false, bonus: "+healthcare pop wages, -mortality" },
    { id: "robotics",    name: "Advanced Robotics",    cost: 45,  progress: 0, unlocked: false, bonus: "+5% manufacturing productivity" },
    { id: "smart_grid",  name: "Smart Grid",           cost: 35,  progress: 0, unlocked: false, bonus: "-15% energy costs" },
    { id: "sixg",        name: "6G Networks",          cost: 55,  progress: 0, unlocked: false, bonus: "+2% tech GDP, +5 innovation" },
    { id: "space",       name: "Commercial Space",     cost: 70,  progress: 0, unlocked: false, bonus: "+aerospace exports, prestige" },
  ];
}
