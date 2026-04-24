// Master simulation tick — runs once per month.
// Pure function: takes GameState and returns a new GameState.

import type { GameState, StateData, Bill, GameEventOption, WinProgress } from "./types";
import { maybeFireEvent } from "./events";
import { generateHeadline } from "./media";
import { runIndustryTick } from "./industry-tick";

// Tunables (realistic enough to play, not strict macro model)
const K = {
  gdpGrowthBase: 0.02,            // 2%/year baseline
  gdpPenaltyPerRatePoint: 0.004,  // +1% rate = -0.4% GDP growth
  gdpBoostLowRate: 0.003,
  inflationDriftToTarget: 0.2,    // mean reverts toward target
  inflationFromLowRate: 0.003,
  inflationFromHighDeficit: 0.002,
  unempToGdp: -0.004,             // Okun-ish
  approvalFromGDP: 1.2,
  approvalFromUnemp: -80,
  approvalFromInflation: -120,
  politicalCapGain: 0.4,
  politicalCapMax: 100,
};

const SPEND_BY_YEAR_BASE = 6.8; // $T total federal spending at 2024 baseline
const TAX_RATE_BASE = 0.18;     // federal revenue / GDP

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function advanceDate(g: GameState) {
  let month = g.month + 1;
  let year = g.year;
  if (month > 12) { month = 1; year += 1; }
  return { year, month };
}

function updateStocks(g: GameState, gdpGrowthMonthly: number, inflation: number) {
  const ratePenalty = Math.max(0, g.fed.interestRate - 0.03) * 0.5;
  const baseTrend = gdpGrowthMonthly - inflation / 12 - ratePenalty / 12;
  const noise = () => (Math.random() - 0.5) * 0.02;

  const stocks = g.stocks.map((s) => {
    let pct = baseTrend;
    if (s.name === "NASDAQ") pct = pct * 1.35 + noise();
    else if (s.name === "DOW") pct = pct * 0.9 + noise();
    else pct = pct + noise();
    const newValue = Math.max(100, s.value * (1 + pct));
    return { ...s, value: newValue, change: pct };
  });
  return stocks;
}

export function applyEventEffects(g: GameState, option: GameEventOption): GameState {
  const s: GameState = {
    ...g,
    fed: { ...g.fed },
    debt: { ...g.debt },
    stocks: g.stocks.map((x) => ({ ...x })),
    trade: { ...g.trade, relations: { ...g.trade.relations } },
    states: g.states.map((st) => ({ ...st })),
  };
  for (const eff of option.effects) {
    switch (eff.type) {
      case "gdp": s.gdp += eff.value; break;
      case "debt": s.debt.totalDebt += eff.value; break;
      case "approval": s.approval = clamp(s.approval + eff.value, 0, 100); break;
      case "inflation": s.inflation = clamp(s.inflation + eff.value, -0.02, 0.25); break;
      case "unemployment": s.unemployment = clamp(s.unemployment + eff.value, 0.01, 0.30); break;
      case "politicalCapital": s.politicalCapital = clamp(s.politicalCapital + eff.value, 0, 100); break;
      case "rate": s.fed.interestRate = clamp(s.fed.interestRate + eff.value, 0, 0.12); break;
      case "emissions": s.emissions = Math.max(0, s.emissions + eff.value); break;
      case "stocks":
        s.stocks = s.stocks.map((sk) => ({ ...sk, value: sk.value * (1 + eff.value / 100) }));
        break;
      case "relations_china":
        s.trade.relations.china = clamp(s.trade.relations.china + eff.value, 0, 100); break;
      case "tradeBalance": s.trade.tradeBalance += eff.value; break;
      case "rAndD": s.rAndDProgress += eff.value; break;
      default:
        if (eff.type.startsWith("stateApproval:")) {
          const id = eff.type.split(":")[1];
          s.states = s.states.map((st) => st.id === id ? { ...st, approval: clamp(st.approval + eff.value, 0, 100) } : st);
        }
        if (eff.type.startsWith("stateUnemp:")) {
          const id = eff.type.split(":")[1];
          s.states = s.states.map((st) => st.id === id ? { ...st, unemployment: clamp(st.unemployment + eff.value, 0.01, 0.3) } : st);
        }
    }
  }
  return s;
}

export function tryPassBill(g: GameState, bill: Bill): GameState {
  // Cap cost
  if (g.politicalCapital < bill.politicalCost) return g;
  const congress = { ...g.congress };
  const newBill: Bill = { ...bill, status: "voting", monthsInVoting: 0, createdMonth: g.month + (g.year - g.startYear) * 12 };
  const activeBills = [...congress.activeBills, newBill];
  return {
    ...g,
    politicalCapital: g.politicalCapital - bill.politicalCost,
    congress: { ...congress, activeBills },
    tickLog: [`Proposed: ${bill.title}`, ...g.tickLog].slice(0, 60),
  };
}

function processBills(g: GameState): GameState {
  const passed: Bill[] = [];
  const failed: Bill[] = [];
  const stillActive: Bill[] = [];
  const approvalMod = (g.approval - 45) / 50; // helps pass

  for (const bill of g.congress.activeBills) {
    const newMonths = bill.monthsInVoting + 1;
    const houseSupport = bill.houseSupport + (approvalMod * 4);
    const senateSupport = bill.senateSupport + (approvalMod * 4);
    const houseNeeded = 50;
    const senateNeeded = 60; // filibuster default
    if (newMonths >= 1) {
      if (houseSupport >= houseNeeded && senateSupport >= senateNeeded) {
        passed.push({ ...bill, status: "passed" });
      } else if (newMonths >= 3) {
        failed.push({ ...bill, status: senateSupport < senateNeeded ? "filibustered" : "failed" });
      } else {
        stillActive.push({ ...bill, monthsInVoting: newMonths });
      }
    } else {
      stillActive.push({ ...bill, monthsInVoting: newMonths });
    }
  }

  return {
    ...g,
    congress: {
      ...g.congress,
      activeBills: stillActive,
      passedBills: [...g.congress.passedBills, ...passed],
      failedBills: [...g.congress.failedBills, ...failed],
    },
    tickLog: [
      ...passed.map((b) => `PASSED: ${b.title}`),
      ...failed.map((b) => `${b.status === "filibustered" ? "FILIBUSTERED" : "FAILED"}: ${b.title}`),
      ...g.tickLog,
    ].slice(0, 60),
  };
}

function applyBillEffects(g: GameState): GameState {
  let newG = g;
  for (const bill of g.congress.passedBills.filter((b) => !(b as any)._applied)) {
    for (const eff of bill.effects) {
      const tag = eff.apply;
      const mag = eff.magnitude;
      if (tag === "gdp") newG = { ...newG, gdp: newG.gdp + mag };
      else if (tag === "debt") newG = { ...newG, debt: { ...newG.debt, totalDebt: newG.debt.totalDebt + mag } };
      else if (tag === "approval") newG = { ...newG, approval: clamp(newG.approval + mag, 0, 100) };
      else if (tag === "inflation") newG = { ...newG, inflation: clamp(newG.inflation + mag, -0.02, 0.25) };
      else if (tag === "unemployment") newG = { ...newG, unemployment: clamp(newG.unemployment + mag, 0.01, 0.3) };
      else if (tag === "tax_revenue") newG = { ...newG, debt: { ...newG.debt, totalDebt: newG.debt.totalDebt - mag } };
      else if (tag === "emissions") newG = { ...newG, emissions: Math.max(0, newG.emissions + mag) };
      else if (tag === "renewable") newG = { ...newG, renewableShare: clamp(newG.renewableShare + mag, 0, 1) };
    }
    (bill as any)._applied = true;
  }
  return newG;
}

function checkCreditRating(d: number, gdp: number) {
  const r = (d / gdp) * 100;
  if (r < 90) return "AAA";
  if (r < 120) return "AA+";
  if (r < 150) return "AA";
  if (r < 180) return "A";
  if (r < 220) return "BBB";
  return "JUNK";
}

function updateWinConditions(g: GameState): WinProgress[] {
  const m = g.month + (g.year - g.startYear) * 12;
  return g.winConditions.map((w) => {
    let progress = w.progress;
    let achieved = w.achieved;
    let monthAchieved = w.monthAchieved;

    switch (w.id) {
      case "full_employment":
        progress = g.unemployment < 0.03
          ? Math.min(1, progress + 1/60)
          : Math.max(0, progress - 0.01);
        break;
      case "zero_poverty":
        progress = g.povertyRate < 0.01 ? 1 : 1 - Math.min(1, g.povertyRate / 0.15);
        break;
      case "balanced_budget":
        progress = g.debt.yearlyDeficit <= 0
          ? Math.min(1, progress + 1/36)
          : Math.max(0, progress - 0.02);
        break;
      case "tech_supremacy":
        progress = g.tech.filter((t) => t.unlocked).length / g.tech.length;
        break;
      case "green_transition":
        progress = g.renewableShare / 0.8;
        break;
      case "debt_hawk":
        progress = (g.debt.totalDebt / g.gdp) < 0.5 ? 1 : 0.5 / (g.debt.totalDebt / g.gdp);
        break;
      case "hegemony":
        progress = Math.min(1, progress + (g.approval > 45 && g.inflation < 0.05 ? 1/120 : 0));
        break;
    }
    progress = clamp(progress, 0, 1);
    if (progress >= 1 && !achieved) {
      achieved = true;
      monthAchieved = m;
    }
    return { ...w, progress, achieved, monthAchieved };
  });
}

export function tick(g: GameState): GameState {
  if (g.paused || g.gameOver) return g;

  // 1. advance date
  const { year, month } = advanceDate(g);
  const monthlyBudget = g.budget.totalSpending / 12;
  const monthlyRevenue = (g.gdp * TAX_RATE_BASE) / 12;
  const monthlyInterest = (g.debt.totalDebt * g.debt.bondYield10y) / 12;

  // 2. Fed and debt
  const fed = { ...g.fed, qeThisMonth: 0 };
  // Interest rate smoothing toward target
  if (Math.abs(fed.interestRate - fed.targetRate) > 0.0001) {
    fed.interestRate = fed.interestRate + (fed.targetRate - fed.interestRate) * 0.25;
  }
  // Bond yield: base on fed rate + debt premium
  const debtRatio = g.debt.totalDebt / g.gdp;
  const debtPremium = Math.max(0, (debtRatio - 1.2) * 0.02);
  const newYield = fed.interestRate + 0.01 + debtPremium;

  // 3. Monthly deficit
  const monthlyDeficit = monthlyBudget + monthlyInterest - monthlyRevenue;
  const newDebt = g.debt.totalDebt + monthlyDeficit;

  // 4. Inflation dynamics
  const ratePressure = (0.03 - fed.interestRate) * K.inflationFromLowRate * 12;
  const deficitPressure = Math.max(0, monthlyDeficit) * K.inflationFromHighDeficit * 12;
  const meanReversion = (0.02 - g.inflation) * K.inflationDriftToTarget * (1/12);
  let newInflation = g.inflation + ratePressure/12 + deficitPressure/12 + meanReversion + (Math.random()-0.5)*0.003;
  newInflation = clamp(newInflation, -0.02, 0.20);

  // 5. GDP growth
  let gdpGrowthAnnual = K.gdpGrowthBase;
  gdpGrowthAnnual -= (fed.interestRate - 0.03) * K.gdpPenaltyPerRatePoint * 100;
  if (fed.interestRate < 0.015) gdpGrowthAnnual += K.gdpBoostLowRate;
  gdpGrowthAnnual -= Math.max(0, newInflation - 0.05) * 0.3;
  gdpGrowthAnnual -= Math.max(0, g.unemployment - 0.08) * 0.4;
  gdpGrowthAnnual += (g.tech.filter((t) => t.unlocked).length) * 0.002;
  gdpGrowthAnnual += (Math.random() - 0.5) * 0.003;

  const gdpGrowthMonthly = gdpGrowthAnnual / 12;
  const newGdp = g.gdp * (1 + gdpGrowthMonthly);

  // 6. Unemployment (Okun's law-ish)
  let newUnemp = g.unemployment + K.unempToGdp * (gdpGrowthAnnual - K.gdpGrowthBase);
  newUnemp += (newInflation > 0.06) ? 0.0005 : 0;
  newUnemp += (fed.interestRate > 0.06) ? 0.001 : 0;
  newUnemp = clamp(newUnemp + (Math.random()-0.5)*0.001, 0.02, 0.30);

  // 7. Approval
  let newApproval = g.approval;
  newApproval += (gdpGrowthAnnual - K.gdpGrowthBase) * K.approvalFromGDP * 2;
  newApproval += (g.unemployment - newUnemp) * K.approvalFromUnemp;
  newApproval += (g.inflation - newInflation) * K.approvalFromInflation;
  newApproval += (Math.random()-0.5) * 0.4;
  newApproval = clamp(newApproval, 0, 100);

  // 8. Political capital: gain from approval
  const pc = clamp(g.politicalCapital + (newApproval - 50)/50 * K.politicalCapGain, 0, K.politicalCapMax);

  // 9. States — local update
  const newStates: StateData[] = g.states.map((st) => {
    const localDelta = (Math.random()-0.5) * 0.003;
    let localUnemp = clamp(st.unemployment + localDelta + (newUnemp - g.unemployment) * 0.8, 0.01, 0.3);
    const localHappiness = clamp(
      st.happiness + (g.approval - 50) * 0.05 - (newInflation - 0.03) * 60 + (Math.random()-0.5)*1,
      0, 100
    );
    const localApproval = clamp(st.approval * 0.95 + newApproval * 0.05 + (Math.random()-0.5)*0.5, 0, 100);
    const localCOL = clamp(st.costOfLiving * (1 + newInflation/12), 20, 300);
    const strikeLevel = clamp(st.strikeLevel + (localHappiness < 30 ? 3 : -5), 0, 100);

    // Pops
    const pops = st.pops.map((p) => {
      const happiness = clamp(p.happiness + (g.approval-50)*0.03 - (newInflation-0.03)*40 + (Math.random()-0.5)*0.5, 0, 100);
      const productivity = clamp(0.7 + happiness/100 * 0.5, 0.3, 1.2);
      const wageAdj = p.wage * (1 + newInflation/12 + (Math.random()-0.5)*0.002);
      return { ...p, happiness, productivity, wage: wageAdj };
    });
    return { ...st, unemployment: localUnemp, happiness: localHappiness, approval: localApproval, costOfLiving: localCOL, strikeLevel, pops };
  });

  // 10. Stocks
  const newStocks = updateStocks(g, gdpGrowthMonthly, newInflation);

  // 11. Emissions decay with renewables
  const newEmissions = Math.max(0, g.emissions * (1 - 0.0005) - g.renewableShare * 0.5);
  const newRenewable = clamp(g.renewableShare + (g.budget.rAndD * 0.002) + 0.0005, 0, 1);

  // 12. R&D progress — queued techs (up to 3), prereqs must be met.
  //     Bonuses: Universities, National Labs, Supercomputers; Electronics exports.
  const unlockedIds = new Set(g.tech.filter((t) => t.unlocked).map((t) => t.id));
  let rAndDMult = 1;
  if (unlockedIds.has("sci_1")) rAndDMult *= 1.10;
  if (unlockedIds.has("sci_2")) rAndDMult *= 1.20;
  if (unlockedIds.has("sci_3")) rAndDMult *= 1.30;
  if (unlockedIds.has("sci_4")) rAndDMult *= 1.15;
  if (unlockedIds.has("sci_5")) rAndDMult *= 1.50;
  // Electronics export bonus: +1% per 100 electronics in stockpile
  const elex = (g.stockpile?.electronics as number) || 0;
  rAndDMult *= 1 + Math.min(0.5, elex / 10000);
  const rAndDMonthly = g.budget.totalSpending * g.budget.rAndD / 12 * 100 * rAndDMult;
  let techs = g.tech.map((t) => ({ ...t }));
  let rAndDPool = g.rAndDProgress + rAndDMonthly;
  // Research queue: up to 3 techs. If queue empty, default to first available.
  let queue = [...(g.researchQueue || [])].filter((id) => {
    const t = techs.find((x) => x.id === id);
    if (!t || t.unlocked) return false;
    if (t.prereq && !t.prereq.every((p) => techs.find((x) => x.id===p)?.unlocked)) return false;
    return true;
  });
  if (queue.length === 0) {
    const first = techs.find((t) => !t.unlocked && (!t.prereq || t.prereq.every((p) => techs.find((x) => x.id===p)?.unlocked)));
    if (first) queue = [first.id];
  }
  if (queue.length > 0) {
    // diminishing efficiency for parallel research
    const efficiency = queue.length === 1 ? 1 : queue.length === 2 ? 0.70 : 0.50;
    const perTech = (rAndDPool / queue.length) * efficiency / 10;
    for (const id of queue) {
      const t = techs.find((x) => x.id === id)!;
      t.progress = Math.min(t.cost, t.progress + perTech);
      if (t.progress >= t.cost) t.unlocked = true;
    }
    rAndDPool = 0;
  }
  queue = queue.filter((id) => !techs.find((x) => x.id === id)?.unlocked);

  // 13. Events
  let newG: GameState = {
    ...g,
    year, month,
    gdpPrev: g.gdp,
    gdp: newGdp,
    gdpGrowth: gdpGrowthAnnual,
    inflation: newInflation,
    unemployment: newUnemp,
    population: g.population,
    povertyRate: clamp(0.115 + (newUnemp - 0.04) * 0.8, 0.005, 0.3),
    gini: clamp(g.gini + (g.budget.socialSecurity < 0.20 ? 0.0005 : -0.0002), 0.3, 0.55),
    emissions: newEmissions,
    renewableShare: newRenewable,
    fed,
    debt: {
      totalDebt: newDebt,
      yearlyDeficit: monthlyDeficit * 12,
      creditRating: checkCreditRating(newDebt, newGdp) as any,
      bondYield10y: newYield,
      interestExpense: newDebt * newYield,
    },
    approval: newApproval,
    approvalByClass: {
      poor: clamp(newApproval - 8 - (newInflation - 0.03) * 100, 0, 100),
      middle: clamp(newApproval, 0, 100),
      upper: clamp(newApproval + 10 - (fed.interestRate - 0.03) * 80, 0, 100),
    },
    politicalCapital: pc,
    states: newStates,
    stocks: newStocks,
    stockHistory: [...g.stockHistory, {
      month: g.month + (year - g.startYear) * 12,
      sp500: newStocks.find((s) => s.name === "SP500")!.value,
      dow: newStocks.find((s) => s.name === "DOW")!.value,
      nasdaq: newStocks.find((s) => s.name === "NASDAQ")!.value,
    }].slice(-200),
    tech: techs,
    rAndDProgress: rAndDPool,
    researchQueue: queue,
    tickLog: [
      `${monthName(month)} ${year}: GDP $${newGdp.toFixed(2)}T | INF ${(newInflation*100).toFixed(1)}% | U ${(newUnemp*100).toFixed(1)}% | APP ${newApproval.toFixed(0)}%`,
      ...g.tickLog,
    ].slice(0, 60),
    macroHistory: [...g.macroHistory, {
      month: g.month + (year - g.startYear) * 12,
      gdp: newGdp, inflation: newInflation, unemployment: newUnemp,
      debt: newDebt, approval: newApproval, interestRate: fed.interestRate,
    }].slice(-240),
  };

  // process bills
  newG = processBills(newG);
  newG = applyBillEffects(newG);

  // run industry simulation (factories, stockpile, prices, trade deals)
  newG = runIndustryTick(newG);

  // fire events
  const evt = maybeFireEvent(newG, 0.22);
  if (evt) newG = { ...newG, activeEvents: [...newG.activeEvents, evt] };

  // media headlines
  const hd = generateHeadline(newG);
  if (hd) newG = { ...newG, headlines: [hd, ...newG.headlines].slice(0, 50) };

  // tech unlock log
  for (let i = 0; i < newG.tech.length; i++) {
    if (newG.tech[i].unlocked && !g.tech[i].unlocked) {
      newG = { ...newG, tickLog: [`TECH UNLOCKED: ${newG.tech[i].name} — ${newG.tech[i].bonus}`, ...newG.tickLog].slice(0, 60) };
    }
  }

  // win / loss check
  newG = { ...newG, winConditions: updateWinConditions(newG) };
  const achievedCount = newG.winConditions.filter((w) => w.achieved).length;
  if (achievedCount >= 3) {
    newG = { ...newG, gameOver: { outcome: "victory", reason: `Achieved ${achievedCount} win conditions` } };
  }
  // loss conditions
  if (newG.approval < 10) {
    newG = { ...newG, gameOver: { outcome: "defeat", reason: "Approval collapsed below 10% — impeached." } };
  }
  if (newG.debt.totalDebt / newG.gdp > 3.0) {
    newG = { ...newG, gameOver: { outcome: "defeat", reason: "Debt-to-GDP exceeded 300% — sovereign default." } };
  }
  if (newG.inflation > 0.18) {
    newG = { ...newG, gameOver: { outcome: "defeat", reason: "Hyperinflation spiral — dollar collapsed." } };
  }

  return newG;
}

function monthName(m: number) {
  return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][m-1];
}

export function computeScore(g: GameState): number {
  const years = g.year - g.startYear + g.month / 12;
  let score = 0;
  score += (g.gdp - 15) * 200;
  score += (100 - g.approval * 0.5) * -2;  // higher approval → more score
  score += Math.max(0, 100 - (g.debt.totalDebt / g.gdp) * 100) * 10;
  score += g.winConditions.filter((w) => w.achieved).length * 2000;
  score += g.tech.filter((t) => t.unlocked).length * 200;
  score += years * 100;
  if (g.inflation > 0.06) score -= 500;
  if (g.unemployment > 0.08) score -= 500;
  return Math.max(0, Math.round(score));
}
