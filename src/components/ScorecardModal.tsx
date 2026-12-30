import React, { useState, useEffect } from 'react';
import { SimulationResult, PriorityId, PolicyOption } from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';
import { X, Award, Printer } from 'lucide-react';

interface ScorecardModalProps {
  result: SimulationResult;
  selectedPriorityIds: PriorityId[];
  enactedPolicyIds: string[];
  catalog: PolicyOption[];
  onClose: () => void;
}

function fmtSignedPct(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Object.is(rounded, -0) || rounded === 0) return '0.0%';
  return rounded > 0 ? `+${rounded}%` : `${rounded}%`;
}

export const ScorecardModal: React.FC<ScorecardModalProps> = ({
  result,
  selectedPriorityIds,
  enactedPolicyIds,
  catalog,
  onClose,
}) => {
  const [studentName, setStudentName] = useState(
    () => localStorage.getItem('canvas_student_name') || ''
  );
  const [courseSection, setCourseSection] = useState(
    () => localStorage.getItem('canvas_course_section') || 'ECON 2020: Macroeconomics'
  );
  const [reflection1, setReflection1] = useState(
    () => localStorage.getItem('scorecard_reflection1') || ''
  );
  const [reflection2, setReflection2] = useState(
    () => localStorage.getItem('scorecard_reflection2') || ''
  );
  const [reflection3, setReflection3] = useState(
    () => localStorage.getItem('scorecard_reflection3') || ''
  );

  useEffect(() => {
    localStorage.setItem('canvas_student_name', studentName);
    localStorage.setItem('canvas_course_section', courseSection);
    localStorage.setItem('scorecard_reflection1', reflection1);
    localStorage.setItem('scorecard_reflection2', reflection2);
    localStorage.setItem('scorecard_reflection3', reflection3);
  }, [studentName, courseSection, reflection1, reflection2, reflection3]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const enactedPolicies = catalog.filter((p) => enactedPolicyIds.includes(p.id));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="scorecard-print-root fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-sm p-4 sm:p-6 lg:p-8 flex items-start sm:items-center justify-center"
    >
      <div className="my-auto bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden print:border-none print:shadow-none print:max-h-none print:w-full print:overflow-visible print:block print:bg-white print:text-black">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/70 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              Macroeconomic Policy Briefing &amp; Classroom Rubric (2026–2056)
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close scorecard modal"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-8 print:overflow-visible print:p-0 print:space-y-6">
          {/* Printable Header */}
          <div className="border-b border-slate-800 pb-6 print:border-black">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-amber-400 uppercase tracking-widest block mb-1 print:text-slate-700">
                  EXECUTIVE FISCAL MEMORANDUM · 2026–2056 OUTLOOK
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight print:text-black">
                  Fiscal Helm: Macro 2026 Strategic Evaluation
                </h1>
              </div>

              {/* Overall Grade Badge */}
              <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 print:bg-slate-100 print:border-black">
                <div className="text-right">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block print:text-slate-600">
                    Sustainability Grade
                  </span>
                  <span className="text-xs text-slate-300 font-mono tabular-nums print:text-slate-800">
                    2056 Debt: {result.debt2056}%
                  </span>
                </div>
                <div className="w-12 h-12 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center text-2xl font-black">
                  {result.fiscalSustainabilityGrade}
                </div>
              </div>
            </div>

            {/* Student metadata inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 text-xs print:grid-cols-2">
              <div>
                <label className="text-slate-400 block mb-1 font-mono print:text-slate-700">
                  Student Name:
                </label>
                <input
                  type="text"
                  placeholder="Enter student name..."
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white placeholder-slate-600 print:bg-transparent print:border-b print:border-black print:text-black print:p-0"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-mono print:text-slate-700">
                  Course &amp; Section:
                </label>
                <input
                  type="text"
                  value={courseSection}
                  onChange={(e) => setCourseSection(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white print:bg-transparent print:border-b print:border-black print:text-black print:p-0"
                />
              </div>
            </div>
          </div>

          {/* Section 1: Macro Scorecard Metrics */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 print:text-black">
              1. 2026–2056 Macroeconomic Trajectory Performance
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <span className="text-[11px] text-slate-400 block mb-1 print:text-slate-600">
                  2056 Debt-to-GDP
                </span>
                <span className="text-xl font-bold font-mono text-white tabular-nums print:text-black">
                  {result.debt2056}%
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5 tabular-nums print:text-slate-600">
                  (CBO Baseline: {result.baselineDebt2056}%)
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <span className="text-[11px] text-slate-400 block mb-1 print:text-slate-600">
                  Priority Alignment
                </span>
                <span className="text-xl font-bold font-mono text-amber-400 tabular-nums print:text-black">
                  {result.overallPriorityFulfillment}%
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5 print:text-slate-600">
                  Target: ≥ 75%
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <span className="text-[11px] text-slate-400 block mb-1 print:text-slate-600">
                  Intergen Fairness
                </span>
                <span className="text-xl font-bold font-mono text-sky-400 tabular-nums print:text-black">
                  {result.intergenerationalFairnessScore}/100
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5 print:text-slate-600">
                  OASI: {result.oasiDepletionYear >= 2075 ? '2075+' : result.oasiDepletionYear} · HI: {result.hiDepletionYear >= 2075 ? '2075+' : result.hiDepletionYear}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 print:border-slate-300 print:bg-slate-50">
                <span className="text-[11px] text-slate-400 block mb-1 print:text-slate-600">
                  AI Readiness Index
                </span>
                <span className="text-xl font-bold font-mono text-emerald-400 tabular-nums print:text-black">
                  {result.aiReadinessScore}/100
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5 print:text-slate-600">
                  Grid, R&amp;D &amp; reskilling
                </span>
              </div>
            </div>

            {/* Fall 2026 Real-Time Economic Baseline Breakdown */}
            <div className="mt-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800 print:border-slate-300 print:bg-slate-50">
              <span className="text-xs font-mono font-semibold text-cyan-400 block mb-2 print:text-slate-800">
                Active Fall 2026 Macroeconomic Parameters &amp; Fiscal Transmission Channels:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-400 block print:text-slate-600">
                    CPI-U Inflation:
                  </span>
                  <strong className="text-white print:text-black">
                    {result.activeIndicators2026.cpiInflationRate}%
                  </strong>
                  <span className="text-[10px] text-rose-400 block print:text-slate-700">
                    {fmtSignedPct(result.transmission2026.inflationColaOutlaysPctGDP)} GDP COLA
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block print:text-slate-600">
                    Unemployment:
                  </span>
                  <strong className="text-white print:text-black">
                    {result.activeIndicators2026.unemploymentRate}%
                  </strong>
                  <span className="text-[10px] text-amber-400 block print:text-slate-700">
                    {fmtSignedPct(result.transmission2026.automaticStabilizersOutlaysPctGDP)} GDP Stabilizers
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block print:text-slate-600">
                    2026 Real GDP:
                  </span>
                  <strong className="text-cyan-400 print:text-black">
                    {result.activeIndicators2026.realGdpGrowth2026}%
                  </strong>
                  <span className="text-[10px] text-cyan-300 block print:text-slate-700">
                    {fmtSignedPct(result.transmission2026.gdpRevenueElasticityBonusPctGDP)} GDP Elasticity
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block print:text-slate-600">
                    10-Yr Treasury Yield:
                  </span>
                  <strong className="text-indigo-300 print:text-black">
                    {result.activeIndicators2026.tenYearTreasuryYield}%
                  </strong>
                  <span className="text-[10px] text-indigo-300 block print:text-slate-700">
                    {fmtSignedPct(result.transmission2026.debtRolloverInterestOutlaysPctGDP)} GDP Rollover
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Selected Governing Priorities Assessment */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 print:text-black">
              2. Governing Philosophy Fulfillment
            </h3>
            {selectedPriorityIds.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No governing priorities selected.</p>
            ) : (
              <div className="space-y-3">
                {selectedPriorityIds.map((pId) => {
                  const priority = GOVERNING_PRIORITIES.find((gp) => gp.id === pId);
                  const score = result.priorityScores[pId] || 0;
                  const isMet = score >= 4;

                  return (
                    <div
                      key={pId}
                      className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-start justify-between gap-4 print:border-slate-300 print:bg-slate-50"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-white print:text-black">
                            {priority?.title}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                              isMet
                                ? 'bg-emerald-500/20 text-emerald-400 print:text-emerald-800'
                                : 'bg-amber-500/20 text-amber-400 print:text-amber-800'
                            }`}
                          >
                            {isMet ? 'MANDATE SATISFIED' : 'PARTIALLY SATISFIED'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 print:text-slate-600">
                          {priority?.description}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-mono font-bold text-white tabular-nums print:text-black">
                          Score: {score > 0 ? `+${score}` : score} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Enacted Policy Package */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 print:text-black">
              3. Enacted Policy Package ({enactedPolicies.length} Proposals)
            </h3>
            {enactedPolicies.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No proposals enacted (reflecting CBO 2026 Extended Baseline).
              </p>
            ) : (
              <div className="border border-slate-800 rounded-xl overflow-hidden print:border-slate-300">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 print:bg-slate-100 print:text-black">
                    <tr>
                      <th className="p-3">Proposal Title</th>
                      <th className="p-3">10-Yr Fiscal ($)</th>
                      <th className="p-3">2036 (% GDP)</th>
                      <th className="p-3">OASI Solvency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300 print:divide-slate-200 print:text-black">
                    {enactedPolicies.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3 font-sans font-medium text-white print:text-black">
                          {p.title}
                        </td>
                        <td className="p-3 tabular-nums">
                          {p.tenYearCumulativeBillions >= 0
                            ? `+$${p.tenYearCumulativeBillions.toLocaleString()}B`
                            : `-$${Math.abs(p.tenYearCumulativeBillions).toLocaleString()}B`}
                        </td>
                        <td className="p-3 tabular-nums">
                          {p.annualDeficitImpact2036PctGDP > 0
                            ? `+${p.annualDeficitImpact2036PctGDP}%`
                            : `${p.annualDeficitImpact2036PctGDP}%`}
                        </td>
                        <td className="p-3 tabular-nums">
                          {p.oasiTrustFundYearsChange !== 0
                            ? `${p.oasiTrustFundYearsChange > 0 ? `+${p.oasiTrustFundYearsChange}` : p.oasiTrustFundYearsChange} yrs`
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 4: Student Economic Reflection Questions */}
          <div className="space-y-5 pt-4 border-t border-slate-800 print:border-black">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono print:text-black">
              4. Macroeconomics Reflection Prompts
            </h3>

            <div>
              <label className="text-xs font-semibold text-amber-400 block mb-1 print:text-black">
                Q1: Analyze your (r − g) differential and Domar debt dynamics through 2056. Does your package stabilize debt primarily via spending restraint, post-OBBBA tax revenue, or TFP growth?
              </label>
              <textarea
                rows={3}
                value={reflection1}
                onChange={(e) => setReflection1(e.target.value)}
                placeholder="Explain the mathematical relationship between real interest rates (r), real GDP growth (g), and your primary deficit path..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 print:border-slate-300 print:bg-transparent print:text-black"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-amber-400 block mb-1 print:text-black">
                Q2: How did your plan address the Q4 2032 OASI and Q2 2033 Medicare HI depletion cliffs? Assess intergenerational equity across current retirees and working-age cohorts.
              </label>
              <textarea
                rows={3}
                value={reflection2}
                onChange={(e) => setReflection2(e.target.value)}
                placeholder="Discuss the incidence across FICA payroll taxpayers, high earners above the $184,500 cap, and current/future beneficiaries..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 print:border-slate-300 print:bg-transparent print:text-black"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-amber-400 block mb-1 print:text-black">
                Q3: Can rapid AI automation &ldquo;grow the US out of debt&rdquo;? Explain how wage-indexed benefits (AIME) and labor-share compression (wL / Y) affect PAYGO entitlement solvency.
              </label>
              <textarea
                rows={3}
                value={reflection3}
                onChange={(e) => setReflection3(e.target.value)}
                placeholder="Reference Acemoglu-Restrepo factor shares (labor wL/Y vs capital ΠK/Y) and Social Security wage-indexing..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 print:border-slate-300 print:bg-transparent print:text-black"
              />
            </div>
          </div>
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-between shrink-0 bg-slate-950/70 print:hidden">
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {enactedPolicies.length} proposals enacted · 2056 Debt: {result.debt2056}% · Grade: {result.fiscalSustainabilityGrade}
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
