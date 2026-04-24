import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import StartScreen from "@/pages/StartScreen";
import GameScreen from "@/pages/GameScreen";
import GameOverScreen from "@/pages/GameOverScreen";
import LeaderboardPage from "@/pages/LeaderboardPage";
import NotFound from "@/pages/not-found";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={StartScreen} />
      <Route path="/play/:scenario" component={GameScreen} />
      <Route path="/leaderboard" component={LeaderboardPage} />
      <Route path="/game-over" component={GameOverScreen} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Force dark mode on mount — no toggle for this game.
  if (typeof document !== "undefined") {
    document.documentElement.classList.add("dark");
  }
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        <Toaster />
        <Router hook={useHashLocation}>
          <AppRouter />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
