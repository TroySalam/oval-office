// Monthly industry + market tick. Pure function.
import type { GameState, TradeDeal, Partner } from "./types";
import {
  FACTORY_RECIPES,
  NATURAL_IDS,
  ALL_RESOURCES,
  computeAllPrices,
  RESOURCE_META,
  type ResourceId,
  type FactoryInstance,
  type Stockpile,
  emptyStockpile,
} from "./industry";
import { monthlyExtractionFor } from "@/data/state-resources";

// Tech output multipliers
function techMultipliers(g: GameState) {
  const unlocked = new Set(g.tech.filter((t) => t.unlocked).map((t) => t.id));
  return {
    all: (unlocked.has("ind_10") ? 1.5 : 1) * (unlocked.has("econ_5") ? 1.2 : 1) * (unlocked.has("econ_8") ? 1.5 : 1),
    steel: unlocked.has("ind_1") ? 1.15 : 1,
    motor: unlocked.has("ind_6") ? 1.2 : 1,
    electronics: unlocked.has("ind_9") ? 1.3 : 1,
    fertilizer: unlocked.has("ind_2") ? 1.15 : 1,
    aircraft: unlocked.has("ind_7") ? 1.25 : 1,
    civilian: unlocked.has("ind_5") ? 1.3 : 1,
    refinery: unlocked.has("ind_3") ? 1.2 : 1,
    munitions: 1,
    enricher: 1,
    power: unlocked.has("eng_1") ? 1.25 : 1,
    farm: 1,
    buildTimeMult: unlocked.has("ind_4") ? 0.75 : 1,
  };
}

export function runIndustryTick(g: GameState): GameState {
  // 1) Clone stockpile
  const stockpile: Stockpile = { ...g.stockpile };
  const prev: Stockpile = { ...g.stockpile };
  const tickLog = [...g.tickLog];
  const mult = techMultipliers(g);

  // 2) Natural resource auto-extraction from states (bounded by how many active factories in state? keep simple: always extract)
  for (const s of g.states) {
    const m = monthlyExtractionFor(s.id);
    for (const [k, v] of Object.entries(m)) {
      if (v > 0) (stockpile as any)[k] = (stockpile[k as ResourceId] || 0) + v;
    }
  }

  // 3) Factories: advance builds and run production
  let cash = g.cash;
  const factories = g.factories.map((f) => {
    if (f.status === "building") {
      const rem = Math.max(0, f.monthsRemaining - 1);
      if (rem <= 0) {
        tickLog.unshift(`Factory online: ${FACTORY_RECIPES[f.type].name} in ${f.cityId}`);
        return { ...f, monthsRemaining: 0, status: "active" as const, productivity: 1 };
      }
      return { ...f, monthsRemaining: rem };
    }
    return f;
  });

  const activeFactories = factories.filter((f) => f.status === "active");
  for (const fc of activeFactories) {
    const recipe = FACTORY_RECIPES[fc.type];
    // compute productivity = min(available/required) for each input
    let prod = 1;
    for (const [inp, qty] of Object.entries(recipe.input)) {
      const have = stockpile[inp as ResourceId] || 0;
      const need = qty;
      if (need > 0) prod = Math.min(prod, have / need);
    }
    prod = Math.max(0, Math.min(1, prod));
    // apply tech multipliers to OUTPUT only
    const typeMult = (mult as any)[fc.type] ?? 1;
    const outMult = typeMult * mult.all;
    // consume proportional inputs
    for (const [inp, qty] of Object.entries(recipe.input)) {
      stockpile[inp as ResourceId] = Math.max(0, (stockpile[inp as ResourceId] || 0) - qty * prod);
    }
    // produce outputs
    for (const [out, qty] of Object.entries(recipe.output)) {
      stockpile[out as ResourceId] = (stockpile[out as ResourceId] || 0) + qty * prod * outMult;
    }
    // upkeep
    cash -= recipe.upkeep * prod;
    fc.productivity = prod;
  }

  // 4) Consumer goods demand from population
  const popMillions = g.population / 1_000_000;
  const demand = popMillions * 1.0;   // 1 unit / M population / month (== ~333 for US)
  const consumerStock = stockpile.consumer_goods || 0;
  let approvalDelta = 0;
  if (consumerStock >= demand) {
    stockpile.consumer_goods = consumerStock - demand;
    approvalDelta += 0.05;   // modest buff when needs met
  } else {
    const shortage = (demand - consumerStock) / demand;
    stockpile.consumer_goods = 0;
    approvalDelta -= shortage * 0.5;  // scales with shortage
  }

  // 5) Active trade deals
  const remainingDeals: TradeDeal[] = [];
  const partnerStockpile: Record<Partner, Partial<Record<string, number>>> = JSON.parse(JSON.stringify(g.partnerStockpile));
  for (const d of g.tradeDeals) {
    const partnerStock = partnerStockpile[d.partner] || {};
    if (d.direction === "sell") {
      // US sells to partner
      const have = stockpile[d.resource as ResourceId] || 0;
      const moved = Math.min(have, d.quantityPerMonth);
      stockpile[d.resource as ResourceId] = have - moved;
      cash += moved * d.pricePerUnit;
      partnerStock[d.resource] = (partnerStock[d.resource] || 0) + moved;
    } else {
      // US buys from partner
      const have = partnerStock[d.resource] || 0;
      const moved = Math.min(have, d.quantityPerMonth);
      const cost = moved * d.pricePerUnit;
      if (cash >= cost) {
        cash -= cost;
        stockpile[d.resource as ResourceId] = (stockpile[d.resource as ResourceId] || 0) + moved;
        partnerStock[d.resource] = Math.max(0, have - moved);
      }
    }
    partnerStockpile[d.partner] = partnerStock;
    const rem = d.monthsRemaining - 1;
    if (rem > 0) remainingDeals.push({ ...d, monthsRemaining: rem });
  }

  // 6) Recompute deltas & prices
  const stockpileDelta = emptyStockpile();
  for (const r of ALL_RESOURCES) {
    stockpileDelta[r] = (stockpile[r] || 0) - (prev[r] || 0);
  }
  const resourcePrices = computeAllPrices(stockpile);

  return {
    ...g,
    factories,
    stockpile,
    stockpileDelta,
    resourcePrices,
    cash,
    tradeDeals: remainingDeals,
    partnerStockpile,
    approval: Math.max(0, Math.min(100, g.approval + approvalDelta)),
    tickLog: tickLog.slice(0, 60),
  };
}

// ---- Player-driven actions ----
export function tryBuildFactory(g: GameState, cityId: string, state: string, type: keyof typeof FACTORY_RECIPES): GameState {
  const recipe = FACTORY_RECIPES[type];
  if (!recipe) return g;
  if (g.cash < recipe.cost) {
    return { ...g, tickLog: [`Cannot afford ${recipe.name} ($${recipe.cost}M).`, ...g.tickLog].slice(0, 60) };
  }
  const mult = techMultipliers(g);
  const f: FactoryInstance = {
    id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    cityId,
    state,
    status: "building",
    monthsRemaining: Math.max(1, Math.round(recipe.buildTime * mult.buildTimeMult)),
    productivity: 0,
  };
  return {
    ...g,
    cash: g.cash - recipe.cost,
    factories: [...g.factories, f],
    tickLog: [`Started building ${recipe.name} in ${cityId} (${state}).`, ...g.tickLog].slice(0, 60),
  };
}

export function internalSell(g: GameState, resource: ResourceId, qty: number): GameState {
  const have = g.stockpile[resource] || 0;
  const moved = Math.min(have, qty);
  if (moved <= 0) return g;
  const price = g.resourcePrices[resource] * 0.85;
  const stockpile = { ...g.stockpile, [resource]: have - moved };
  return {
    ...g,
    stockpile,
    cash: g.cash + moved * price,
    resourcePrices: computeAllPrices(stockpile),
    tickLog: [`Sold ${moved.toFixed(1)} ${RESOURCE_META[resource].name} for $${(moved*price).toFixed(0)}M.`, ...g.tickLog].slice(0, 60),
  };
}

export function internalBuy(g: GameState, resource: ResourceId, qty: number): GameState {
  const price = g.resourcePrices[resource] * 1.15;
  const cost = qty * price;
  if (g.cash < cost) return g;
  const stockpile = { ...g.stockpile, [resource]: (g.stockpile[resource] || 0) + qty };
  return {
    ...g,
    stockpile,
    cash: g.cash - cost,
    resourcePrices: computeAllPrices(stockpile),
    tickLog: [`Bought ${qty.toFixed(1)} ${RESOURCE_META[resource].name} for $${cost.toFixed(0)}M.`, ...g.tickLog].slice(0, 60),
  };
}

export function createTradeDeal(g: GameState, deal: Omit<TradeDeal, "id" | "monthsRemaining">): GameState {
  const id = `td-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const d: TradeDeal = { ...deal, id, monthsRemaining: deal.durationMonths };
  return {
    ...g,
    tradeDeals: [...g.tradeDeals, d],
    tickLog: [`New trade deal: ${deal.direction.toUpperCase()} ${deal.quantityPerMonth} ${deal.resource} ${deal.direction === "sell" ? "to" : "from"} ${deal.partner}.`, ...g.tickLog].slice(0, 60),
  };
}

export function cancelTradeDeal(g: GameState, id: string): GameState {
  return { ...g, tradeDeals: g.tradeDeals.filter((d) => d.id !== id) };
}
