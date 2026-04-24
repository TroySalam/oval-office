import React, { useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { GameProvider, useGame } from "@/game/context";
import type { ScenarioId } from "@/game/types";
import USMap from "@/components/map/USMap";
import BottomHUD from "@/components/BottomHUD";
import TimeControls from "@/components/TimeControls";
import MapModeSelector from "@/components/MapModeSelector";
import SidePanelLauncher from "@/components/SidePanelLauncher";
import StatePanel from "@/components/StatePanel";
import CityPanel from "@/components/CityPanel";
import EventModal from "@/components/EventModal";
import MediaFeed from "@/components/MediaFeed";
import StockTicker from "@/components/StockTicker";
import FedPanel from "@/components/FedPanel";
import BudgetPanel from "@/components/BudgetPanel";
import LegislationPanel from "@/components/LegislationPanel";
import TradePanel from "@/components/TradePanel";
import TechTreePanel from "@/components/TechTreePanel";
import LobbyPanel from "@/components/LobbyPanel";
import WinPanel from "@/components/WinPanel";
import StockpilePanel from "@/components/StockpilePanel";
import FactoriesPanel from "@/components/FactoriesPanel";
import TradeDealsPanel from "@/components/TradeDealsPanel";
import { Flag } from "lucide-react";

function GameInner() {
  const { state, dispatch } = useGame();
  const [, navigate] = useLocation();

  // Navigate to game over when game ends
  useEffect(() => {
    if (state.gameOver) {
      setTimeout(() => navigate("/game-over"), 800);
    }
  }, [state.gameOver, navigate]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") { e.preventDefault(); dispatch({ type: "TOGGLE_PAUSE" }); }
      if (e.code === "Digit1") dispatch({ type: "SET_SPEED", speed: 1 });
      if (e.code === "Digit2") dispatch({ type: "SET_SPEED", speed: 2 });
      if (e.code === "Digit3") dispatch({ type: "SET_SPEED", speed: 5 });
      if (e.code === "Escape") dispatch({ type: "CLOSE_PANEL", panel: null });
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [dispatch]);

  // Expose game state on window for Playwright QA
  useEffect(() => {
    (window as any).__gameState = state;
  }, [state]);

  const activePanel = state.ui.activePanel;

  return (
    <div className="h-full w-full flex flex-col bg-background overflow-hidden">
      {/* Top Bar */}
      <header className="h-12 shrink-0 bg-panel-darker border-b border-panel flex items-center justify-between px-4 gap-4">
        <div className="flex items-center gap-3">
          <Flag size={16} className="text-gold"/>
          <div className="text-sm font-bold tracking-tight">OVAL/OFFICE</div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{state.scenario} Scenario</div>
        </div>
        <div className="flex items-center gap-4">
          <TimeControls />
          <div className="text-[10px] font-mono text-muted-foreground">
            PC <span className="text-gold font-bold">{state.politicalCapital.toFixed(0)}</span>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground">
            APP <span className={state.approval > 50 ? "text-pos" : "text-neg"}>{state.approval.toFixed(0)}%</span>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground">
            CASH <span className="text-gold font-bold">${state.cash.toFixed(0)}M</span>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground">
            FACT <span className="text-gold font-bold">{state.factories.filter(f=>f.status==="active").length}</span>
            <span className="text-muted-foreground">/{state.factories.length}</span>
          </div>
        </div>
      </header>

      {/* Main 3-column layout */}
      <div className="flex-1 flex min-h-0">
        {/* Left column */}
        <aside className="w-48 shrink-0 border-r border-panel bg-panel-darker p-3 flex flex-col gap-4 overflow-y-auto">
          <MapModeSelector />
          <SidePanelLauncher />
        </aside>

        {/* Center: map or active panel overlay */}
        <main className="flex-1 min-w-0 flex flex-col relative">
          <div className="flex-1 min-h-0 p-3">
            <USMap />
          </div>

          {/* Panel overlay (slides up from bottom when active) */}
          {activePanel && (
            <div className="absolute top-3 left-3 right-3 bottom-3 bg-panel border border-panel rounded-lg shadow-2xl flex flex-col overflow-hidden z-20" data-testid={`active-panel-${activePanel}`}>
              {activePanel === "fed" && <FedPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "budget" && <BudgetPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "laws" && <LegislationPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "trade" && <TradePanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "tech" && <TechTreePanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "lobby" && <LobbyPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "win" && <WinPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "stockpile" && <StockpilePanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "factories" && <FactoriesPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
              {activePanel === "deals" && <TradeDealsPanel onClose={() => dispatch({ type: "SET_PANEL", panel: null })} />}
            </div>
          )}
        </main>

        {/* Right column */}
        <aside className="w-64 shrink-0 border-l border-panel bg-panel-darker p-3 flex flex-col gap-3 overflow-y-auto">
          <MediaFeed />
          <StockTicker />
          <TickLog />
        </aside>
      </div>

      {/* Bottom HUD */}
      <BottomHUD />

      {/* State drawer */}
      {state.ui.selectedStateId && <StatePanel />}

      {/* City drawer */}
      {state.ui.selectedCityId && <CityPanel />}

      {/* Event modal */}
      <EventModal />
    </div>
  );
}

function TickLog() {
  const { state } = useGame();
  return (
    <div className="bg-panel border border-panel rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-panel bg-panel-darker">
        <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Event Log</div>
      </div>
      <div className="p-2 space-y-0.5 text-[10px] font-mono text-muted-foreground max-h-[180px] overflow-y-auto">
        {state.tickLog.slice(0, 25).map((l, i) => (
          <div key={i} className="truncate">{l}</div>
        ))}
      </div>
    </div>
  );
}

export default function GameScreen() {
  const [, params] = useRoute<{ scenario: string }>("/play/:scenario");
  const scenario = (params?.scenario as ScenarioId) || "2024";
  return (
    <GameProvider scenario={scenario}>
      <GameInner />
    </GameProvider>
  );
}
