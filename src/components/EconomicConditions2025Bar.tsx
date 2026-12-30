import React from 'react';
import { FiscalTransmissionChannels, RealTime2026Indicators } from '../types/fiscal';
import {
  Activity,
  TrendingUp,
  Percent,
  DollarSign,
  Users,
  Flame,
  ArrowRight,
  Info,
} from 'lucide-react';

interface EconomicConditions2025BarProps {
  indicators: RealTime2026Indicators;
  transmission: FiscalTransmissionChannels;
  activePreset?: string;
  onSelectPreset: (presetKey: string) => void;
  onOpenSandbox: () => void;
}

const formatSignedPct = (val: number) => {
  const rounded = Math.round(val * 100) / 100;
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
};

export const EconomicConditions2025Bar: React.FC<EconomicConditions2025BarProps> = ({
  indicators,
  transmission,
  activePreset,
  onSelectPreset,
  onOpenSandbox,
}) => {
  const cpiDiff = Math.round((indicators.cpiInflationRate - indicators.fedInflationTarget) * 10) / 10;
  const unempDiff = Math.round((indicators.unemploymentRate - indicators.naturalUnemploymentRate) * 10) / 10;

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
      {/* Top Title & Preset Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Activity className="w-4 h-4" />
            <span>FALL 2026 MACROECONOMIC DATA &amp; FISCAL TRANSMISSION</span>
          </div>
          <h3 className="text-base font-bold text-white tracking-tight">
            Current Late-2026 Macro Conditions (BLS / BEA / FOMC): How Live Data Shapes the Budget
          </h3>
        </div>

        {/* Preset Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
          <span className="text-[11px] font-mono text-slate-500 px-2 py-1">2026 Presets:</span>
          <button
            onClick={() => onSelectPreset('cbo_2026_baseline')}
            className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
              activePreset === 'cbo_2026_baseline'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Fall 2026 Baseline
          </button>
          <button
            onClick={() => onSelectPreset('soft_landing')}
            className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
              activePreset === 'soft_landing'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Soft Landing
          </button>
          <button
            onClick={() => onSelectPreset('stagflation_shock')}
            className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
              activePreset === 'stagflation_shock'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Stagflation
          </button>
          <button
            onClick={() => onSelectPreset('ai_productivity_boom')}
            className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
              activePreset === 'ai_productivity_boom'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI Boom
          </button>
        </div>
      </div>

      {/* 5 Real-Time Fall 2026 Macro Indicator Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono text-xs">
        {/* CPI Inflation */}
        <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="font-sans font-medium text-[11px]">CPI-U Inflation</span>
            <Flame className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-base font-bold text-white tabular-nums">
            {indicators.cpiInflationRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
            Target 2.0% ({cpiDiff > 0 ? `+${cpiDiff}%` : cpiDiff < 0 ? `${cpiDiff}%` : 'On Target'})
          </div>
        </div>

        {/* Unemployment Rate */}
        <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="font-sans font-medium text-[11px]">Unemployment</span>
            <Users className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-base font-bold text-white tabular-nums">
            {indicators.unemploymentRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
            NAIRU 4.2% ({unempDiff > 0 ? `+${unempDiff}% slack` : unempDiff < 0 ? `${unempDiff}% tight` : 'Balanced'})
          </div>
        </div>

        {/* Real GDP Growth */}
        <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="font-sans font-medium text-[11px]">2026 Real GDP</span>
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-base font-bold text-cyan-400 tabular-nums">
            {indicators.realGdpGrowth2026}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Q3 BEA: 3.4% ($33.0T)
          </div>
        </div>

        {/* 10-Yr Treasury Yield */}
        <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="font-sans font-medium text-[11px]">10-Yr Treasury</span>
            <Percent className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-base font-bold text-indigo-300 tabular-nums">
            {indicators.tenYearTreasuryYield}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Benchmark Note Yield
          </div>
        </div>

        {/* Federal Funds Rate */}
        <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="font-sans font-medium text-[11px]">Fed Funds Rate</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-base font-bold text-emerald-400 tabular-nums">
            {indicators.federalFundsRate}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            FOMC 3.75%–4.00%
          </div>
        </div>
      </div>

      {/* Fiscal Transmission Channel Callouts (clean hairline cards, no thick left borders) */}
      <div className="p-4 bg-slate-950/90 rounded-lg border border-slate-800/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Fiscal Transmission Channels to Federal Revenue &amp; Mandatory Spending</span>
          </span>
          <button
            onClick={onOpenSandbox}
            className="text-[11px] text-amber-400 hover:text-amber-300 font-sans flex items-center gap-1 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Adjust in Macro Sandbox</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          {/* Channel 1: COLA Outlay Pressure */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">COLA Entitlement Outlays</span>
            <span className="font-mono font-bold text-rose-400 tabular-nums">
              {formatSignedPct(transmission.inflationColaOutlaysPctGDP)} GDP
            </span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              CPI at {indicators.cpiInflationRate}% drives statutory COLAs (3.6% SSA COLA for Jan 2027).
            </p>
          </div>

          {/* Channel 2: Automatic Stabilizers */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Automatic Stabilizers</span>
            <span className="font-mono font-bold text-amber-400 tabular-nums">
              {formatSignedPct(transmission.automaticStabilizersOutlaysPctGDP)} GDP
            </span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              Unemployment at {indicators.unemploymentRate}% vs 4.2% NAIRU governs cyclical UI, SNAP &amp; Medicaid claims.
            </p>
          </div>

          {/* Channel 3: Tax Revenue Elasticity & Drag */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Tax Base Elasticity vs Slack</span>
            <span className="font-mono font-bold text-cyan-400 tabular-nums">
              {formatSignedPct(transmission.gdpRevenueElasticityBonusPctGDP)} GDP
            </span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              {indicators.realGdpGrowth2026}% real growth lifts receipts; labor payroll slack impact is {formatSignedPct(-transmission.unemploymentTaxRevenueLossPctGDP)} GDP.
            </p>
          </div>

          {/* Channel 4: Debt Refinancing Rollover */}
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="text-slate-400 block text-[11px]">Debt Rollover at {indicators.tenYearTreasuryYield}% Yield</span>
            <span className="font-mono font-bold text-indigo-300 tabular-nums">
              +{transmission.debtRolloverInterestOutlaysPctGDP}% GDP
            </span>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              Refinancing maturing tranches of $32.1T public debt keeps net interest at $1.05T+ (3.3% GDP).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
