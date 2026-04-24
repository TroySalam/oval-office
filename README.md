# OVAL/OFFICE — US Modern Economic Grand Strategy

A deep, map-centric economic grand strategy game set in the United States. Blends the command-map UI of Hearts of Iron IV with the market-driven mechanics of Victoria 3, focused on fiscal policy, monetary policy, and legislation instead of military conquest.

## Features

### Core Simulation
- **Monthly tick simulation** with pause / 1× / 2× / 5× speeds
- **50-state hex-grid map** with 10 map modes: Political, Economic, Employment, Happiness, Cost of Living, Industry, Approval, Crime, Emissions, Trade Flow
- **Agent-style pops** grouped by profession × wealth class × political alignment with dynamic wages, happiness, and productivity

### Fiscal & Monetary Policy
- **Federal Reserve** — interest-rate slider, QE button, bond yields, auto credit ratings (AAA → JUNK) tied to debt-to-GDP
- **Federal Budget** — 7 allocation categories + total spending slider; R&D share drives tech progress
- **Bicameral Congress** — House/Senate composition bars, 60-vote filibuster, Political Capital, 10 bill templates (tax hikes/cuts, infrastructure, CHIPS, Green New Deal, tariffs, childcare, deregulation, etc.)

### Dynamic World
- **Trade panel** — 7 partners with tariff sliders, 5 trade nodes, relations tracker, 20-good price market
- **20 crisis events** with 3-option decision trees that auto-pause the game
- **Media feed** — Fox / MSNBC / NYT / WSJ / Reuters with tone-biased headlines
- **Stock ticker** — Dow / S&P / Nasdaq with sparklines and differentiated volatility
- **Tech tree** — 8 techs (AI, Fusion, Quantum, Biotech, Robotics, Smart Grid, 6G, Space) with prerequisites
- **Lobbies & Cabinet** appointments
- **State drawer** with full workforce / alignment breakdown

### Scenarios
- **2008 Financial Crisis** — credit crunch, tanking markets, rising unemployment
- **2020 Pandemic** — supply shock, unemployment spike
- **2024 Post-Inflation Recovery** — high rates, soft landing
- **2030 Sandbox** — peaceful starting conditions

### 7 Win Conditions
Economic Hegemony · Full Employment · Zero Poverty · Balanced Budget · Tech Supremacy · Green Transition · Debt Hawk

### Leaderboard
SQLite-backed score submission after every game over (victory / defeat / retire).

## Tech Stack
- **Frontend:** React + Vite + Tailwind CSS + shadcn/ui
- **State:** React Context + useReducer (full client-side simulation)
- **Backend:** Express + Drizzle ORM + SQLite (leaderboard only)
- **Routing:** Wouter with hash locations

## Running Locally

```bash
npm install
npm run dev
```

Then open http://localhost:5000

## Building for Production

```bash
npm run build
NODE_ENV=production node dist/index.cjs
```

## Controls
- **Space** — pause / resume
- **1 / 2 / 5** — set game speed
- Click any state on the map to inspect pops, wages, and alignment
- Use the map-mode radial to switch overlays
- Bottom HUD shows live GDP, unemployment, inflation, Fed rate, debt-to-GDP, approval, stock index

## License
MIT
