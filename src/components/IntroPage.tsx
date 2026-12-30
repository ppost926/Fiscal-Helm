import React from 'react';
import {
  Compass,
  Layers,
  Sliders,
  GraduationCap,
  BookOpen,
  ArrowRight,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { PriorityId } from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';

interface IntroPageProps {
  selectedPriorityIds: PriorityId[];
  enactedCount: number;
  debt2056: number;
  baselineDebt2056: number;
  oasiDepletionYear: number;
  hiDepletionYear: number;
  onStartPriorities: () => void;
  onOpenHelm: () => void;
  onOpenDeck: () => void;
  onOpenSandbox: () => void;
  onOpenTheory: () => void;
  onOpenAssignment: () => void;
}

export const IntroPage: React.FC<IntroPageProps> = ({
  selectedPriorityIds,
  enactedCount,
  debt2056,
  baselineDebt2056,
  oasiDepletionYear,
  hiDepletionYear,
  onStartPriorities,
  onOpenHelm,
  onOpenDeck,
  onOpenSandbox,
  onOpenTheory,
  onOpenAssignment,
}) => {
  const activePriorityTitles = selectedPriorityIds
    .map((id) => GOVERNING_PRIORITIES.find((p) => p.id === id)?.title)
    .filter(Boolean);

  const workflowSteps = [
    {
      index: '01.',
      title: 'Choose Your 3 Governing Priorities',
      icon: Compass,
      accentClass: 'text-amber-400',
      description:
        'Select three macroeconomic philosophies (such as Fiscal Prudence, Intergenerational Safety Net, or AI Innovation) to establish the mandate your final package will be graded against.',
      actionLabel: 'Set Priorities',
      onClick: onStartPriorities,
      statusText: `${selectedPriorityIds.length}/3 selected`,
    },
    {
      index: '02.',
      title: 'Enact Reforms in the Policy Deck',
      icon: Layers,
      accentClass: 'text-cyan-400',
      description:
        'Review 20 federal tax, entitlement, healthcare, AI, and defense proposals scored to 2026 CBO benchmarks. Enact at least 4 reforms to bend the 2056 debt path and avert trust fund cliffs.',
      actionLabel: 'Open Policy Deck',
      onClick: onOpenDeck,
      statusText: `${enactedCount} active`,
    },
    {
      index: '03.',
      title: 'Stress-Test in the Macro Sandbox',
      icon: Sliders,
      accentClass: 'text-emerald-400',
      description:
        'Adjust Fall 2026 CPI inflation (3.7%), unemployment (4.2%), 10-year Treasury yields (4.4%), AI productivity growth, and labor-share shifts (wL/Y) to test Domar (r − g) stability.',
      actionLabel: 'Open Sandbox',
      onClick: onOpenSandbox,
      statusText: '4 macro regimes',
    },
    {
      index: '04.',
      title: 'Complete & Submit Your Canvas Lab',
      icon: GraduationCap,
      accentClass: 'text-indigo-400',
      description:
        'Analyze your results in the Executive Scorecard, write 4 analytical reflections (75+ words each) citing your live simulation data, and copy your verified report or print a PDF for Canvas.',
      actionLabel: 'Open Canvas Lab',
      onClick: onOpenAssignment,
      statusText: '100-pt lab report',
    },
  ];

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      {/* Hero Split Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-400 font-mono mb-3">
              <span>Intermediate Macroeconomics</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>2026–2056 US Fiscal Simulation</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight text-balance">
              Welcome to Fiscal Helm: Steer US Debt, Demographics &amp; the AI Economy
            </h1>

            <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed max-w-2xl">
              You are stepping into the role of Chief Macroeconomic Advisor in late 2026. Following the 2025 <em>One Big Beautiful Bill Act</em>, federal public debt has reached <strong className="text-white">101.0% of GDP ($32.1T)</strong> and is projected to climb to <strong className="text-rose-400">175.0% of GDP by 2056</strong>. Your task is to build a coherent legislative and macroeconomic strategy that stabilizes debt, protects entitlement solvency, and prepares the tax base for AI automation.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-3">
            <button
              onClick={onStartPriorities}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Start Step 1: Choose Priorities</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenHelm}
              className="px-5 py-2.5 rounded-lg text-sm font-medium bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Go to The Helm Dashboard</span>
            </button>

            <button
              onClick={onOpenTheory}
              className="px-4 py-2.5 rounded-lg text-xs font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Review Domar Theory</span>
            </button>
          </div>
        </div>

        {/* Hero Visual Panel with Scrim & CSS Fallback */}
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[260px] flex flex-col justify-end">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center">
            <Compass className="w-20 h-20 text-slate-800" aria-hidden="true" />
          </div>
          <img
            src="/src/assets/images/fiscal_ship_helm_1790621942530.jpg"
            alt="Ship helm navigating sovereign debt curves and the AI frontier"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center lg:h-full"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

          <div className="relative z-10 p-6 space-y-2">
            <span className="text-xs font-mono text-amber-400 block">
              Current Simulation Course
            </span>
            <div className="flex items-baseline justify-between gap-4 tabular-nums">
              <span className="text-2xl font-extrabold text-white font-mono">
                {debt2056}% GDP
              </span>
              <span className="text-xs text-slate-300 font-mono">
                2056 Baseline: {baselineDebt2056}%
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Active mandate: {activePriorityTitles.join(' · ') || 'None selected'}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Starting Baseline Strip (below hero split) */}
      <section aria-label="Starting Fall 2026 baseline metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-xs text-slate-400 block">FY2026 Public Debt</span>
            <strong className="text-xl font-bold font-mono text-white mt-1 block">
              101.0% GDP
            </strong>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              $32.1T held by the public
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-xs text-slate-400 block">2056 Baseline Projection</span>
            <strong className="text-xl font-bold font-mono text-rose-400 mt-1 block">
              {baselineDebt2056}% GDP
            </strong>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Net interest rises to 6.9% GDP
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-xs text-slate-400 block">Social Security (OASI) Cliff</span>
            <strong className="text-xl font-bold font-mono text-amber-400 mt-1 block">
              {oasiDepletionYear === 2032 ? 'Q4 2032' : oasiDepletionYear}
            </strong>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Triggers 22% benefit cut if unsolved
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
            <span className="text-xs text-slate-400 block">Medicare Part A (HI) Cliff</span>
            <strong className="text-xl font-bold font-mono text-indigo-300 mt-1 block">
              {hiDepletionYear === 2033 ? 'Q2 2033' : hiDepletionYear}
            </strong>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              11% hospital shortfall if unsolved
            </span>
          </div>
        </div>
      </section>

      {/* What You Need To Do: 4-Step Student Guide */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              What You Are To Do: Your 4-Step Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Follow these four stages in order—you can switch between tabs in the top bar anytime to refine your package.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {workflowSteps.map((step) => {
            const StepIcon = step.icon;
            return (
              <div
                key={step.index}
                className="p-6 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className={`text-xs font-mono font-semibold ${step.accentClass}`}>
                      {step.index} Step
                    </span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {step.statusText}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white flex items-center gap-2 mb-2">
                    <StepIcon className={`w-4 h-4 shrink-0 ${step.accentClass}`} />
                    <span>{step.title}</span>
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex justify-end">
                  <button
                    onClick={step.onClick}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Evaluation Objectives & Key Targets */}
      <section className="bg-slate-900/40 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span>Mission Targets &amp; Grading Criteria</span>
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Balanced Policy Tradeoffs Required
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
          <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800/90 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Stabilize Debt (≤ 105% of GDP)</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Earn an <strong className="text-slate-200">A- or higher</strong> sustainability grade by bending the 2056 Debt-to-GDP ratio below 105% (or ≤ 90% for an A / ≤ 75% for A+) through primary balance and growth reforms.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800/90 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-amber-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Fulfill Your 3 Priorities (≥ 75%)</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Every proposal carries ideological tradeoffs. Cutting deficits solely in ways that violate your three selected governing philosophies lowers your Priority Alignment score.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800/90 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-cyan-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Protect Trust Funds &amp; AI Base</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Extend Social Security OASI and Medicare HI solvency past 2045 while defending the federal revenue base against cognitive automation shifts (<code className="font-mono text-cyan-300">wL/Y</code>).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
