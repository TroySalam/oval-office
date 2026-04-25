import React, { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Menu, X, BarChart3 } from "lucide-react";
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
  const [mobileNav, setMobileNav] = useState<"none" | "left" | "right">("none");

  // Auto-close mobile drawers when a panel opens (so it shows full-width)
  useEffect(() => {
    if (activePanel) setMobileNav("none");
  }, [activePanel]);

  return (
    <div className="min-h-screen lg:h-full w-full flex flex-col bg-background lg:overflow-hidden">
      {/* Top Bar */}
      <header className="h-12 shrink-0 bg-panel-darker border-b border-panel flex items-center justify-between px-2 sm:px-4 gap-2 sm:gap-4">
        <div className="flex items-center gap-2 min-w-0">
          {/* Mobile menu toggle (left sidebar) */}
          <button
            type="button"
            aria-label="Toggle menu"
            className="lg:hidden p-2 -ml-1 rounded hover:bg-panel active:bg-panel/80"
            onClick={() => setMobileNav(mobileNav === "left" ? "none" : "left")}
            data-testid="mobile-menu"
          >
            {mobileNav === "left" ? <X size={18} /> : <Menu size={18} />}
          </button>
          <Flag size={16} className="text-gold shrink-0"/>
          <div className="text-sm font-bold tracking-tight">OVAL/OFFICE</div>
          <div className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{state.scenario} Scenario</div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <TimeControls />
          {/* Stats: hide some on small screens */}
          <div className="hidden sm:block text-[10px] font-mono text-muted-foreground">
            PC <span className="text-gold font-bold">{state.politicalCapital.toFixed(0)}</span>
          </div>
          <div className="hidden sm:block text-[10px] font-mono text-muted-foreground">
            APP <span className={state.approval > 50 ? "text-pos" : "text-neg"}>{state.approval.toFixed(0)}%</span>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground">
            CASH <span className="text-gold font-bold">${state.cash.toFixed(0)}M</span>
          </div>
          <div className="hidden sm:block text-[10px] font-mono text-muted-foreground">
            FACT <span className="text-gold font-bold">{state.factories.filter(f=>f.status==="active").length}</span>
            <span className="text-muted-foreground">/{state.factories.length}</span>
          </div>
          {/* Mobile right-drawer toggle (feed/ticker) */}
          <button
            type="button"
            aria-label="Toggle feed"
            className="lg:hidden p-2 -mr-1 rounded hover:bg-panel active:bg-panel/80"
            onClick={() => setMobileNav(mobileNav === "right" ? "none" : "right")}
            data-testid="mobile-feed"
          >
            {mobileNav === "right" ? <X size={18} /> : <BarChart3 size={18} />}
          </button>
        </div>
      </header>

      {/* Main layout: 3-column on desktop, stacked on mobile */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left column - desktop static, mobile slide-in drawer */}
        <aside
          className={`
            ${mobileNav === "left" ? "flex" : "hidden"} lg:flex
            fixed lg:relative inset-y-12 left-0 z-30 lg:z-auto
            w-64 lg:w-48 shrink-0
            border-r border-panel bg-panel-darker
            p-3 flex-col gap-4 overflow-y-auto
            shadow-2xl lg:shadow-none
          `}
        >
          <MapModeSelector />
          <SidePanelLauncher />
        </aside>

        {/* Backdrop for mobile drawers */}
        {mobileNav !== "none" && (
          <div
            className="lg:hidden fixed inset-0 top-12 bg-black/60 z-20"
            onClick={() => setMobileNav("none")}
          />
        )}

        {/* Center: map or active panel overlay */}
        <main className="flex-1 min-w-0 flex flex-col relative">
          {/* Map: fixed aspect on mobile so it isn't cramped, fills space on desktop */}
          <div className="p-2 sm:p-3" style={{ minHeight: "60vh" }}>
            <div className="h-[60vh] lg:h-full w-full">
              <USMap />
            </div>
          </div>

          {/* Mobile-only: stack feed/ticker/log below the map (also accessible via right drawer button) */}
          <div className="lg:hidden px-2 pb-2 flex flex-col gap-3">
            <MediaFeed />
            <StockTicker />
            <TickLog />
          </div>

          {/* Panel overlay */}
          {activePanel && (
            <div className="fixed lg:absolute top-12 lg:top-3 left-0 lg:left-3 right-0 lg:right-3 bottom-0 lg:bottom-3 bg-panel border border-panel lg:rounded-lg shadow-2xl flex flex-col overflow-hidden z-40" data-testid={`active-panel-${activePanel}`}>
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

        {/* Right column - desktop static, mobile slide-in drawer */}
        <aside
          className={`
            ${mobileNav === "right" ? "flex" : "hidden"} lg:flex
            fixed lg:relative inset-y-12 right-0 z-30 lg:z-auto
            w-72 lg:w-64 shrink-0
            border-l border-panel bg-panel-darker
            p-3 flex-col gap-3 overflow-y-auto
            shadow-2xl lg:shadow-none
          `}
        >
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
