import React from 'react';
import {
  FiscalTransmissionChannels,
  MacroScenarioParameters,
  RealTime2026Indicators,
  YearProjection,
} from '../types/fiscal';
import { PRESET_SCENARIOS } from '../utils/macroModel';
import {
  Sliders,
  Cpu,
  DollarSign,
  Users,
  Flame,
  Activity,
  Percent,
  TrendingUp,
  RefreshCw,
  Scale,
} from 'lucide-react';

interface ScenarioSandboxProps {
  scenario: MacroScenarioParameters;
  onUpdateScenario: (newScenario: Partial<MacroScenarioParameters>) => void;
  onResetScenario: () => void;
  currentProjection: YearProjection;
  transmission2026: FiscalTransmissionChannels;
  onOpenTheory?: () => void;
}

function formatSignedPct(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Object.is(rounded, -0) || rounded === 0) return '0.0%';
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

export const ScenarioSandbox: React.FC<ScenarioSandboxProps> = ({
  scenario,
  onUpdateScenario,
  onResetScenario,
  currentProjection,
  transmission2026,
  onOpenTheory,
}) => {
  const indicators = scenario.indicators2026;

  const handleUpdateIndicator = (field: keyof RealTime2026Indicators, val: number) => {
    onUpdateScenario({
      indicators2026: {
        ...indicators,
        [field]: val,
      },
      presetScenarioName: undefined,
    });
  };

  const handleSelectPreset = (presetKey: string) => {
    const preset = PRESET_SCENARIOS[presetKey];
    if (preset) {
      onUpdateScenario(preset);
    }
  };

  // Net labor tax impact: positive unemploymentTaxRevenueLossPctGDP means revenue LOSS (negative budget impact)
  const netLaborTaxImpactPctGDP = -transmission2026.unemploymentTaxRevenueLossPctGDP;

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <Sliders className="w-4 h-4" />
            <span>FALL 2026 MACRO TRANSMISSION &amp; 30-YEAR STRESS-TESTING</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 self-start sm:self-auto">
            {onOpenTheory && (
              <button
                onClick={onOpenTheory}
                className="text-xs text-amber-400 hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Domar Theory &amp; Equations &rarr;
              </button>
            )}
            <button
              onClick={onResetScenario}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset to CBO Fall 2026 Baseline</span>
            </button>
          </div>
        </div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Macroeconomic Levers: Fall 2026 Indicators, Factor Shares &amp; Long-Term AI Shocks
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
          Fiscal outcomes are endogenous to the macroeconomy. Stress-test how Fall 2026 CPI inflation (3.7% YoY), unemployment (4.2%), real GDP growth (2.4% full-year; 3.4% Q3 SAAR), Treasury rollover yields (4.4%), and AI factor-share shifts transmit into federal outlays and revenues through 2056.
        </p>

        {/* Preset Selector */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-800 text-xs">
          <span className="text-slate-400 font-mono">Macroeconomic Regimes:</span>
          <button
            onClick={() => handleSelectPreset('cbo_2026_baseline')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer whitespace-nowrap ${
              scenario.presetScenarioName === 'cbo_2026_baseline'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            CBO Fall 2026 Baseline (3.7% CPI, 2.4% GDP)
          </button>
          <button
            onClick={() => handleSelectPreset('soft_landing')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer whitespace-nowrap ${
              scenario.presetScenarioName === 'soft_landing'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Disinflation Soft Landing (2.1% CPI, 3.7% 10Y)
          </button>
          <button
            onClick={() => handleSelectPreset('stagflation_shock')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer whitespace-nowrap ${
              scenario.presetScenarioName === 'stagflation_shock'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Stagflationary Shock (4.9% CPI, 5.6% Unemp)
          </button>
          <button
            onClick={() => handleSelectPreset('ai_productivity_boom')}
            className={`px-3 py-1.5 rounded-lg transition-colors font-medium cursor-pointer whitespace-nowrap ${
              scenario.presetScenarioName === 'ai_productivity_boom'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            AI Productivity Leap (+1.4% TFP, −1.2% wL/Y)
          </button>
        </div>
      </div>

      {/* Part 1: Real-Time Fall 2026 Economic Conditions (Sliders) */}
      <div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span>Section 1: Fall 2026 Macroeconomic Baseline Parameters</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. CPI Inflation Slider */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-rose-400 flex items-center gap-1 font-semibold">
                  <Flame className="w-3.5 h-3.5" />
                  <span>2026 CPI-U Inflation</span>
                </span>
                <span className="font-mono text-xs font-bold text-white tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {indicators.cpiInflationRate.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                BLS Sep 2026 headline CPI-U: 3.7% YoY (Core CPI 2.6%; triggers 3.6% Jan 2027 Social Security COLA).
              </p>
              <input
                type="range"
                min="1.0"
                max="6.0"
                step="0.1"
                value={indicators.cpiInflationRate}
                onChange={(e) => handleUpdateIndicator('cpiInflationRate', parseFloat(e.target.value))}
                className="w-full accent-rose-400 bg-slate-950 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 tabular-nums">
                <span>1.0%</span>
                <span>2.0% (Fed)</span>
                <span>3.7% (BLS)</span>
                <span>6.0%</span>
              </div>
            </div>

            <div className="pt-2 mt-3 border-t border-slate-800/80 text-[10px] text-slate-400">
              <strong className="text-slate-300">Fiscal Impact:</strong> Raises mandatory COLA outlays across OASI, federal pensions, and veterans&apos; benefits.
            </div>
          </div>

          {/* 2. Unemployment Rate Slider */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-amber-400 flex items-center gap-1 font-semibold">
                  <Users className="w-3.5 h-3.5" />
                  <span>2026 Unemployment</span>
                </span>
                <span className="font-mono text-xs font-bold text-white tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {indicators.unemploymentRate.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                BLS Sep 2026 U-3 rate: 4.2%, aligned with CBO&apos;s 4.2% noncyclical natural rate (NAIRU).
              </p>
              <input
                type="range"
                min="3.2"
                max="7.5"
                step="0.1"
                value={indicators.unemploymentRate}
                onChange={(e) => handleUpdateIndicator('unemploymentRate', parseFloat(e.target.value))}
                className="w-full accent-amber-400 bg-slate-950 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 tabular-nums">
                <span>3.2%</span>
                <span>4.2% (NAIRU)</span>
                <span>5.6%</span>
                <span>7.5%</span>
              </div>
            </div>

            <div className="pt-2 mt-3 border-t border-slate-800/80 text-[10px] text-slate-400">
              <strong className="text-slate-300">Fiscal Impact:</strong> Slack above 4.2% triggers UI/Medicaid stabilizers and shrinks FICA payroll tax receipts.
            </div>
          </div>

          {/* 3. Real GDP Growth 2026 Slider */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-cyan-400 flex items-center gap-1 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>2026 Real GDP Growth</span>
                </span>
                <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {indicators.realGdpGrowth2026.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                Full-year 2026 consensus: 2.4% real growth (BEA Q3 2026 advance hit 3.4% SAAR on AI capex).
              </p>
              <input
                type="range"
                min="-1.0"
                max="4.5"
                step="0.1"
                value={indicators.realGdpGrowth2026}
                onChange={(e) => handleUpdateIndicator('realGdpGrowth2026', parseFloat(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-950 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 tabular-nums">
                <span>-1.0%</span>
                <span>1.8% (Pot.)</span>
                <span>2.4% (2026)</span>
                <span>4.5%</span>
              </div>
            </div>

            <div className="pt-2 mt-3 border-t border-slate-800/80 text-[10px] text-slate-400">
              <strong className="text-slate-300">Fiscal Impact:</strong> Expands the B/Y denominator and raises progressive individual &amp; corporate tax receipts.
            </div>
          </div>

          {/* 4. 10-Yr Treasury Yield Slider */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-indigo-400 flex items-center gap-1 font-semibold">
                  <Percent className="w-3.5 h-3.5" />
                  <span>10-Yr Treasury Yield</span>
                </span>
                <span className="font-mono text-xs font-bold text-indigo-300 tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {indicators.tenYearTreasuryYield.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                Late-2026 benchmark 10-year yield: 4.4% (Oct 2026 FOMC target 3.75%–4.00%; OBBBA term premium).
              </p>
              <input
                type="range"
                min="2.5"
                max="6.5"
                step="0.1"
                value={indicators.tenYearTreasuryYield}
                onChange={(e) => handleUpdateIndicator('tenYearTreasuryYield', parseFloat(e.target.value))}
                className="w-full accent-indigo-400 bg-slate-950 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1 tabular-nums">
                <span>2.5%</span>
                <span>3.5%</span>
                <span>4.4% (2026)</span>
                <span>6.5%</span>
              </div>
            </div>

            <div className="pt-2 mt-3 border-t border-slate-800/80 text-[10px] text-slate-400">
              <strong className="text-slate-300">Fiscal Impact:</strong> Feeds directly into effective coupon rollover costs as pre-2022 Treasury notes mature.
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Long-Term Horizon Shocks (AI TFP, Real Rate r, AI Labor Share, Demographics) */}
      <div>
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-amber-400" />
          <span>Section 2: 2026–2056 Structural TFP, Factor-Share &amp; Demographic Drivers</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. AI Productivity & TFP Shock */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-cyan-400 flex items-center gap-1.5 font-semibold">
                  <Cpu className="w-4 h-4" />
                  <span>AI Productivity Surge</span>
                </span>
                <span className="font-mono text-xs font-bold text-white tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  +{scenario.aiProductivityMultiplier.toFixed(1)}% TFP/yr
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Annual Total Factor Productivity (TFP) contribution from frontier AI agents, autonomous workflows, and robotics through 2056.
              </p>

              <div className="space-y-2 mb-4">
                <input
                  type="range"
                  min="0.2"
                  max="2.0"
                  step="0.1"
                  value={scenario.aiProductivityMultiplier}
                  onChange={(e) =>
                    onUpdateScenario({
                      aiProductivityMultiplier: parseFloat(e.target.value),
                      presetScenarioName: undefined,
                    })
                  }
                  className="w-full accent-cyan-400 bg-slate-950 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono tabular-nums">
                  <span>0.2%</span>
                  <span>0.6% (CBO)</span>
                  <span>1.4% (Boom)</span>
                  <span>2.0%</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-300 block mb-0.5">Macro Mechanism:</strong>
              Lifts real GDP growth (g), narrowing (r − g). Yet higher average wages also raise future wage-indexed Social Security benefits after a lag.
            </div>
          </div>

          {/* 2. Real Interest Rate Regime (r) */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5 font-semibold">
                  <DollarSign className="w-4 h-4" />
                  <span>Real Interest Rate (r)</span>
                </span>
                <span className="font-mono text-xs font-bold text-white tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {scenario.realInterestRateRegime.toFixed(1)}% Real
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Long-run real portfolio rate on federal debt before sovereign risk premiums. Governs the Domar (r − g) compounding snowball.
              </p>

              <div className="space-y-2 mb-4">
                <input
                  type="range"
                  min="0.5"
                  max="3.5"
                  step="0.1"
                  value={scenario.realInterestRateRegime}
                  onChange={(e) =>
                    onUpdateScenario({
                      realInterestRateRegime: parseFloat(e.target.value),
                      presetScenarioName: undefined,
                    })
                  }
                  className="w-full accent-amber-400 bg-slate-950 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono tabular-nums">
                  <span>0.5%</span>
                  <span>1.7% (CBO)</span>
                  <span>2.6%</span>
                  <span>3.5%</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-300 block mb-0.5">Macro Mechanism:</strong>
              When r &gt; g, interest obligations compound faster than GDP, requiring primary surpluses merely to stabilize B/Y.
            </div>
          </div>

          {/* 3. AI Labor Share Shift (wL / Y) */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5 font-semibold">
                  <Scale className="w-4 h-4" />
                  <span>Labor Share Shift (wL/Y)</span>
                </span>
                <span className="font-mono text-xs font-bold text-white tabular-nums bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {formatSignedPct(scenario.laborShareAdjustment)} GDP
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                Test Acemoglu-Restrepo task displacement: does cognitive AI compress labor&apos;s share of national income toward capital/compute?
              </p>

              <div className="space-y-2 mb-4">
                <input
                  type="range"
                  min="-3.5"
                  max="1.0"
                  step="0.1"
                  value={scenario.laborShareAdjustment}
                  onChange={(e) =>
                    onUpdateScenario({
                      laborShareAdjustment: parseFloat(e.target.value),
                      presetScenarioName: undefined,
                    })
                  }
                  className="w-full accent-emerald-400 bg-slate-950 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono tabular-nums">
                  <span>−3.5% (Erode)</span>
                  <span>0.0% (Base)</span>
                  <span>+1.0% (Augment)</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-300 block mb-0.5">Macro Mechanism:</strong>
              Because OASI &amp; Medicare HI rely on FICA payroll taxes, negative wL/Y shifts erode revenue unless capital/compute bases are broadened.
            </div>
          </div>

          {/* 4. Demographic & Immigration Trajectory */}
          <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-indigo-400 flex items-center gap-1.5 font-semibold">
                  <Users className="w-4 h-4" />
                  <span>Demographic Trajectory</span>
                </span>
              </div>

              <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                Fertility and prime-age immigration govern labor force growth and PAYGO trust fund worker-to-beneficiary ratios.
              </p>

              <div className="space-y-2 mb-3">
                <button
                  onClick={() =>
                    onUpdateScenario({ demographicTrajectory: 'low_fertility', presetScenarioName: undefined })
                  }
                  className={`w-full p-2 rounded-lg text-left text-xs transition-colors border cursor-pointer ${
                    scenario.demographicTrajectory === 'low_fertility'
                      ? 'bg-rose-950/40 border-rose-500/80 text-rose-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-semibold block">Demographic Winter (TFR 1.40)</span>
                  <span className="text-[11px] opacity-80">Depletes OASI/HI 2 yrs earlier; lowers g</span>
                </button>

                <button
                  onClick={() =>
                    onUpdateScenario({ demographicTrajectory: 'baseline', presetScenarioName: undefined })
                  }
                  className={`w-full p-2 rounded-lg text-left text-xs transition-colors border cursor-pointer ${
                    scenario.demographicTrajectory === 'baseline'
                      ? 'bg-amber-950/40 border-amber-500/80 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-semibold block">2026 Trustees Base (TFR 1.60)</span>
                  <span className="text-[11px] opacity-80">OASI Q4 2032 · HI Q2 2033 baseline</span>
                </button>

                <button
                  onClick={() =>
                    onUpdateScenario({
                      demographicTrajectory: 'high_immigration_growth',
                      presetScenarioName: undefined,
                    })
                  }
                  className={`w-full p-2 rounded-lg text-left text-xs transition-colors border cursor-pointer ${
                    scenario.demographicTrajectory === 'high_immigration_growth'
                      ? 'bg-emerald-950/40 border-emerald-500/80 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="font-semibold block">Prime-Age Inflow (+850k/yr)</span>
                  <span className="text-[11px] opacity-80">Extends OASI +3 yrs; lifts growth g</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 leading-relaxed">
              <strong className="text-slate-300 block mb-0.5">Macro Mechanism:</strong>
              Prime-age workers contribute immediate FICA payroll taxes decades before drawing retirement benefits.
            </div>
          </div>
        </div>
      </div>

      {/* Live 2026 Transmission & 2056 Horizon Readout Card */}
      <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-mono text-amber-400">
            LIVE 2026 FISCAL TRANSMISSION &amp; 2056 DEBT OUTCOME
          </span>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            2056 (r − g) Spread: <strong className="text-slate-200">{formatSignedPct(currentProjection.rMinusGSpread)}</strong> · 2056 Unified Deficit: <strong className="text-slate-200">{currentProjection.unifiedDeficitPctGDP}% GDP</strong>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">COLA Outlay Shift</span>
            <span className="text-sm font-bold text-rose-400 tabular-nums">
              {formatSignedPct(transmission2026.inflationColaOutlaysPctGDP)} GDP
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Auto Stabilizers</span>
            <span className="text-sm font-bold text-amber-400 tabular-nums">
              {formatSignedPct(transmission2026.automaticStabilizersOutlaysPctGDP)} GDP
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Labor Tax Impact</span>
            <span
              className={`text-sm font-bold tabular-nums ${
                netLaborTaxImpactPctGDP < 0
                  ? 'text-rose-300'
                  : netLaborTaxImpactPctGDP > 0
                  ? 'text-emerald-400'
                  : 'text-slate-300'
              }`}
            >
              {formatSignedPct(netLaborTaxImpactPctGDP)} GDP
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Rollover Interest</span>
            <span className="text-sm font-bold text-indigo-300 tabular-nums">
              {formatSignedPct(transmission2026.debtRolloverInterestOutlaysPctGDP)} GDP
            </span>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/80 border border-amber-500/40 col-span-2 sm:col-span-1">
            <span className="text-amber-300/90 text-[10px] block">Resulting 2056 Debt</span>
            <span className="text-sm font-bold text-white tabular-nums">
              {currentProjection.debtToGdp}% GDP
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
