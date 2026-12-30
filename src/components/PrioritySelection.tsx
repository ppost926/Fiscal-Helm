import React from 'react';
import { PriorityId } from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';
import { Compass, CheckCircle2, ChevronRight } from 'lucide-react';

interface PrioritySelectionProps {
  selectedPriorityIds: PriorityId[];
  onTogglePriority: (id: PriorityId) => void;
  onConfirmSelection: () => void;
}

export const PrioritySelection: React.FC<PrioritySelectionProps> = ({
  selectedPriorityIds,
  onTogglePriority,
  onConfirmSelection,
}) => {
  const isComplete = selectedPriorityIds.length === 3;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="text-center max-w-3xl mx-auto mb-10">
        <div className="flex items-center justify-center gap-2 text-xs font-mono text-amber-400 mb-3">
          <Compass className="w-4 h-4" />
          <span>PHASE 1: FISCAL GOVERNING MANDATE</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4 text-balance">
          Choose Your 3 Governing Philosophies
        </h1>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          In macroeconomics, fiscal policy cannot be decided in a vacuum. Every tax and expenditure choice embodies a philosophy of growth, intergenerational equity, and the role of the state. Select three priorities to anchor your 30-year course.
        </p>
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <span>Selected: {selectedPriorityIds.length} of 3</span>
          <span aria-hidden="true">·</span>
          <span>CBO 2026–2056 Extended Baseline Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {GOVERNING_PRIORITIES.map((priority) => {
          const isSelected = selectedPriorityIds.includes(priority.id);
          const isDisabled = !isSelected && isComplete;

          return (
            <div
              key={priority.id}
              onClick={() => !isDisabled && onTogglePriority(priority.id)}
              className={`relative rounded-xl border p-5 transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900/90 border-amber-500 shadow-md ring-1 ring-amber-500/50'
                  : isDisabled
                  ? 'bg-slate-950/40 border-slate-900 opacity-50 cursor-not-allowed'
                  : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-base font-bold text-white leading-snug">
                    {priority.title}
                  </h3>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-amber-400 bg-amber-400 text-slate-950'
                        : 'border-slate-700 bg-slate-950'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <p className="text-xs font-medium text-amber-300/90 mb-3">
                  {priority.shortTagline}
                </p>

                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {priority.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300 block mb-0.5">Macro Model Foundation:</span>
                <span className="italic">{priority.economicPhilosophy}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between p-5 bg-slate-900/70 rounded-xl border border-slate-800 gap-4">
        <div className="text-xs text-slate-400">
          <p className="font-medium text-slate-200 mb-1">
            {isComplete
              ? 'Governing Mandate Locked: Ready to Take the Helm'
              : `Select ${3 - selectedPriorityIds.length} more ${
                  3 - selectedPriorityIds.length === 1 ? 'priority' : 'priorities'
                } to proceed`}
          </p>
          <p>
            Your chosen priorities determine your Policy Alignment Score and classroom evaluation rubric.
          </p>
        </div>

        <button
          onClick={onConfirmSelection}
          disabled={!isComplete}
          className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
            isComplete
              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-md cursor-pointer'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          <span>Take the Helm</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
