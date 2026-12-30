import React, { useState } from 'react';
import { BookOpen, Calculator, Zap, Users, TrendingUp } from 'lucide-react';
import { YearProjection } from '../types/fiscal';

interface MacroTheoryModalProps {
  currentProjection: YearProjection;
}

export const MacroTheoryModal: React.FC<MacroTheoryModalProps> = ({ currentProjection }) => {
  // Mini interactive Domar solver initialized to 2026 CBO Extended Baseline (stored as strings so '-' / '.' edit smoothly)
  const [rawB0, setRawB0] = useState<string>('101.0');
  const [rawR, setRawR] = useState<string>('1.7');
  const [rawG, setRawG] = useState<string>('1.8');
  const [rawD, setRawD] = useState<string>('2.5');

  const parseDraft = (val: string) => {
    const parsed = parseFloat(val);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const calcB0 = parseDraft(rawB0);
  const calcR = parseDraft(rawR);
  const calcG = parseDraft(rawG);
  const calcD = parseDraft(rawD);

  // Exact discrete-time Domar change in debt-to-GDP in 1 year:
  // Δb = [(r - g) / (1 + g)] · b₀ + d
  const growthDenom = Math.max(0.5, 1 + calcG / 100);
  const deltaB = (((calcR - calcG) / 100) / growthDenom) * calcB0 + calcD;
  const b1 = Math.max(0, calcB0 + deltaB);

  // Steady state debt ratio if g > r and d > 0: b* = d · (1 + g) / (g - r)
  const isGrowthExceedingRate = calcG > calcR;
  const steadyStateDebt =
    isGrowthExceedingRate && calcD > 0
      ? Math.round(((calcD * growthDenom) / ((calcG - calcR) / 100)) * 10) / 10
      : null;

  // Live 2056 substitution from student's active projection
  const liveDenom = Math.max(0.5, 1 + currentProjection.realGdpGrowthRate / 100);
  const liveDeltaB =
    (((currentProjection.realInterestRate - currentProjection.realGdpGrowthRate) / 100) / liveDenom) *
      currentProjection.debtToGdp +
    currentProjection.primaryDeficitPctGDP;
  const roundedLiveDeltaB = Math.round(liveDeltaB * 100) / 100;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900/60 p-6 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-2">
          <BookOpen className="w-4 h-4" />
          <span>MACROECONOMIC THEORY &amp; ANALYTICAL TOOLKIT (2026–2056)</span>
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          Theoretical Foundations for Intermediate Macroeconomics
        </h2>
        <p className="text-slate-300 text-sm mt-2 leading-relaxed">
          Master the formal models governing sovereign debt dynamics, PAYGO demographic transitions, post-OBBBA fiscal sustainability, and task-based AI factor-share shifts.
        </p>
      </div>

      {/* Module 1: The Domar Sovereign Debt Equation */}
      <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            <span>1. The Domar Debt Sustainability Equation</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">Core Identity</span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          Formulated by Evsey Domar (1944) and Blanchard (2019), the law of motion governing how the sovereign debt-to-GDP ratio (<code className="font-mono text-amber-300">b = B / Y</code>) evolves from year <code className="font-mono text-slate-200">t − 1</code> to <code className="font-mono text-slate-200">t</code> is:
        </p>

        {/* Math Display */}
        <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-center font-mono text-base text-amber-300 overflow-x-auto tabular-nums">
          Δ(B / Y)ₜ = [(rₜ − gₜ) / (1 + gₜ)] · (B / Y)ₜ₋₁ + (Dₜ / Yₜ)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300 pt-2">
          <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800/80">
            <strong className="text-amber-400 block mb-1">The Snowball (r − g):</strong>
            If the effective real interest rate (<code className="font-mono">r</code>) exceeds real GDP growth (<code className="font-mono">g</code>), existing debt compounds faster than the tax base. Primary surpluses are required merely to keep <code className="font-mono">B / Y</code> constant.
          </div>
          <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800/80">
            <strong className="text-cyan-400 block mb-1">Primary Deficit (D / Y):</strong>
            Non-interest outlays minus federal revenues (2.5% of GDP in FY2026 following the July 2025 OBBBA tax extensions). Positive primary deficits add new principal every year.
          </div>
          <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800/80">
            <strong className="text-emerald-400 block mb-1">Growth Dilution (g &gt; r):</strong>
            When real GDP growth outpaces real borrowing costs (<code className="font-mono">g &gt; r</code>), denominator expansion erodes past debt ratios, converging to a finite steady state if primary deficits remain bounded.
          </div>
        </div>

        {/* Live Calculation from Student's Current Scenario */}
        <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/30 text-xs">
          <span className="font-semibold text-amber-300 block mb-1">
            Live Substitution with Your Active Plan (2056 Horizon):
          </span>
          <p className="font-mono text-slate-200 tabular-nums leading-relaxed">
            Δ(B / Y)₂₀₅₆ = [({currentProjection.realInterestRate}% − {currentProjection.realGdpGrowthRate}%) / (1 + {(currentProjection.realGdpGrowthRate / 100).toFixed(3)})] × {currentProjection.debtToGdp}% + ({currentProjection.primaryDeficitPctGDP}%) =
            <strong className="text-amber-400 font-bold ml-1.5">
              {roundedLiveDeltaB > 0 ? `+${roundedLiveDeltaB}%` : `${roundedLiveDeltaB}%`} of GDP per year
            </strong>
          </p>
        </div>
      </div>

      {/* Module 2: Interactive Domar Sandbox Calculator */}
      <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-400" />
            <span>2. Interactive Domar Debt Solver</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">Initialized to FY2026 CBO Baseline (b₀ = 101%)</span>
        </div>
        <p className="text-xs text-slate-300">
          Experiment with initial debt (<code className="font-mono">b₀</code>), real interest rate (<code className="font-mono">r</code>), real GDP growth (<code className="font-mono">g</code>), and primary deficit (<code className="font-mono">d</code>; enter negative values for a primary surplus):
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div>
            <label className="text-slate-400 block mb-1">Initial Debt b₀ (% GDP):</label>
            <input
              type="number"
              step="1"
              value={rawB0}
              onChange={(e) => setRawB0(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white tabular-nums focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Real Rate r (%):</label>
            <input
              type="number"
              step="0.1"
              value={rawR}
              onChange={(e) => setRawR(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white tabular-nums focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Real Growth g (%):</label>
            <input
              type="number"
              step="0.1"
              value={rawG}
              onChange={(e) => setRawG(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white tabular-nums focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="text-slate-400 block mb-1">Primary Deficit d (%):</label>
            <input
              type="number"
              step="0.1"
              value={rawD}
              onChange={(e) => setRawD(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white tabular-nums focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-400 block">Next Year&apos;s Debt-to-GDP (b₁):</span>
            <span className={`text-xl font-bold ${deltaB > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {(Math.round(b1 * 100) / 100).toFixed(2)}% ({deltaB > 0 ? `+${(Math.round(deltaB * 100) / 100).toFixed(2)}%` : `${(Math.round(deltaB * 100) / 100).toFixed(2)}%`})
            </span>
          </div>

          <div className="sm:text-right">
            <span className="text-slate-400 block">Long-Run Equilibrium Regime (b*):</span>
            <span className="text-sm font-semibold text-slate-200">
              {steadyStateDebt !== null ? (
                <span className="text-amber-300 font-bold">Converges to {steadyStateDebt}% of GDP (g &gt; r)</span>
              ) : deltaB <= 0 ? (
                <span className="text-emerald-400 font-bold">Debt Ratio Declining (Primary Surplus Pays Down Debt)</span>
              ) : (
                <span className="text-rose-400 font-bold">Unstable Snowball Spiral (r ≥ g with Primary Deficit)</span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Module 3: Can AI "Grow Us Out of Debt"? */}
      <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-400" />
          <span>3. The AI Productivity Paradox: Can We Grow Out of Debt?</span>
        </h3>

        <div className="space-y-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
          <p>
            With US GDP growth accelerating on hyperscale AI investment in 2026, policymakers frequently argue that artificial intelligence will expand economic output rapidly enough to close the fiscal gap without tax increases or benefit reforms. Formal macro modeling highlights two structural counter-forces:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
              <h4 className="font-bold text-cyan-400 mb-2">A. Wage-Indexing Entitlement Feedback (AIME)</h4>
              <p className="text-slate-300 leading-relaxed mb-2">
                Initial Social Security benefits are indexed to the <em>National Average Wage Index</em> via Average Indexed Monthly Earnings (AIME).
              </p>
              <p className="text-slate-400 leading-relaxed">
                When AI raises economy-wide real wages, FICA payroll tax revenues rise immediately—pushing back the Q4 2032 OASI cliff slightly—but over a 15-to-25-year horizon, newly retiring cohorts qualify for proportionally larger statutory benefit checks.
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
              <h4 className="font-bold text-rose-400 mb-2">B. Factor-Share Compression (wL / Y vs ΠK / Y)</h4>
              <p className="text-slate-300 leading-relaxed mb-2">
                In Acemoglu &amp; Restrepo&apos;s task-based framework, if autonomous AI displaces cognitive labor faster than new labor-intensive tasks emerge, the <strong>labor share of national income</strong> (<code className="font-mono text-rose-300">wL / Y</code>) falls while the capital/compute share (<code className="font-mono text-amber-300">ΠK / Y</code>) rises.
              </p>
              <p className="text-slate-400 leading-relaxed">
                Because Social Security and Medicare Part A rely on labor payroll taxes (capped at $184,500 in 2026 for OASDI), a falling labor share starves trust funds even while headline GDP (<code className="font-mono">Y</code>) surges.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Module 4: Baumol's Cost Disease vs Clinical AI & IRA Drug Negotiation */}
      <div className="bg-slate-900/40 p-6 rounded-xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" />
          <span>4. Baumol&apos;s Cost Disease &amp; Healthcare Expenditure</span>
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          William Baumol (1967) demonstrated that in labor-intensive service sectors like medical care, wages must rise alongside high-productivity tech and manufacturing sectors to retain workers, even when bedside clinical output per hour grows slowly—driving federal Medicare and Medicaid spending faster than GDP.
        </p>

        <div className="p-4 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
          <strong className="text-indigo-400 block mb-1">The 2026 Clinical AI &amp; Negotiated Pricing Inflection:</strong>
          In January 2026, the first 10 Medicare Part D negotiated drug prices took effect while hospital systems deployed multimodal clinical AI for diagnostic imaging, ambient charting, and prior-authorization automation. Sustaining productivity gains inside healthcare delivery is essential to bending the post-2033 Medicare HI expenditure curve.
        </div>
      </div>
    </div>
  );
};
