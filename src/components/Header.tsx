import React from 'react';
import { Compass, RotateCcw, Award } from 'lucide-react';

export type AppTab = 'intro' | 'priorities' | 'helm' | 'deck' | 'sandbox' | 'theory' | 'assignment';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onOpenScorecard: () => void;
  onResetSimulation: () => void;
  enactedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenScorecard,
  onResetSimulation,
  enactedCount,
}) => {
  // Primary 3-zone top bar contract: 5 concise single-line nav links
  const desktopNavItems: { id: AppTab; label: string }[] = [
    { id: 'intro', label: 'Overview' },
    { id: 'helm', label: 'The Helm' },
    { id: 'deck', label: enactedCount > 0 ? `Policy Deck (${enactedCount})` : 'Policy Deck' },
    { id: 'sandbox', label: 'Sandbox' },
    { id: 'assignment', label: 'Canvas Lab' },
  ];

  // Responsive strip includes Macro Foundations so every screen size has 1-tap access
  const compactNavItems: { id: AppTab; label: string }[] = [
    { id: 'intro', label: 'Overview' },
    { id: 'helm', label: 'The Helm' },
    { id: 'deck', label: enactedCount > 0 ? `Policy Deck (${enactedCount})` : 'Policy Deck' },
    { id: 'sandbox', label: 'Sandbox' },
    { id: 'theory', label: 'Theory' },
    { id: 'assignment', label: 'Canvas Lab' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark (clicks back to Overview introduction) */}
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('intro');
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-5 h-5 text-amber-400 shrink-0" />
          <span>Fiscal Helm 2026</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {desktopNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`transition-colors py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'text-amber-400 border-b-2 border-amber-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Reset utility + primary Scorecard CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onResetSimulation}
            title="Reset simulation to Fall 2026 CBO baseline"
            aria-label="Reset simulation to Fall 2026 CBO baseline"
            className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-lg transition-colors border border-transparent hover:border-slate-800 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenScorecard}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Scorecard</span>
          </button>
        </div>
      </div>

      {/* Responsive Mobile / Tablet / Narrow Canvas LMS Iframe Tab Strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-slate-800/80 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs font-medium bg-slate-950/95"
      >
        {compactNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-1.5 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === item.id
                ? 'bg-amber-400 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
