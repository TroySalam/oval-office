import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback } from "react";
import type { GameState, ScenarioId, Bill, GameEvent, GameEventOption, MapMode, TradeDeal } from "./types";
import { createInitialState } from "./scenarios";
import { tick, applyEventEffects, tryPassBill } from "./tick";
import { getBillTemplates } from "./congress";
import { tryBuildFactory, internalSell, internalBuy, createTradeDeal, cancelTradeDeal } from "./industry-tick";
import type { FactoryType, ResourceId } from "./industry";

type Action =
  | { type: "SET_SCENARIO"; scenario: ScenarioId }
  | { type: "TICK" }
  | { type: "TOGGLE_PAUSE" }
  | { type: "SET_PAUSE"; paused: boolean }
  | { type: "SET_SPEED"; speed: 1 | 2 | 5 }
  | { type: "SET_FED_RATE"; rate: number }
  | { type: "QE_INJECT" }
  | { type: "SET_BUDGET"; key: keyof GameState["budget"]; value: number }
  | { type: "SET_TOTAL_SPEND"; value: number }
  | { type: "SET_TARIFF"; partner: string; value: number }
  | { type: "PROPOSE_BILL"; bill: Bill }
  | { type: "RESOLVE_EVENT"; eventId: string; option: GameEventOption }
  | { type: "SET_MAP_MODE"; mode: MapMode }
  | { type: "SELECT_STATE"; stateId: string | null }
  | { type: "SELECT_CITY"; cityId: string | null }
  | { type: "CLOSE_PANEL"; panel: string | null }
  | { type: "SET_PANEL"; panel: string | null }
  | { type: "BUILD_FACTORY"; cityId: string; state: string; factoryType: FactoryType }
  | { type: "SELL_RESOURCE"; resource: ResourceId; qty: number }
  | { type: "BUY_RESOURCE"; resource: ResourceId; qty: number }
  | { type: "NEW_TRADE_DEAL"; deal: Omit<TradeDeal, "id" | "monthsRemaining"> }
  | { type: "CANCEL_TRADE_DEAL"; id: string }
  | { type: "SET_RESEARCH_QUEUE"; queue: string[] }
  | { type: "RESET"; scenario: ScenarioId }
  | { type: "RETIRE" };

interface UIState {
  mapMode: MapMode;
  selectedStateId: string | null;
  selectedCityId: string | null;
  activePanel: null | "fed" | "budget" | "trade" | "laws" | "tech" | "lobby" | "cabinet" | "win" | "stockpile" | "factories" | "research" | "deals";
}

interface FullState extends GameState {
  ui: UIState;
}

const initialUI: UIState = {
  mapMode: "political",
  selectedStateId: null,
  selectedCityId: null,
  activePanel: null,
};

function reducer(state: FullState, action: Action): FullState {
  switch (action.type) {
    case "SET_SCENARIO": {
      const g = createInitialState(action.scenario);
      return { ...(g as GameState), ui: initialUI } as FullState;
    }
    case "RESET": {
      const g = createInitialState(action.scenario);
      return { ...(g as GameState), ui: initialUI } as FullState;
    }
    case "TICK": {
      const g = tick(state);
      return { ...g, ui: state.ui };
    }
    case "TOGGLE_PAUSE":
      return { ...state, paused: !state.paused };
    case "SET_PAUSE":
      return { ...state, paused: action.paused };
    case "SET_SPEED":
      return { ...state, speed: action.speed, paused: false };
    case "SET_FED_RATE":
      return { ...state, fed: { ...state.fed, targetRate: action.rate } };
    case "QE_INJECT":
      return {
        ...state,
        fed: { ...state.fed, moneySupply: state.fed.moneySupply + 0.3, qeThisMonth: 0.3 },
        inflation: Math.min(0.2, state.inflation + 0.004),
        stocks: state.stocks.map((s) => ({ ...s, value: s.value * 1.03 })),
        tickLog: [`Fed QE: $300B liquidity injected.`, ...state.tickLog].slice(0, 60),
      };
    case "SET_BUDGET": {
      const newBudget = { ...state.budget, [action.key]: action.value };
      return { ...state, budget: newBudget };
    }
    case "SET_TOTAL_SPEND":
      return { ...state, budget: { ...state.budget, totalSpending: action.value } };
    case "SET_TARIFF": {
      const tariffs = { ...state.trade.tariffs, [action.partner]: action.value };
      return { ...state, trade: { ...state.trade, tariffs: tariffs as any } };
    }
    case "PROPOSE_BILL": {
      const newG = tryPassBill(state, action.bill);
      return { ...newG, ui: state.ui };
    }
    case "RESOLVE_EVENT": {
      const evt = state.activeEvents.find((e) => e.id === action.eventId);
      if (!evt) return state;
      const afterEffects = applyEventEffects(state, action.option);
      return {
        ...afterEffects,
        activeEvents: state.activeEvents.filter((e) => e.id !== action.eventId),
        eventLog: [...state.eventLog, { ...evt, resolved: true }].slice(-40),
        tickLog: [`Event resolved: ${evt.title} — ${action.option.text}`, ...state.tickLog].slice(0, 60),
        ui: state.ui,
      } as FullState;
    }
    case "SET_MAP_MODE":
      return { ...state, ui: { ...state.ui, mapMode: action.mode } };
    case "SELECT_STATE":
      return { ...state, ui: { ...state.ui, selectedStateId: action.stateId } };
    case "SELECT_CITY":
      return { ...state, ui: { ...state.ui, selectedCityId: action.cityId } };
    case "SET_PANEL":
      return { ...state, ui: { ...state.ui, activePanel: action.panel as any } };
    case "CLOSE_PANEL":
      return { ...state, ui: { ...state.ui, activePanel: null, selectedStateId: null, selectedCityId: null } };
    case "BUILD_FACTORY": {
      const ng = tryBuildFactory(state, action.cityId, action.state, action.factoryType);
      return { ...ng, ui: state.ui };
    }
    case "SELL_RESOURCE": {
      const ng = internalSell(state, action.resource, action.qty);
      return { ...ng, ui: state.ui };
    }
    case "BUY_RESOURCE": {
      const ng = internalBuy(state, action.resource, action.qty);
      return { ...ng, ui: state.ui };
    }
    case "NEW_TRADE_DEAL": {
      const ng = createTradeDeal(state, action.deal);
      return { ...ng, ui: state.ui };
    }
    case "CANCEL_TRADE_DEAL": {
      const ng = cancelTradeDeal(state, action.id);
      return { ...ng, ui: state.ui };
    }
    case "SET_RESEARCH_QUEUE":
      return { ...state, researchQueue: action.queue.slice(0, 3) };
    case "RETIRE":
      return { ...state, gameOver: { outcome: "retired", reason: "Stepped down from office." } };
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: FullState;
  dispatch: React.Dispatch<Action>;
  getBillTemplates: () => Bill[];
} | null>(null);

export function GameProvider({ children, scenario }: { children: React.ReactNode; scenario: ScenarioId }) {
  const [state, dispatch] = useReducer(reducer, null as any, () => {
    const g = createInitialState(scenario);
    return { ...(g as GameState), ui: initialUI } as FullState;
  });
  const intervalRef = useRef<number | null>(null);

  // Simulation loop
  useEffect(() => {
    if (state.paused || state.gameOver) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    const speedMs = state.speed === 1 ? 1500 : state.speed === 2 ? 800 : 350;
    intervalRef.current = window.setInterval(() => {
      dispatch({ type: "TICK" });
    }, speedMs);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [state.paused, state.speed, state.gameOver]);

  const getBillTemplatesCb = useCallback(() => getBillTemplates(state), [state]);

  return (
    <GameContext.Provider value={{ state, dispatch, getBillTemplates: getBillTemplatesCb }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
