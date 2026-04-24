import type { Good, GoodId, TradeState, Partner } from "./types";

export const GOODS: Good[] = [
  { id: "oil",            name: "Oil",            basePrice: 80,  category: "energy",   supply: 100, demand: 100, currentPrice: 80 },
  { id: "natural_gas",    name: "Natural Gas",    basePrice: 6,   category: "energy",   supply: 100, demand: 100, currentPrice: 6 },
  { id: "coal",           name: "Coal",           basePrice: 50,  category: "energy",   supply: 100, demand: 100, currentPrice: 50 },
  { id: "corn",           name: "Corn",           basePrice: 5,   category: "agri",     supply: 100, demand: 100, currentPrice: 5 },
  { id: "wheat",          name: "Wheat",          basePrice: 7,   category: "agri",     supply: 100, demand: 100, currentPrice: 7 },
  { id: "soybeans",       name: "Soybeans",       basePrice: 13,  category: "agri",     supply: 100, demand: 100, currentPrice: 13 },
  { id: "beef",           name: "Beef",           basePrice: 4,   category: "agri",     supply: 100, demand: 100, currentPrice: 4 },
  { id: "lumber",         name: "Lumber",         basePrice: 450, category: "industrial", supply: 100, demand: 100, currentPrice: 450 },
  { id: "steel",          name: "Steel",          basePrice: 900, category: "industrial", supply: 100, demand: 100, currentPrice: 900 },
  { id: "microchips",     name: "Microchips",     basePrice: 50,  category: "tech",     supply: 100, demand: 100, currentPrice: 50 },
  { id: "automobiles",    name: "Automobiles",    basePrice: 40,  category: "consumer", supply: 100, demand: 100, currentPrice: 40 },
  { id: "pharmaceuticals",name: "Pharmaceuticals",basePrice: 100, category: "consumer", supply: 100, demand: 100, currentPrice: 100 },
  { id: "software",       name: "Software",       basePrice: 200, category: "tech",     supply: 100, demand: 100, currentPrice: 200 },
  { id: "electronics",    name: "Electronics",    basePrice: 80,  category: "tech",     supply: 100, demand: 100, currentPrice: 80 },
  { id: "textiles",       name: "Textiles",       basePrice: 15,  category: "consumer", supply: 100, demand: 100, currentPrice: 15 },
  { id: "lithium",        name: "Lithium",        basePrice: 25,  category: "industrial", supply: 100, demand: 100, currentPrice: 25 },
  { id: "rare_earths",    name: "Rare Earths",    basePrice: 120, category: "industrial", supply: 100, demand: 100, currentPrice: 120 },
  { id: "aerospace",      name: "Aerospace",      basePrice: 800, category: "defense",  supply: 100, demand: 100, currentPrice: 800 },
  { id: "weapons",        name: "Weapons",        basePrice: 350, category: "defense",  supply: 100, demand: 100, currentPrice: 350 },
  { id: "agri_equipment", name: "Agri Equipment", basePrice: 300, category: "industrial", supply: 100, demand: 100, currentPrice: 300 },
];

export function buildTrade(): TradeState {
  const goodsMap: Record<string, Good> = {};
  GOODS.forEach((g) => (goodsMap[g.id] = { ...g }));
  const tariffs: Record<Partner, number> = {
    china: 0.15, eu: 0.04, mexico: 0.02, canada: 0.02,
    japan: 0.03, india: 0.05, brazil: 0.04, middle_east: 0.06,
  };
  const relations: Record<Partner, number> = {
    china: 35, eu: 80, mexico: 75, canada: 88,
    japan: 82, india: 70, brazil: 65, middle_east: 55,
  };
  return {
    goods: goodsMap as Record<GoodId, Good>,
    tariffs,
    categoryTariffs: {},
    relations,
    tradeBalance: -0.9, // -$900B/year US trade deficit baseline
  };
}

export const PARTNERS: { id: Partner; name: string; flag: string }[] = [
  { id: "china", name: "China", flag: "🇨🇳" },
  { id: "eu", name: "European Union", flag: "🇪🇺" },
  { id: "mexico", name: "Mexico", flag: "🇲🇽" },
  { id: "canada", name: "Canada", flag: "🇨🇦" },
  { id: "japan", name: "Japan", flag: "🇯🇵" },
  { id: "india", name: "India", flag: "🇮🇳" },
  { id: "brazil", name: "Brazil", flag: "🇧🇷" },
  { id: "middle_east", name: "Middle East", flag: "🛢" },
];

// Per-partner stockpile for resources the partner can sell. Numbers = units available.
export const PARTNER_RESOURCES: Record<Partner, Partial<Record<string, number>>> = {
  china:       { electronics: 500, motor_parts: 300, steel: 200, aluminum: 150, consumer_goods: 900 },
  eu:          { aircraft_parts: 80, motor_parts: 180, electronics: 200, consumer_goods: 400 },
  mexico:      { oil: 180, consumer_goods: 500, motor_parts: 120, copper: 80 },
  canada:      { oil: 300, aluminum: 200, iron: 80, refined_fuel: 150 },
  japan:       { electronics: 400, motor_parts: 350, aircraft_parts: 50, steel: 120 },
  india:       { consumer_goods: 600, electronics: 120, fertilizer: 250, steel: 80 },
  brazil:      { iron: 400, aluminum: 150, coal: 120, fertilizer: 80 },
  middle_east: { oil: 900, refined_fuel: 450, uranium: 20, gold: 15 },
};

export const TRADE_NODES = [
  { id: "port_la", name: "Port of LA", state: "CA", throughput: 0.22 },
  { id: "port_ny", name: "Port of NY/NJ", state: "NY", throughput: 0.18 },
  { id: "chicago_rail", name: "Chicago Rail Hub", state: "IL", throughput: 0.15 },
  { id: "laredo", name: "Laredo Border Crossing", state: "TX", throughput: 0.20 },
  { id: "houston", name: "Port of Houston", state: "TX", throughput: 0.14 },
];
