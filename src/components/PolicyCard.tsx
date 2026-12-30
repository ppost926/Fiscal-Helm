import React, { useState } from 'react';
import { PolicyOption, PriorityId } from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';
import { ChevronDown, ChevronUp, Plus, Check } from 'lucide-react';

interface PolicyCardProps {
  policy: PolicyOption;
  isEnacted: boolean;
  onToggleEnact: (id: string) => void;
  selectedPriorityIds: PriorityId[];
  conflictingActiveTitles?: string[];
}

export const PolicyCard: React.FC<PolicyCardProps> = ({
  policy,
  isEnacted,
  onToggleEnact,
  selectedPriorityIds,
  conflictingActiveTitles = [],
}) => {
  const [expanded, setExpanded] = useState(false);

  const isDeficitReducer = policy.annualDeficitImpact2036PctGDP > 0;
  const isNeutral = policy.annualDeficitImpact2036PctGDP === 0;

  const categoryLabels: Record<string, string> = {
    demographics_entitlements: 'Demographics & Social Security',
    healthcare_longevity: 'Healthcare & Medicare',
    ai_automation_economy: 'AI, Automation & 21st Century',
    revenues_tcja: 'Revenues, OBBBA & Tax Reform',
    defense_infrastructure: 'Defense & Strategic Grid',
  };

  return (
    <div
      className={`rounded-xl border transition-all duration-200 flex flex-col justify-between ${
        isEnacted
          ? 'bg-slate-900/90 border-amber-500/80 shadow-md ring-1 ring-amber-500/40'
          : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
      }`}
    >
      <div className="p-5">
        {/* Unboxed Metadata Header */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-2 tabular-nums">
          <span className="font-medium text-slate-300">
            {categoryLabels[policy.category] || policy.category}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>
            10-Yr:{' '}
            {policy.tenYearCumulativeBillions > 0
              ? `+$${policy.tenYearCumulativeBillions}B`
              : `-$${Math.abs(policy.tenYearCumulativeBillions)}B`}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span
            className={`font-mono font-semibold ${
              isDeficitReducer
                ? 'text-emerald-400'
                : isNeutral
                ? 'text-slate-400'
                : 'text-rose-400'
            }`}
          >
            {isDeficitReducer
              ? `+${policy.annualDeficitImpact2036PctGDP}% GDP`
              : `${policy.annualDeficitImpact2036PctGDP}% GDP`}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-white mb-2 leading-snug">
          {policy.title}
        </h3>

        {/* Summary */}
        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          {policy.summary}
        </p>

        {/* Key Macro Impacts Unboxed Row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 tabular-nums">
          {policy.oasiTrustFundYearsChange !== 0 && (
            <span>
              OASI Solvency:{' '}
              <strong className="text-amber-300">
                {policy.oasiTrustFundYearsChange > 0
                  ? `+${policy.oasiTrustFundYearsChange} yrs`
                  : `${policy.oasiTrustFundYearsChange} yrs`}
              </strong>
            </span>
          )}
          {policy.hiTrustFundYearsChange !== 0 && (
            <span>
              Medicare HI:{' '}
              <strong className="text-indigo-300">
                {policy.hiTrustFundYearsChange > 0
                  ? `+${policy.hiTrustFundYearsChange} yrs`
                  : `${policy.hiTrustFundYearsChange} yrs`}
              </strong>
            </span>
          )}
          {policy.tfpGrowthShockPct !== 0 && (
            <span>
              TFP Growth:{' '}
              <strong className={policy.tfpGrowthShockPct > 0 ? 'text-cyan-300' : 'text-rose-300'}>
                {policy.tfpGrowthShockPct > 0
                  ? `+${policy.tfpGrowthShockPct}%`
                  : `${policy.tfpGrowthShockPct}%`}
              </strong>
            </span>
          )}
          {policy.mutuallyExclusiveWith && policy.mutuallyExclusiveWith.length > 0 && (
            <span className="text-amber-400/90">
              {conflictingActiveTitles.length > 0
                ? `Replaces active option: ${conflictingActiveTitles[0].slice(0, 38)}…`
                : 'Mutually exclusive option'}
            </span>
          )}
        </div>

        {/* Expanded Macroeconomic Analysis & Arguments */}
        {expanded && (
          <div className="mt-4 pt-4 border-t border-slate-800 text-xs space-y-3">
            {/* Late-2026 Context */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="font-semibold text-amber-400 block mb-1">2026 Legislative &amp; Economic Reality:</span>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {policy.current2026Context}
              </p>
            </div>

            {/* Macroeconomic Mechanism Theory */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="font-semibold text-cyan-400 block mb-1">Macro Model Mechanism:</span>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                {policy.macroEconomicMechanism}
              </p>
            </div>

            {/* Pro & Con Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-900/40">
                <span className="font-semibold text-emerald-400 block mb-1">Macro Arguments For:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                  {policy.proArguments.map((arg, idx) => (
                    <li key={idx}>{arg}</li>
                  ))}
                </ul>
              </div>

              <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-900/40">
                <span className="font-semibold text-rose-400 block mb-1">Macro Tradeoffs &amp; Risks:</span>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px]">
                  {policy.conArguments.map((arg, idx) => (
                    <li key={idx}>{arg}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Impact on Selected Student Priorities */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                Alignment with Your Active Priorities:
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedPriorityIds.map((pId) => {
                  const pri = GOVERNING_PRIORITIES.find((gp) => gp.id === pId);
                  const impact = policy.priorityImpacts[pId] || 0;
                  return (
                    <div
                      key={pId}
                      className="text-[11px] flex items-center gap-1.5 bg-slate-950 px-2 py-1 rounded border border-slate-800"
                    >
                      <span className="text-slate-300 truncate max-w-[130px]">{pri?.title}:</span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          impact > 0
                            ? 'text-emerald-400'
                            : impact < 0
                            ? 'text-rose-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {impact > 0 ? `+${impact}` : impact}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Card Footer: Expand toggle + Enact Button */}
      <div className="px-5 py-3 bg-slate-950/60 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
        >
          {expanded ? (
            <>
              <span>Hide Details</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>Macro Rationale</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>

        <button
          onClick={() => onToggleEnact(policy.id)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
            isEnacted
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-sm'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
          }`}
        >
          {isEnacted ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Enacted</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Enact Proposal</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
