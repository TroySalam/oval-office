import React, { useMemo, useState } from "react";
import { useGame } from "@/game/context";
import type { Bill } from "@/game/types";
import { Info, X, Gavel } from "lucide-react";

export default function LegislationPanel({ onClose }: { onClose: () => void }) {
  const { state, dispatch, getBillTemplates } = useGame();
  const [tab, setTab] = useState<"propose" | "active" | "history">("propose");
  const templates = useMemo(() => getBillTemplates(), [getBillTemplates]);

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="flex items-start justify-between pb-3 border-b border-panel">
        <div>
          <div className="text-lg font-bold">Congress</div>
          <div className="text-[11px] font-mono text-muted-foreground mt-1 flex gap-1">
            <Info size={12} className="mt-0.5 shrink-0"/>
            <span>Propose bills using political capital. Senate needs 60 votes to beat filibuster.</span>
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover-elevate rounded"><X size={16} /></button>
      </div>

      {/* Congress composition */}
      <div className="space-y-2">
        <CompositionBar label="House" dem={state.congress.houseDem} rep={state.congress.houseRep} total={435} />
        <CompositionBar label="Senate" dem={state.congress.senateDem} rep={state.congress.senateRep} total={100} filibuster />
      </div>

      <div className="flex items-center gap-2 text-sm font-mono">
        <Tab active={tab === "propose"} onClick={() => setTab("propose")}>Propose</Tab>
        <Tab active={tab === "active"} onClick={() => setTab("active")}>Active ({state.congress.activeBills.length})</Tab>
        <Tab active={tab === "history"} onClick={() => setTab("history")}>History</Tab>
      </div>

      {tab === "propose" && (
        <div className="space-y-2">
          <div className="text-[11px] font-mono text-muted-foreground">
            Political Capital: <span className="text-gold">{state.politicalCapital.toFixed(0)}</span>
          </div>
          {templates.map((b) => <BillCard key={b.id} b={b} canAfford={state.politicalCapital >= b.politicalCost}
            onPropose={() => dispatch({ type: "PROPOSE_BILL", bill: b })} />)}
        </div>
      )}

      {tab === "active" && (
        <div className="space-y-2">
          {state.congress.activeBills.length === 0 && <div className="text-xs text-muted-foreground italic">No bills in voting.</div>}
          {state.congress.activeBills.map((b) => <BillCard key={b.id} b={b} readonly />)}
        </div>
      )}

      {tab === "history" && (
        <div className="space-y-1">
          {[...state.congress.passedBills.slice().reverse(), ...state.congress.failedBills.slice().reverse()].slice(0, 20).map((b) => (
            <div key={b.id} className="p-2 rounded border border-panel flex items-center justify-between text-xs font-mono">
              <span>{b.title}</span>
              <span className={b.status === "passed" ? "text-pos" : "text-neg"}>{b.status.toUpperCase()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Tab({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded text-xs font-mono uppercase tracking-wide border hover-elevate ${
        active ? "bg-primary/20 text-primary border-primary/50" : "border-panel text-muted-foreground"
      }`}
    >{children}</button>
  );
}

function CompositionBar({ label, dem, rep, total, filibuster }: { label: string; dem: number; rep: number; total: number; filibuster?: boolean }) {
  const demPct = (dem/total)*100;
  const repPct = (rep/total)*100;
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span><span className="text-dem">D {dem}</span> · <span className="text-rep">R {rep}</span></span>
      </div>
      <div className="relative h-3 flex rounded-sm overflow-hidden bg-panel border border-panel">
        <div style={{ width: `${demPct}%`, background: "hsl(220 80% 45%)" }} />
        <div style={{ width: `${repPct}%`, background: "hsl(0 70% 50%)" }} />
        {filibuster && (
          <div className="absolute top-0 bottom-0" style={{ left: "60%", borderLeft: "2px dashed hsl(42 96% 51% / 0.6)" }} title="60-vote filibuster threshold"/>
        )}
      </div>
    </div>
  );
}

function BillCard({ b, canAfford, onPropose, readonly }: { b: Bill; canAfford?: boolean; onPropose?: () => void; readonly?: boolean }) {
  return (
    <div className="p-3 rounded border border-panel bg-panel/60">
      <div className="flex items-start justify-between mb-1">
        <div>
          <div className="text-sm font-semibold">{b.title}</div>
          <div className="text-[11px] text-muted-foreground">{b.description}</div>
        </div>
        {!readonly && (
          <button
            onClick={onPropose}
            disabled={!canAfford}
            className={`ml-2 px-2.5 py-1 text-[11px] font-mono rounded border flex items-center gap-1 ${
              canAfford ? "bg-primary/20 border-primary/50 text-primary hover-elevate" : "opacity-40 border-panel cursor-not-allowed"
            }`}
            data-testid={`btn-propose-${b.id}`}
          >
            <Gavel size={11} /> {b.politicalCost} PC
          </button>
        )}
      </div>
      <div className="flex gap-2 text-[10px] font-mono mt-2">
        <Support label="House" v={b.houseSupport} threshold={50} />
        <Support label="Senate" v={b.senateSupport} threshold={60} />
      </div>
      <div className="mt-2 space-y-0.5">
        {b.effects.map((e, i) => (
          <div key={i} className="text-[10px] font-mono text-muted-foreground">• {e.label}</div>
        ))}
      </div>
      {readonly && (
        <div className="mt-2 text-[11px] font-mono text-gold">
          {b.status === "voting" ? `In voting · month ${b.monthsInVoting+1}/3` : b.status}
        </div>
      )}
    </div>
  );
}

function Support({ label, v, threshold }: { label: string; v: number; threshold: number }) {
  const ok = v >= threshold;
  return (
    <div className={`px-2 py-0.5 rounded border ${ok ? "border-pos/40 text-pos" : "border-neg/40 text-neg"}`}>
      {label}: {v.toFixed(0)} / {threshold}
    </div>
  );
}
