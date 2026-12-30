import React from 'react';
import { Compass, AlertTriangle, CheckCircle2, ShieldAlert, Cpu, Users, HelpCircle } from 'lucide-react';
import { SimulationResult } from '../types/fiscal';

interface ShipHelmGaugeProps {
  result: SimulationResult;
  onOpenTheory: () => void;
}

export const ShipHelmGauge: React.FC<ShipHelmGaugeProps> = ({ result, onOpenTheory }) => {
  const {
    debt2056,
    baselineDebt2056,
    debtReduction2056,
    oasiDepletionYear,
    hiDepletionYear,
    fiscalSustainabilityGrade,
  } = result;

  // Heading Status calculation
  let statusTitle = 'Fiscal Iceberg & Debt Shoals';
  let statusDesc =
    'On this post-OBBBA course, compounding debt-to-GDP crowds out private investment and pushes net interest toward 6.9% of GDP.';
  let statusColor = 'text-rose-400';
  let statusBg = 'bg-rose-500/10 border-rose-500/30';
  let StatusIcon = ShieldAlert;

  if (debt2056 <= 90) {
    statusTitle = 'Safe Harbor & Sovereign Stability';
    statusDesc =
      'Debt stabilized below 2026 starting levels. Private capital formation is preserved and the (r − g) snowball is halted.';
    statusColor = 'text-emerald-400';
    statusBg = 'bg-emerald-500/10 border-emerald-500/30';
  } else if (debt2056 <= 120) {
    statusTitle = 'Moderate Waters (Controlled Trajectory)';
    statusDesc =
      'Debt remains elevated near 100–120% of GDP but avoids the explosive 175% baseline spiral.';
    statusColor = 'text-sky-400';
    statusBg = 'bg-sky-500/10 border-sky-500/30';
  } else if (debt2056 <= 150) {
    statusTitle = 'Storm Warning: Elevated Debt Drag';
    statusDesc =
      'Net interest outlays consume over a quarter of federal tax revenues, squeezing productive public investment.';
    statusColor = 'text-amber-400';
    statusBg = 'bg-amber-500/10 border-amber-500/30';
  }

  // Calculate rudder deflection angle (-45 deg left to +45 deg right)
  const rudderAngle = Math.max(-45, Math.min(45, (debtReduction2056 / 80) * 45));

  // Projected 2056 (r - g) spread
  const finalYear = result.projections[result.projections.length - 1];
  const rMinusG = finalYear ? finalYear.rMinusGSpread : 0.4;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Visual Nautical Helm & Course Vector Card */}
      <div className={`p-5 rounded-xl border flex flex-col justify-between ${statusBg}`}>
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Fiscal Helm Direction</span>
            </span>
            <span className={`text-xs font-bold font-mono ${statusColor}`}>
              Grade: {fiscalSustainabilityGrade}
            </span>
          </div>

          <div className="flex items-center gap-4 my-3">
            {/* Animated Compass Wheel / Rudder */}
            <div className="relative w-16 h-16 rounded-full border-2 border-slate-700 bg-slate-900/90 flex items-center justify-center shrink-0 shadow-inner">
              <div
                className="w-12 h-1 bg-amber-400 rounded-full transition-transform duration-200 ease-out origin-center"
                style={{ transform: `rotate(${rudderAngle}deg)` }}
              />
              <div className="w-3 h-3 rounded-full bg-slate-950 border border-amber-400 absolute" />
            </div>

            <div>
              <h4 className={`text-base font-bold ${statusColor} leading-tight flex items-center gap-1.5`}>
                {debt2056 <= 90 ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : debt2056 <= 120 ? (
                  <Compass className="w-4 h-4 shrink-0" />
                ) : debt2056 <= 150 ? (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                ) : (
                  <StatusIcon className="w-4 h-4 shrink-0" />
                )}
                <span>{statusTitle}</span>
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {statusDesc}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs tabular-nums">
          <span className="text-slate-400">2056 Baseline:</span>
          <span className="font-mono text-slate-300">
            {baselineDebt2056}% GDP
          </span>
          <span className="text-slate-400">Your Course:</span>
          <span className={`font-mono font-bold ${statusColor}`}>
            {debt2056}% GDP
          </span>
        </div>
      </div>

      {/* Demographic Shift & Trust Fund Clocks (June 2026 Trustees Report) */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-400" />
              <span>2026 Trustees Solvency Clock</span>
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              Workers/Retiree: 2.1 by 2045
            </span>
          </div>

          <div className="space-y-3 my-2">
            {/* OASI Trust Fund Bar (Baseline: Q4 2032) */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                <span className="text-slate-300 font-medium">Social Security (OASI)</span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    oasiDepletionYear >= 2056
                      ? 'text-emerald-400'
                      : oasiDepletionYear > 2034
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {oasiDepletionYear >= 2075
                    ? 'Solvent 2075+'
                    : oasiDepletionYear === 2032
                    ? 'Depletion: Q4 2032'
                    : `Depletion: ${oasiDepletionYear}`}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    oasiDepletionYear >= 2052
                      ? 'bg-emerald-500'
                      : oasiDepletionYear > 2034
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(10, ((oasiDepletionYear - 2026) / (2056 - 2026)) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>

            {/* Medicare Part A (HI) Trust Fund Bar (Baseline: Q2 2033) */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                <span className="text-slate-300 font-medium">Medicare Part A (HI)</span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    hiDepletionYear >= 2056
                      ? 'text-emerald-400'
                      : hiDepletionYear > 2035
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {hiDepletionYear >= 2075
                    ? 'Solvent 2075+'
                    : hiDepletionYear === 2033
                    ? 'Depletion: Q2 2033'
                    : `Depletion: ${hiDepletionYear}`}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full transition-all duration-200 ${
                    hiDepletionYear >= 2052
                      ? 'bg-emerald-500'
                      : hiDepletionYear > 2035
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(10, ((hiDepletionYear - 2026) / (2056 - 2026)) * 100)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80">
          June 2026 Trustees Reports project OASI depletion in Q4 2032 (22% automatic benefit cut) and Medicare HI depletion in Q2 2033 (11% hospital shortfall) absent legislation.
        </p>
      </div>

      {/* AI Productivity & Macro (r - g) Snowball Engine */}
      <div className="p-5 rounded-xl border border-slate-800 bg-slate-900/50 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI &amp; (r − g) Dynamics (2056)</span>
            </span>
            <button
              onClick={onOpenTheory}
              className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3 h-3" />
              <span>Domar Math</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 my-2 text-center">
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
              <span className="block text-[11px] text-slate-400">Real GDP Growth (g)</span>
              <span className="text-base font-bold font-mono text-cyan-400 tabular-nums">
                {finalYear ? finalYear.realGdpGrowthRate : 1.6}%
              </span>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800">
              <span className="block text-[11px] text-slate-400">Real Interest Rate (r)</span>
              <span className="text-base font-bold font-mono text-amber-400 tabular-nums">
                {finalYear ? finalYear.realInterestRate : 2.0}%
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs tabular-nums">
          <span className="text-slate-400">Snowball Spread (r − g):</span>
          <span
            className={`font-mono font-bold ${
              rMinusG <= 0
                ? 'text-emerald-400'
                : rMinusG < 1.0
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}
          >
            {rMinusG > 0 ? `+${rMinusG}%` : `${rMinusG}%`}
          </span>
          <span className="text-[11px] text-slate-500">
            {rMinusG > 0 ? 'Snowball compounds debt' : 'Growth tailwind'}
          </span>
        </div>
      </div>
    </div>
  );
};
