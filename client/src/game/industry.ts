// Factory & resource economy — RoN style.
// 10 natural + 10 manufactured resources, factory recipes, pricing.

import type { NaturalResource } from "@/data/state-resources";

export type ManufacturedResource =
  | "steel" | "motor_parts" | "electronics" | "fertilizer"
  | "aircraft_parts" | "consumer_goods" | "refined_fuel"
  | "munitions" | "enriched_uranium" | "electricity";

export type ResourceId = NaturalResource | ManufacturedResource;

export const ALL_RESOURCES: ResourceId[] = [
  // naturals
  "iron","coal","oil","copper","gold","tungsten","phosphate","titanium","aluminum","uranium",
  // manufactured
  "steel","motor_parts","electronics","fertilizer","aircraft_parts",
  "consumer_goods","refined_fuel","munitions","enriched_uranium","electricity",
];

export const NATURAL_IDS: ResourceId[] = [
  "iron","coal","oil","copper","gold","tungsten","phosphate","titanium","aluminum","uranium",
];
export const MANUFACTURED_IDS: ResourceId[] = [
  "steel","motor_parts","electronics","fertilizer","aircraft_parts",
  "consumer_goods","refined_fuel","munitions","enriched_uranium","electricity",
];

export const RESOURCE_META: Record<ResourceId, {
  name: string;
  icon: string;       // emoji or glyph
  basePrice: number;  // $/unit
  natural: boolean;
}> = {
  iron:           { name: "Iron",             icon: "Fe",  basePrice: 120,  natural: true },
  coal:           { name: "Coal",             icon: "C",   basePrice: 60,   natural: true },
  oil:            { name: "Oil",              icon: "Oil", basePrice: 80,   natural: true },
  copper:         { name: "Copper",           icon: "Cu",  basePrice: 250,  natural: true },
  gold:           { name: "Gold",             icon: "Au",  basePrice: 2000, natural: true },
  tungsten:       { name: "Tungsten",         icon: "W",   basePrice: 500,  natural: true },
  phosphate:      { name: "Phosphate",        icon: "P",   basePrice: 40,   natural: true },
  titanium:       { name: "Titanium",         icon: "Ti",  basePrice: 800,  natural: true },
  aluminum:       { name: "Aluminum",         icon: "Al",  basePrice: 220,  natural: true },
  uranium:        { name: "Uranium",          icon: "U",   basePrice: 1400, natural: true },
  steel:          { name: "Steel",            icon: "St",  basePrice: 900,  natural: false },
  motor_parts:    { name: "Motor Parts",      icon: "⚙",  basePrice: 600,  natural: false },
  electronics:    { name: "Electronics",      icon: "IC",  basePrice: 80,   natural: false },
  fertilizer:     { name: "Fertilizer",       icon: "🌾", basePrice: 45,   natural: false },
  aircraft_parts: { name: "Aircraft Parts",   icon: "✈",  basePrice: 2500, natural: false },
  consumer_goods: { name: "Consumer Goods",   icon: "📦", basePrice: 30,   natural: false },
  refined_fuel:   { name: "Refined Fuel",     icon: "⛽", basePrice: 100,  natural: false },
  munitions:      { name: "Munitions",        icon: "💥", basePrice: 350,  natural: false },
  enriched_uranium:{name: "Enriched Uranium", icon: "☢",  basePrice: 5000, natural: false },
  electricity:    { name: "Electricity",      icon: "⚡", basePrice: 15,   natural: false },
};

export type FactoryType =
  | "steel" | "motor" | "electronics" | "fertilizer" | "aircraft"
  | "civilian" | "refinery" | "munitions" | "enricher" | "power" | "farm";

export interface FactoryRecipe {
  type: FactoryType;
  name: string;
  input: Partial<Record<ResourceId, number>>;  // monthly consumption at 100%
  output: Partial<Record<ResourceId, number>>; // monthly production at 100%
  cost: number;       // $M to build
  buildTime: number;  // months to complete
  upkeep: number;     // $M / month operating cost
  icon: string;
  description: string;
}

export const FACTORY_RECIPES: Record<FactoryType, FactoryRecipe> = {
  steel: {
    type: "steel",
    name: "Steel Factory",
    input: { iron: 4, coal: 1 },
    output: { steel: 5 },
    cost: 25, buildTime: 3, upkeep: 2,
    icon: "🏭",
    description: "Smelts iron + coal into steel ingots.",
  },
  motor: {
    type: "motor",
    name: "Motor Factory",
    input: { steel: 1, tungsten: 2 },
    output: { motor_parts: 6 },
    cost: 30, buildTime: 3, upkeep: 2,
    icon: "⚙",
    description: "Precision motor components for vehicles & machines.",
  },
  electronics: {
    type: "electronics",
    name: "Electronics Factory",
    input: { copper: 2, gold: 2 },
    output: { electronics: 16 },
    cost: 50, buildTime: 4, upkeep: 3,
    icon: "💻",
    description: "Semiconductors, boards, and consumer IC.",
  },
  fertilizer: {
    type: "fertilizer",
    name: "Fertilizer Plant",
    input: { phosphate: 3.5, oil: 1 },
    output: { fertilizer: 12 },
    cost: 20, buildTime: 2, upkeep: 1.5,
    icon: "🧪",
    description: "Agricultural fertilizer from phosphate rock.",
  },
  aircraft: {
    type: "aircraft",
    name: "Aircraft Factory",
    input: { aluminum: 3, titanium: 1 },
    output: { aircraft_parts: 4 },
    cost: 80, buildTime: 6, upkeep: 4,
    icon: "✈",
    description: "Aerospace components and airframes.",
  },
  civilian: {
    type: "civilian",
    name: "Civilian Factory",
    input: { electronics: 3, motor_parts: 2.5, fertilizer: 2.5 },
    output: { consumer_goods: 40 },
    cost: 60, buildTime: 4, upkeep: 3,
    icon: "📦",
    description: "Consumer goods for the population.",
  },
  refinery: {
    type: "refinery",
    name: "Oil Refinery",
    input: { oil: 5 },
    output: { refined_fuel: 8 },
    cost: 40, buildTime: 3, upkeep: 3,
    icon: "⛽",
    description: "Refines crude oil into fuel.",
  },
  munitions: {
    type: "munitions",
    name: "Munitions Plant",
    input: { steel: 2, fertilizer: 1 },
    output: { munitions: 10 },
    cost: 35, buildTime: 3, upkeep: 2.5,
    icon: "💥",
    description: "Small arms, artillery, explosives.",
  },
  enricher: {
    type: "enricher",
    name: "Uranium Enricher",
    input: { uranium: 2, electricity: 10 },
    output: { enriched_uranium: 1 },
    cost: 150, buildTime: 8, upkeep: 6,
    icon: "☢",
    description: "High-tech nuclear fuel production.",
  },
  power: {
    type: "power",
    name: "Power Plant",
    input: { coal: 2 },
    output: { electricity: 20 },
    cost: 45, buildTime: 3, upkeep: 2,
    icon: "⚡",
    description: "Coal-fired base-load power.",
  },
  farm: {
    type: "farm",
    name: "Mega Farm",
    input: {},
    output: { consumer_goods: 15 },
    cost: 15, buildTime: 2, upkeep: 0.8,
    icon: "🌾",
    description: "Food production (counts toward consumer goods).",
  },
};

export const FACTORY_LIST: FactoryRecipe[] = Object.values(FACTORY_RECIPES);

// ---- Placed factory instance ----
export interface FactoryInstance {
  id: string;
  type: FactoryType;
  cityId: string;
  state: string;      // USPS
  status: "building" | "active";
  monthsRemaining: number;   // while building
  productivity: number;      // last tick 0..1 (% of nameplate)
}

// ---- Stockpile (global national level) ----
export type Stockpile = Record<ResourceId, number>;

export function emptyStockpile(): Stockpile {
  const out = {} as Stockpile;
  ALL_RESOURCES.forEach((r) => (out[r] = 0));
  return out;
}

// ---- Dynamic pricing ----
// Price floats around basePrice based on stock vs soft-target.
// Soft target per resource: natural=100, manufactured=120.
// price = base * (softTarget / (stock+1))^0.25  clamped
export function computePrice(id: ResourceId, stock: number): number {
  const meta = RESOURCE_META[id];
  const target = meta.natural ? 100 : 120;
  const ratio = Math.max(0.1, target / Math.max(1, stock));
  const mult = Math.pow(ratio, 0.25);
  return Math.max(meta.basePrice * 0.35, Math.min(meta.basePrice * 3.5, meta.basePrice * mult));
}

export function computeAllPrices(stock: Stockpile): Record<ResourceId, number> {
  const out = {} as Record<ResourceId, number>;
  for (const id of ALL_RESOURCES) out[id] = computePrice(id, stock[id] || 0);
  return out;
}
