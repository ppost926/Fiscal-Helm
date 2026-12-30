import React from 'react';
import {
  SimulationResult,
  PriorityId,
  PolicyOption,
  RealTime2026Indicators,
  FiscalTransmissionChannels,
} from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';
import { ShipHelmGauge } from './ShipHelmGauge';
import { D3TrajectoryChart } from './D3TrajectoryChart';
import { D3GdpHeatmap } from './D3GdpHeatmap';
import { EconomicConditions2025Bar } from './EconomicConditions2025Bar';
import {
  Compass,
  Layers,
  Sliders,
  Award,
  ArrowRight,
  GraduationCap,
  TrendingUp,
  Cpu,
} from 'lucide-react';

interface FiscalHelmDashboardProps {
  result: SimulationResult;
  selectedPriorityIds: PriorityId[];
  enactedPolicyIds: string[];
  catalog: PolicyOption[];
  indicators: RealTime2026Indicators;
  transmission: FiscalTransmissionChannels;
  aiProductivityMultiplier: number;
  laborShareAdjustment: number;
  activePreset?: string;
  onSelectPreset: (presetKey: string) => void;
  onOpenDeck: () => void;
  onOpenSandbox: () => void;
  onOpenTheory: () => void;
  onOpenScorecard: () => void;
  onOpenAssignment: () => void;
  onChangePriorities: () => void;
}

export const FiscalHelmDashboard: React.FC<FiscalHelmDashboardProps> = ({
  result,
  selectedPriorityIds,
  enactedPolicyIds,
  catalog,
  indicators,
  transmission,
  aiProductivityMultiplier,
  laborShareAdjustment,
  activePreset,
  onSelectPreset,
  onOpenDeck,
  onOpenSandbox,
  onOpenTheory,
  onOpenScorecard,
  onOpenAssignment,
  onChangePriorities,
}) => {
  const [visualMode, setVisualMode] = React.useState<'both' | 'trajectory' | 'heatmap'>('both');
  const enactedPolicies = catalog.filter((p) => enactedPolicyIds.includes(p.id));
  const finalYearProj = result.projections[result.projections.length - 1];

  // Debt delta vs baseline: negative = debt reduced (good), positive = debt increased (worse)
  const debtDeltaVsBaseline = Math.round((result.debt2056 - result.baselineDebt2056) * 10) / 10;
  const formattedDebtDelta =
    debtDeltaVsBaseline < 0
      ? `${debtDeltaVsBaseline} pts GDP`
      : debtDeltaVsBaseline > 0
      ? `+${debtDeltaVsBaseline} pts GDP`
      : '0.0 pts (Baseline)';

  return (
    <div className="space-y-6">
      {/* Fall 2026 Macro Context Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
        {/* Thematic Background Image with measured scrim */}
        <div className="absolute inset-0 pointer-events-none opacity-25 overflow-hidden">
          <img
            src="/src/assets/images/fiscal_ship_helm_1790621942530.jpg"
            alt="Fiscal Ship navigating macro debt curves and AI frontier"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/60" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-2">
            <Compass className="w-4 h-4" />
            <span>2026–2056 CBO LONG-TERM BUDGET OUTLOOK</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight text-balance">
            Steer the US Economy Beyond the Debt Shoals
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm mt-3 leading-relaxed">
            It is late 2026. Following the July 2025 enactment of H.R. 1 (the <em>One Big Beautiful Bill Act</em>), US federal debt held by the public has crossed <strong className="text-white">101% of GDP ($32.1T)</strong> alongside a $33.0T Q3 annualized economy. Under the 2026 CBO extended baseline, public debt is projected to surge to <strong className="text-rose-400">175% of GDP by 2056</strong> as net interest climbs from 3.3% to 6.9% of GDP and the Social Security (Q4 2032) and Medicare Part A (Q2 2033) trust funds approach depletion.
          </p>

          {/* Quick Metrics Unboxed Row */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 pt-4 border-t border-slate-800 text-xs text-slate-400 tabular-nums">
            <div>
              2026 Public Debt: <strong className="text-white">101% GDP ($32.1T)</strong>
            </div>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <div>
              FY26 Unified Deficit: <strong className="text-amber-400">5.8% GDP ($1.9T)</strong>
            </div>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <div>
              Net Interest: <strong className="text-rose-400">3.3% GDP ($1.05T)</strong>
            </div>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <div>
              OASI / HI Cliffs: <strong className="text-amber-400">Q4 2032 / Q2 2033</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Fall 2026 Real-Time Economic Conditions & Fiscal Transmission Bar */}
      <EconomicConditions2025Bar
        indicators={indicators}
        transmission={transmission}
        activePreset={activePreset}
        onSelectPreset={onSelectPreset}
        onOpenSandbox={onOpenSandbox}
      />

      {/* Governing Priorities Status Bar */}
      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-mono text-slate-400">
            Active Mandate:
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
            {selectedPriorityIds.map((pId, idx) => {
              const priority = GOVERNING_PRIORITIES.find((gp) => gp.id === pId);
              const score = result.priorityScores[pId] || 0;
              return (
                <React.Fragment key={pId}>
                  {idx > 0 && <span aria-hidden="true" className="text-slate-700">·</span>}
                  <div className="flex items-center gap-1.5 text-slate-200">
                    <span className="font-medium">{priority?.title}</span>
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums ${
                        score > 0 ? 'text-emerald-400' : score < 0 ? 'text-rose-400' : 'text-slate-500'
                      }`}
                    >
                      ({score > 0 ? `+${score}` : score})
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-4 self-start sm:self-auto shrink-0">
          <button
            onClick={onOpenScorecard}
            className="text-xs text-slate-300 hover:text-amber-400 font-medium transition-colors whitespace-nowrap flex items-center gap-1 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Executive Scorecard</span>
          </button>
          <button
            onClick={onChangePriorities}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Change Priorities &rarr;
          </button>
        </div>
      </div>

      {/* Interactive Nautical Ship Helm & Dynamic Clocks */}
      <ShipHelmGauge result={result} onOpenTheory={onOpenTheory} />

      {/* Macro Visualization Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Macroeconomic Visualization Suite (2026–2056)</span>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setVisualMode('both')}
            className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              visualMode === 'both'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Combined View</span>
          </button>
          <button
            onClick={() => setVisualMode('trajectory')}
            className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              visualMode === 'trajectory'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Debt Trajectory</span>
          </button>
          <button
            onClick={() => setVisualMode('heatmap')}
            className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              visualMode === 'heatmap'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>AI Growth Heatmap</span>
          </button>
        </div>
      </div>

      {/* D3.js Interactive Trajectory Chart with Policy Inflection Milestones */}
      {(visualMode === 'both' || visualMode === 'trajectory') && (
        <D3TrajectoryChart
          projections={result.projections}
          baseline2056={result.baselineDebt2056}
          active2056={result.debt2056}
          enactedPolicyIds={enactedPolicyIds}
          catalog={catalog}
          oasiDepletionYear={result.oasiDepletionYear}
          hiDepletionYear={result.hiDepletionYear}
        />
      )}

      {/* D3.js GDP Growth & AI Productivity Heatmap Overlay */}
      {(visualMode === 'both' || visualMode === 'heatmap') && (
        <D3GdpHeatmap
          projections={result.projections}
          enactedPolicyIds={enactedPolicyIds}
          catalog={catalog}
          aiProductivityMultiplier={aiProductivityMultiplier}
          laborShareAdjustment={laborShareAdjustment}
          indicators={indicators}
        />
      )}

      {/* Action Hub: Policy Deck, Sandbox, & Canvas Lab Callouts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Policy Deck Shortcut Card */}
        <div
          onClick={onOpenDeck}
          className="p-5 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/70 hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4" />
                <span>Policy Deck ({enactedPolicies.length} Active)</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
            </div>

            <h3 className="text-base font-bold text-white mb-2">
              Browse 2026 Fiscal Proposals
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Enact 20 structural proposals spanning Social Security 2032 solvency, post-OBBBA tax reforms, AI compute excise taxes, and Medicare automation.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs text-slate-400 tabular-nums">
            <span>
              2056 Debt Shift:{' '}
              <strong
                className={
                  debtDeltaVsBaseline < 0
                    ? 'text-emerald-400'
                    : debtDeltaVsBaseline > 0
                    ? 'text-rose-400'
                    : 'text-slate-300'
                }
              >
                {formattedDebtDelta}
              </strong>
            </span>
            <span className="text-amber-400 font-semibold group-hover:underline whitespace-nowrap">
              Open Deck &rarr;
            </span>
          </div>
        </div>

        {/* Macro Sandbox Shortcut Card */}
        <div
          onClick={onOpenSandbox}
          className="p-5 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900/70 hover:border-slate-700 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-cyan-400 flex items-center gap-1.5">
                <Sliders className="w-4 h-4" />
                <span>Macro Wind Tunnel</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
            </div>

            <h3 className="text-base font-bold text-white mb-2">
              Stress-Test AI, Labor Share &amp; Rates (r)
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Test how Fall 2026 inflation (3.7%), Treasury yields (4.4%), AI TFP surges, and labor-share shifts alter the Domar debt curve.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs text-slate-400 tabular-nums">
            <span>
              Rate (r): <strong className="text-amber-400">{finalYearProj?.realInterestRate}%</strong>
              {' · '}Growth (g): <strong className="text-cyan-400">{finalYearProj?.realGdpGrowthRate}%</strong>
            </span>
            <span className="text-cyan-400 font-semibold group-hover:underline whitespace-nowrap">
              Open Sandbox &rarr;
            </span>
          </div>
        </div>

        {/* Canvas Student Assignment Shortcut Card */}
        <div
          onClick={onOpenAssignment}
          className="p-5 rounded-xl border border-amber-500/40 bg-gradient-to-b from-amber-500/10 via-slate-900/40 to-slate-900/60 hover:bg-slate-900/80 hover:border-amber-400 transition-all cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-amber-300 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>Canvas Assignment (100 Pts)</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
            </div>

            <h3 className="text-base font-bold text-white mb-2">
              Complete Individual Lab Report
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Answer the 4 macro analytical prompts, generate your verified submission key, and copy your text or export PDF for Canvas LMS.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-mono">
              Grade: <strong className="text-amber-400">{result.fiscalSustainabilityGrade}</strong>
            </span>
            <span className="text-amber-400 font-semibold group-hover:underline whitespace-nowrap">
              Open Assignment &rarr;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
