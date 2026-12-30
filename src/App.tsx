/**
 * Fiscal Helm: Macro 2026 - Debt, Demographics & the AI Frontier
 * Interactive Fiscal Policy Simulation for 200-Level College Macroeconomics
 * Updated to Fall 2026 Official CBO, BLS, BEA, Federal Reserve & Trustees Statistics
 */

import React, { useState, useMemo } from 'react';
import { PriorityId, MacroScenarioParameters } from './types/fiscal';
import { POLICY_CATALOG } from './data/policies';
import { runFiscalSimulation, DEFAULT_SCENARIO, PRESET_SCENARIOS } from './utils/macroModel';
import { Header, AppTab } from './components/Header';
import { IntroPage } from './components/IntroPage';
import { PrioritySelection } from './components/PrioritySelection';
import { FiscalHelmDashboard } from './components/FiscalHelmDashboard';
import { PolicyDeck } from './components/PolicyDeck';
import { ScenarioSandbox } from './components/ScenarioSandbox';
import { MacroTheoryModal } from './components/MacroTheoryModal';
import { ScorecardModal } from './components/ScorecardModal';
import { CanvasAssignmentView } from './components/CanvasAssignmentView';

export default function App() {
  // Students land on the Introduction & Instructions page when opening the app
  const [activeTab, setActiveTab] = useState<AppTab>('intro');

  // Governing Priorities (default: 3 balanced philosophies)
  const [selectedPriorityIds, setSelectedPriorityIds] = useState<PriorityId[]>([
    'tech_ai_frontier',
    'intergen_safety_net',
    'fiscal_prudence',
  ]);

  // Enacted policy IDs
  const [enactedPolicyIds, setEnactedPolicyIds] = useState<string[]>([]);

  // Macroeconomic scenario parameters
  const [scenario, setScenario] = useState<MacroScenarioParameters>(DEFAULT_SCENARIO);

  // Scorecard modal state
  const [isScorecardOpen, setIsScorecardOpen] = useState<boolean>(false);

  // Toggle priority selection
  const handleTogglePriority = (id: PriorityId) => {
    setSelectedPriorityIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((p) => p !== id);
      }
      if (prev.length < 3) {
        return [...prev, id];
      }
      return prev;
    });
  };

  // Toggle enact policy (automatically deactivating mutually exclusive contradictory proposals)
  const handleToggleEnactPolicy = (id: string) => {
    setEnactedPolicyIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((pId) => pId !== id);
      }
      const targetPolicy = POLICY_CATALOG.find((p) => p.id === id);
      const exclusions = new Set(targetPolicy?.mutuallyExclusiveWith || []);
      const cleaned = prev.filter((pId) => !exclusions.has(pId));
      return [...cleaned, id];
    });
  };

  // Update scenario sliders
  const handleUpdateScenario = (newScenario: Partial<MacroScenarioParameters>) => {
    setScenario((prev) => ({ ...prev, ...newScenario }));
  };

  // Select 2026 preset scenario
  const handleSelectPreset = (presetKey: string) => {
    const preset = PRESET_SCENARIOS[presetKey];
    if (preset) {
      setScenario((prev) => ({ ...prev, ...preset }));
    }
  };

  // Reset scenario to baseline
  const handleResetScenario = () => {
    setScenario(DEFAULT_SCENARIO);
  };

  // Reset entire simulation
  const handleResetSimulation = () => {
    setEnactedPolicyIds([]);
    setScenario(DEFAULT_SCENARIO);
  };

  // Run dynamic macroeconomic simulation
  const simulationResult = useMemo(() => {
    return runFiscalSimulation(
      enactedPolicyIds,
      POLICY_CATALOG,
      selectedPriorityIds,
      scenario
    );
  }, [enactedPolicyIds, selectedPriorityIds, scenario]);

  const finalYearProj = simulationResult.projections[simulationResult.projections.length - 1];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* Top 3-Zone Navigation Header (with Responsive Tablet/Mobile/Iframe Navigation) */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenScorecard={() => setIsScorecardOpen(true)}
        onResetSimulation={handleResetSimulation}
        enactedCount={enactedPolicyIds.length}
      />

      {/* Main Viewport Container (hidden on print when Scorecard Modal is open so PDF prints cleanly) */}
      <main
        className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 ${
          isScorecardOpen ? 'print:hidden' : ''
        }`}
      >
        {activeTab === 'intro' && (
          <IntroPage
            selectedPriorityIds={selectedPriorityIds}
            enactedCount={enactedPolicyIds.length}
            debt2056={simulationResult.debt2056}
            baselineDebt2056={simulationResult.baselineDebt2056}
            oasiDepletionYear={simulationResult.oasiDepletionYear}
            hiDepletionYear={simulationResult.hiDepletionYear}
            onStartPriorities={() => setActiveTab('priorities')}
            onOpenHelm={() => setActiveTab('helm')}
            onOpenDeck={() => setActiveTab('deck')}
            onOpenSandbox={() => setActiveTab('sandbox')}
            onOpenTheory={() => setActiveTab('theory')}
            onOpenAssignment={() => setActiveTab('assignment')}
          />
        )}

        {activeTab === 'priorities' && (
          <PrioritySelection
            selectedPriorityIds={selectedPriorityIds}
            onTogglePriority={handleTogglePriority}
            onConfirmSelection={() => setActiveTab('helm')}
          />
        )}

        {activeTab === 'helm' && (
          <FiscalHelmDashboard
            result={simulationResult}
            selectedPriorityIds={selectedPriorityIds}
            enactedPolicyIds={enactedPolicyIds}
            catalog={POLICY_CATALOG}
            indicators={scenario.indicators2026}
            transmission={simulationResult.transmission2026}
            aiProductivityMultiplier={scenario.aiProductivityMultiplier}
            laborShareAdjustment={scenario.laborShareAdjustment}
            activePreset={scenario.presetScenarioName}
            onSelectPreset={handleSelectPreset}
            onOpenDeck={() => setActiveTab('deck')}
            onOpenSandbox={() => setActiveTab('sandbox')}
            onOpenTheory={() => setActiveTab('theory')}
            onOpenScorecard={() => setIsScorecardOpen(true)}
            onOpenAssignment={() => setActiveTab('assignment')}
            onChangePriorities={() => setActiveTab('priorities')}
          />
        )}

        {activeTab === 'deck' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                2026–2056 Fiscal Policy Proposals
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">
                Select and enact fiscal reforms across Social Security &amp; demographics, Medicare longevity, artificial intelligence, post-OBBBA tax reform, and strategic grid &amp; defense. Each proposal reflects Fall 2026 CBO/Trustees scoring, academic macro mechanisms, and governing tradeoffs.
              </p>
            </div>
            <PolicyDeck
              catalog={POLICY_CATALOG}
              enactedPolicyIds={enactedPolicyIds}
              onToggleEnact={handleToggleEnactPolicy}
              selectedPriorityIds={selectedPriorityIds}
            />
          </div>
        )}

        {activeTab === 'sandbox' && (
          <ScenarioSandbox
            scenario={scenario}
            onUpdateScenario={handleUpdateScenario}
            onResetScenario={handleResetScenario}
            currentProjection={finalYearProj}
            transmission2026={simulationResult.transmission2026}
            onOpenTheory={() => setActiveTab('theory')}
          />
        )}

        {activeTab === 'theory' && (
          <MacroTheoryModal currentProjection={finalYearProj} />
        )}

        {activeTab === 'assignment' && (
          <CanvasAssignmentView
            result={simulationResult}
            selectedPriorityIds={selectedPriorityIds}
            enactedPolicyIds={enactedPolicyIds}
            catalog={POLICY_CATALOG}
            onOpenDeck={() => setActiveTab('deck')}
            onOpenSandbox={() => setActiveTab('sandbox')}
          />
        )}
      </main>

      {/* Classroom Scorecard & Professor Grading Rubric Modal */}
      {isScorecardOpen && (
        <ScorecardModal
          result={simulationResult}
          selectedPriorityIds={selectedPriorityIds}
          enactedPolicyIds={enactedPolicyIds}
          catalog={POLICY_CATALOG}
          onClose={() => setIsScorecardOpen(false)}
        />
      )}

      {/* Quiet Academic Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span>Fiscal Helm 2026</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>Macroeconomics Simulation</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>2026 CBO Long-Term Outlook &amp; Trustees Data</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button
              onClick={() => setIsScorecardOpen(true)}
              className="hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              Executive Scorecard &amp; Export
            </button>
            <button
              onClick={() => setActiveTab('theory')}
              className="hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              Theoretical Foundations
            </button>
            <button
              onClick={() => setActiveTab('intro')}
              className="hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              Student Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
