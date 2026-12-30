import React, { useState } from 'react';
import { PolicyOption, PriorityId } from '../types/fiscal';
import { PolicyCard } from './PolicyCard';
import { Search, SlidersHorizontal, CheckSquare, Layers } from 'lucide-react';

interface PolicyDeckProps {
  catalog: PolicyOption[];
  enactedPolicyIds: string[];
  onToggleEnact: (id: string) => void;
  selectedPriorityIds: PriorityId[];
}

export const PolicyDeck: React.FC<PolicyDeckProps> = ({
  catalog,
  enactedPolicyIds,
  onToggleEnact,
  selectedPriorityIds,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'deficit' | 'tfp' | 'trust_fund' | 'name'>('deficit');
  const [showOnlyEnacted, setShowOnlyEnacted] = useState(false);

  const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'All Proposals' },
    { id: 'demographics_entitlements', label: 'Demographics & Social Security' },
    { id: 'healthcare_longevity', label: 'Healthcare & Medicare' },
    { id: 'ai_automation_economy', label: 'AI & 21st Century Economy' },
    { id: 'revenues_tcja', label: 'Revenues, OBBBA & Tax Reform' },
    { id: 'defense_infrastructure', label: 'Defense & Strategic Grid' },
  ];

  const filteredPolicies = catalog.filter((policy) => {
    if (selectedCategory !== 'all' && policy.category !== selectedCategory) {
      return false;
    }
    if (showOnlyEnacted && !enactedPolicyIds.includes(policy.id)) {
      return false;
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = policy.title.toLowerCase().includes(q);
      const matchSummary = policy.summary.toLowerCase().includes(q);
      const matchTheory = policy.macroEconomicMechanism.toLowerCase().includes(q);
      const matchContext = policy.current2026Context.toLowerCase().includes(q);
      if (!matchTitle && !matchSummary && !matchTheory && !matchContext) return false;
    }
    return true;
  });

  const sortedPolicies = [...filteredPolicies].sort((a, b) => {
    if (sortBy === 'deficit') {
      return b.tenYearCumulativeBillions - a.tenYearCumulativeBillions;
    }
    if (sortBy === 'tfp') {
      return b.tfpGrowthShockPct - a.tfpGrowthShockPct;
    }
    if (sortBy === 'trust_fund') {
      const aFund = a.oasiTrustFundYearsChange + a.hiTrustFundYearsChange;
      const bFund = b.oasiTrustFundYearsChange + b.hiTrustFundYearsChange;
      return bFund - aFund;
    }
    return a.title.localeCompare(b.title);
  });

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by topic, OBBBA, AI, Medicare, 2032, theory..."
              className="w-full bg-slate-950/80 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowOnlyEnacted(!showOnlyEnacted)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                showOnlyEnacted
                  ? 'bg-amber-400/10 text-amber-400 border-amber-500/40'
                  : 'bg-slate-950/60 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>Enacted Only ({enactedPolicyIds.length})</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'deficit' | 'tfp' | 'trust_fund' | 'name')
                }
                className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-md px-2 py-1 focus:outline-none focus:border-amber-400"
              >
                <option value="deficit">Deficit Reduction (10-Yr $)</option>
                <option value="tfp">TFP &amp; Productivity Growth</option>
                <option value="trust_fund">Trust Fund Solvency Years</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                    : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800/80'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {sortedPolicies.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/30 rounded-xl border border-slate-800">
          <Layers className="w-8 h-8 text-slate-600 mx-auto mb-3" />
          <h4 className="text-sm font-semibold text-slate-300">No matching proposals found</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try loosening your search terms or switching the category filter.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setShowOnlyEnacted(false);
            }}
            className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sortedPolicies.map((policy) => {
            const conflictingActiveTitles = (policy.mutuallyExclusiveWith || [])
              .filter((conflictId) => enactedPolicyIds.includes(conflictId))
              .map((conflictId) => catalog.find((p) => p.id === conflictId)?.title)
              .filter((t): t is string => Boolean(t));

            return (
              <PolicyCard
                key={policy.id}
                policy={policy}
                isEnacted={enactedPolicyIds.includes(policy.id)}
                onToggleEnact={onToggleEnact}
                selectedPriorityIds={selectedPriorityIds}
                conflictingActiveTitles={conflictingActiveTitles}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
