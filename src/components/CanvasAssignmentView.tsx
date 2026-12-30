import React, { useState, useEffect } from 'react';
import { SimulationResult, PriorityId, PolicyOption } from '../types/fiscal';
import { GOVERNING_PRIORITIES } from '../data/priorities';
import {
  GraduationCap,
  FileText,
  Printer,
  Copy,
  Check,
  Award,
  BookOpen,
  HelpCircle,
} from 'lucide-react';

interface CanvasAssignmentViewProps {
  result: SimulationResult;
  selectedPriorityIds: PriorityId[];
  enactedPolicyIds: string[];
  catalog: PolicyOption[];
  onOpenDeck: () => void;
  onOpenSandbox: () => void;
}

export const CanvasAssignmentView: React.FC<CanvasAssignmentViewProps> = ({
  result,
  selectedPriorityIds,
  enactedPolicyIds,
  catalog,
  onOpenDeck,
  onOpenSandbox,
}) => {
  // Load saved responses from localStorage if available
  const [studentName, setStudentName] = useState(
    () => localStorage.getItem('canvas_student_name') || ''
  );
  const [studentId, setStudentId] = useState(
    () => localStorage.getItem('canvas_student_id') || ''
  );
  const [courseSection, setCourseSection] = useState(
    () => localStorage.getItem('canvas_course_section') || 'ECON 2020: Macroeconomics'
  );

  const [prompt1, setPrompt1] = useState(() => localStorage.getItem('canvas_prompt1') || '');
  const [prompt2, setPrompt2] = useState(() => localStorage.getItem('canvas_prompt2') || '');
  const [prompt3, setPrompt3] = useState(() => localStorage.getItem('canvas_prompt3') || '');
  const [prompt4, setPrompt4] = useState(() => localStorage.getItem('canvas_prompt4') || '');

  const [copiedStatus, setCopiedStatus] = useState<string | null>(null);
  const [showInstructorGuide, setShowInstructorGuide] = useState(false);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('canvas_student_name', studentName);
    localStorage.setItem('canvas_student_id', studentId);
    localStorage.setItem('canvas_course_section', courseSection);
    localStorage.setItem('canvas_prompt1', prompt1);
    localStorage.setItem('canvas_prompt2', prompt2);
    localStorage.setItem('canvas_prompt3', prompt3);
    localStorage.setItem('canvas_prompt4', prompt4);
  }, [studentName, studentId, courseSection, prompt1, prompt2, prompt3, prompt4]);

  const enactedPolicies = catalog.filter((p) => enactedPolicyIds.includes(p.id));
  const finalProj = result.projections[result.projections.length - 1];

  // Generate automated verification checksum without mutating React state array
  const verificationHash = React.useMemo(() => {
    const sortedPolicyKey = [...enactedPolicyIds].sort().join(',');
    const raw = `${studentName.trim() || 'STUDENT'}_${studentId.trim() || 'ID'}_${result.debt2056}_${sortedPolicyKey}_${result.oasiDepletionYear}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash << 5) - hash + raw.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
    return `FSW-MACRO-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
  }, [studentName, studentId, result.debt2056, enactedPolicyIds, result.oasiDepletionYear]);

  // Word count calculations
  const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
  const words1 = countWords(prompt1);
  const words2 = countWords(prompt2);
  const words3 = countWords(prompt3);
  const words4 = countWords(prompt4);
  const totalWords = words1 + words2 + words3 + words4;

  // Completion criteria
  const isMandateReady = selectedPriorityIds.length === 3;
  const isPolicyReady = enactedPolicyIds.length >= 4;
  const isWritingReady = words1 >= 75 && words2 >= 75 && words3 >= 75 && words4 >= 75;

  // Copy Markdown for Canvas Online Text Entry with iframe-safe fallback
  const handleCopyCanvasText = async () => {
    const selectedPriorityTitles = selectedPriorityIds
      .map((pId) => GOVERNING_PRIORITIES.find((gp) => gp.id === pId)?.title)
      .filter(Boolean)
      .join(', ');

    const enactedPolicyList = enactedPolicies
      .map(
        (p) =>
          `- **${p.title}** (10-Yr Deficit Impact: ${
            p.tenYearCumulativeBillions >= 0
              ? `+$${p.tenYearCumulativeBillions.toLocaleString()}B`
              : `-$${Math.abs(p.tenYearCumulativeBillions).toLocaleString()}B`
          }, 2036: ${
            p.annualDeficitImpact2036PctGDP > 0
              ? `+${p.annualDeficitImpact2036PctGDP}%`
              : `${p.annualDeficitImpact2036PctGDP}%`
          } GDP)`
      )
      .join('\n');

    const debtDeltaSummary =
      result.debtReduction2056 >= 0
        ? `${result.debtReduction2056}% of GDP reduction vs baseline`
        : `${Math.abs(result.debtReduction2056)}% of GDP increase above baseline`;

    const markdown = `# Canvas Assignment Submission: Steering the Fiscal Ship (2026–2056)
**Student Name:** ${studentName || '[Student Name]'}
**Student ID / Email:** ${studentId || '[Student ID]'}
**Course:** ${courseSection}
**Submission Verification Code:** \`${verificationHash}\`
**Date:** ${new Date().toLocaleDateString()}

---

## 1. Simulation Executive Summary (2026–2056 Horizon)
- **2056 Debt-to-GDP Ratio:** **${result.debt2056}%** (CBO 2026 Extended Baseline: ${result.baselineDebt2056}%)
- **Net 2056 Debt Trajectory Change:** **${debtDeltaSummary}**
- **Fiscal Sustainability Grade:** **${result.fiscalSustainabilityGrade}**
- **Governing Priorities Alignment:** **${result.overallPriorityFulfillment}%** (Chosen: ${selectedPriorityTitles || 'None'})
- **Social Security (OASI) Solvency Year:** **${result.oasiDepletionYear >= 2075 ? 'Solvent 2075+' : result.oasiDepletionYear}** (June 2026 Trustees Baseline: Q4 2032)
- **Medicare Part A (HI) Solvency Year:** **${result.hiDepletionYear >= 2075 ? 'Solvent 2075+' : result.hiDepletionYear}** (June 2026 Trustees Baseline: Q2 2033)
- **Long-Run (r − g) Snowball Spread:** **${finalProj?.rMinusGSpread}%** (Real Rate r: ${finalProj?.realInterestRate}%, Real Growth g: ${finalProj?.realGdpGrowthRate}%)
- **2056 Primary / Net Interest / Unified Deficit:** **${result.primaryDeficit2056}%** / **${result.netInterest2056}%** / **${result.unifiedDeficit2056}% of GDP**
- **Fall 2026 Economic Conditions Tested:** CPI-U Inflation ${result.activeIndicators2026.cpiInflationRate}%, Unemployment ${result.activeIndicators2026.unemploymentRate}%, Real GDP ${result.activeIndicators2026.realGdpGrowth2026}%, 10-Yr Treasury Yield ${result.activeIndicators2026.tenYearTreasuryYield}%

---

## 2. Enacted Legislative Policy Package (${enactedPolicies.length} Proposals)
${enactedPolicyList || '*No policies enacted*'}

---

## 3. Macroeconomic Reflection & Analytical Responses

### Prompt 1: Domar Debt Dynamics & (r − g) Snowball Stabilization
${prompt1 || '*Response pending*'}

### Prompt 2: Demographic Retirement Wave & Trust Fund Solvency (2032 OASI / 2033 HI)
${prompt2 || '*Response pending*'}

### Prompt 3: AI Productivity Frontier vs Factor Income Share Compression (wL / Y)
${prompt3 || '*Response pending*'}

### Prompt 4: Tradeoff Analysis & Political Economy
${prompt4 || '*Response pending*'}
`;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(markdown);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopiedStatus('Copied to Clipboard!');
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = markdown;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopiedStatus('Copied to Clipboard!');
      } catch {
        setCopiedStatus('Use Print PDF to Export');
      }
    }
    setTimeout(() => setCopiedStatus(null), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Assignment Canvas Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-2">
              <GraduationCap className="w-4 h-4" />
              <span>CANVAS LMS INDIVIDUAL STUDENT ASSIGNMENT MODULE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Lab Assignment: Steering the Fiscal Ship (2026–2056)
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed max-w-3xl">
              Apply intermediate macroeconomic theory to stabilize the US long-term debt trajectory from its FY2026 baseline (101% of GDP rising to 175% by 2056 post-OBBBA) amidst the Q4 2032 OASI cliff and the AI automation frontier.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-slate-800 text-xs text-slate-400 font-mono tabular-nums">
              <span>
                Points: <strong>100 Pts</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Submission: <strong>File Upload (PDF) or Online Text</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Verification Hash: <strong className="text-amber-400">{verificationHash}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 print:hidden">
            <button
              onClick={handleCopyCanvasText}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              {copiedStatus ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{copiedStatus}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Canvas Text Entry</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Export Canvas PDF</span>
            </button>

            <button
              onClick={() => setShowInstructorGuide(!showInstructorGuide)}
              className="px-4 py-1.5 rounded-lg text-[11px] font-medium text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showInstructorGuide ? 'Hide Instructor Guide' : 'Professor Canvas Setup'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Instructor Canvas Setup Guide (Toggleable) */}
      {showInstructorGuide && (
        <div className="bg-slate-950 border border-amber-500/40 rounded-xl p-6 space-y-4 print:hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-amber-400 font-mono flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>PROFESSOR / INSTRUCTOR CANVAS SETUP GUIDE</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-500">
              For Canvas LMS Admins &amp; Instructors
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
            <div className="space-y-2">
              <strong className="text-white block font-mono">1. Canvas Assignment Settings:</strong>
              <ul className="list-disc list-inside space-y-1 text-slate-400">
                <li>
                  <strong>Assignment Name:</strong> Lab: Steering the Fiscal Ship (2026–2056)
                </li>
                <li>
                  <strong>Points:</strong> 100 Points
                </li>
                <li>
                  <strong>Submission Type:</strong> Online &rarr; Select <em>File Uploads</em> (PDF) and{' '}
                  <em>Text Entry</em>
                </li>
                <li>
                  <strong>Verification:</strong> Every student receives a deterministic{' '}
                  <code>FSW-MACRO-XXXX-XXXX</code> hash derived from their name, student ID, enacted policies, and 2056 debt outcome.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <strong className="text-white block font-mono">
                2. Canvas Embed / External Tool Iframe:
              </strong>
              <p className="text-slate-400 leading-relaxed">
                Embed this simulation directly inside a Canvas Page or Assignment via the Rich Content Editor HTML view:
              </p>
              <div className="bg-slate-900 p-2.5 rounded border border-slate-800 font-mono text-[11px] text-cyan-300 break-all select-all">
                {`<iframe src="${window.location.origin}" width="100%" height="850" style="border:none; border-radius:12px;" allow="clipboard-write"></iframe>`}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Identification & Status Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Student Credential Form */}
        <div className="md:col-span-2 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Student &amp; Course Submission Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-mono">Student Full Name *</label>
              <input
                type="text"
                placeholder="e.g. Alex Morgan"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-mono">
                Student ID / College Email *
              </label>
              <input
                type="text"
                placeholder="e.g. amorgan@university.edu"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-slate-400 block mb-1 font-mono">Course Name &amp; Section</label>
              <input
                type="text"
                value={courseSection}
                onChange={(e) => setCourseSection(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Assignment Progress & Grade Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Assignment Status
              </span>
              <span className="font-mono text-xs font-bold text-amber-400">
                Grade: {result.fiscalSustainabilityGrade}
              </span>
            </div>

            {/* Checklist */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                    isMandateReady ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  ✓
                </span>
                <span className={isMandateReady ? 'text-slate-200' : 'text-slate-500'}>
                  Governing Priorities Set ({selectedPriorityIds.length}/3)
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                      isPolicyReady ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    ✓
                  </span>
                  <span className={isPolicyReady ? 'text-slate-200' : 'text-slate-500'}>
                    Policy Package ({enactedPolicies.length}/4+ enacted)
                  </span>
                </div>
                {!isPolicyReady && (
                  <button
                    onClick={onOpenDeck}
                    className="text-[11px] font-mono text-amber-400 hover:underline cursor-pointer print:hidden whitespace-nowrap"
                  >
                    Open Deck &rarr;
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                    isWritingReady ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  ✓
                </span>
                <span className={isWritingReady ? 'text-slate-200' : 'text-slate-500'}>
                  4 Reflection Prompts ({totalWords} words)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 mt-4 text-[11px] text-slate-400 font-mono tabular-nums flex items-center justify-between">
            <div>
              <span>2056 Debt Path: </span>
              <strong className="text-white">{result.debt2056}% GDP</strong>
              <span className="block text-slate-500">Auto-saved locally</span>
            </div>
            <button
              onClick={onOpenSandbox}
              className="text-[11px] text-cyan-400 hover:underline cursor-pointer print:hidden whitespace-nowrap"
            >
              Stress-Test &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Rubric Breakdown Table (100 Points) */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Award className="w-4 h-4 text-cyan-400" />
            <span>Canvas Grading Rubric (100 Points Total)</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">4 Criteria × 25 Pts Each</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="font-bold text-amber-400 block mb-1">
              1. Domar Debt Stabilization (25 Pts)
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Bend the 2056 debt trajectory well below the 175% CBO baseline (target ≤ 105% GDP) and counter the (r − g) snowball.
            </p>
            <div className="mt-2 text-[10px] font-mono text-slate-500 tabular-nums">
              Current Path: {result.debt2056}% ({result.fiscalSustainabilityGrade})
            </div>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="font-bold text-sky-400 block mb-1">
              2. Trust Fund &amp; Demographics (25 Pts)
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Extend the Q4 2032 Social Security (OASI) and Q2 2033 Medicare (HI) depletion dates while protecting generational equity.
            </p>
            <div className="mt-2 text-[10px] font-mono text-slate-500 tabular-nums">
              OASI: {result.oasiDepletionYear >= 2075 ? '2075+' : result.oasiDepletionYear} · HI:{' '}
              {result.hiDepletionYear >= 2075 ? '2075+' : result.hiDepletionYear}
            </div>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="font-bold text-emerald-400 block mb-1">
              3. AI &amp; Factor Shares (25 Pts)
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Modernize clean grid capacity, clinical AI productivity, and tax bases resilient to wL / Y labor-share erosion.
            </p>
            <div className="mt-2 text-[10px] font-mono text-slate-500 tabular-nums">
              AI Readiness: {result.aiReadinessScore}/100
            </div>
          </div>

          <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="font-bold text-indigo-400 block mb-1">
              4. Economic Analysis Rigor (25 Pts)
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Demonstrate analytical mastery across all four prompts using formal macro equations and empirical 2026–2056 metrics.
            </p>
            <div className="mt-2 text-[10px] font-mono text-slate-500 tabular-nums">
              Words Written: {totalWords} words
            </div>
          </div>
        </div>
      </div>

      {/* 4 Canvas Academic Reflection Writing Prompts */}
      <div className="space-y-6">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Part 3: Written Analytical Responses (Canvas Text Submission)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Write complete, paragraph-length responses (minimum 75 words each). Cite formal macroeconomic mechanisms and specific figures from your 2026–2056 simulation run.
          </p>
        </div>

        {/* Prompt 1: Domar Equation */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-amber-400">
              PROMPT 1: DOMAR DEBT ACCUMULATION &amp; (r − g) SNOWBALL DYNAMICS (25 PTS)
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Word Count:{' '}
              <strong className={words1 >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                {words1}
              </strong>{' '}
              / 75 min
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            State the discrete Domar identity:{' '}
            <code className="bg-slate-950 px-1.5 py-0.5 rounded text-cyan-300 font-mono">
              Δ(B/Y) = [(r − g)/(1 + g)](B/Y) + (D/Y)
            </code>
            . Using your active 2056 simulation figures (Real rate{' '}
            <strong className="text-white">{finalProj?.realInterestRate}%</strong>, Real growth{' '}
            <strong className="text-white">{finalProj?.realGdpGrowthRate}%</strong>, Spread{' '}
            <strong className="text-white">{finalProj?.rMinusGSpread}%</strong>, Primary Deficit{' '}
            <strong className="text-white">{finalProj?.primaryDeficitPctGDP}%</strong>, Net Interest{' '}
            <strong className="text-white">{finalProj?.netInterestPctGDP}%</strong>), explain whether your package stabilized debt via primary deficit reduction, post-OBBBA revenues, or growth dilution.
          </p>

          <textarea
            rows={5}
            value={prompt1}
            onChange={(e) => setPrompt1(e.target.value)}
            placeholder="In our 2026–2056 simulation, the debt-to-GDP trajectory is governed by Domar's law of motion... (Explain how your policy choices shifted D/Y and interacted with the r − g spread)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-400 transition-colors font-sans leading-relaxed"
          />
        </div>

        {/* Prompt 2: Demographics & Trust Funds */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-sky-400">
              PROMPT 2: DEMOGRAPHIC RETIREMENT WAVE &amp; 2032/2033 TRUST FUND CLIFFS (25 PTS)
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Word Count:{' '}
              <strong className={words2 >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                {words2}
              </strong>{' '}
              / 75 min
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Under the June 2026 Trustees Reports, OASI depletes in <strong>Q4 2032</strong> (22% automatic benefit cut) and Medicare Part A (HI) depletes in <strong>Q2 2033</strong> as workers per beneficiary decline toward 2.1. Explain why PAYGO trust funds face structural deficits under demographic aging, analyze how your reforms shifted OASI solvency (your result:{' '}
            <strong className="text-white">
              {result.oasiDepletionYear >= 2075 ? '2075+' : result.oasiDepletionYear}
            </strong>
            ), and evaluate intergenerational equity across younger workers and retirees.
          </p>

          <textarea
            rows={5}
            value={prompt2}
            onChange={(e) => setPrompt2(e.target.value)}
            placeholder="Social Security (OASI) and Medicare Part A operate as pay-as-you-go (PAYGO) social insurance programs... (Evaluate payroll tax cap reforms above $184,500, benefit indexing, retirement age, or immigration inflows)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-400 transition-colors font-sans leading-relaxed"
          />
        </div>

        {/* Prompt 3: AI & Factor Income Shares */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-emerald-400">
              PROMPT 3: AI PRODUCTIVITY FRONTIER VS FACTOR INCOME SHARE EROSION (25 PTS)
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Word Count:{' '}
              <strong className={words3 >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                {words3}
              </strong>{' '}
              / 75 min
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Evaluate the claim that frontier AI productivity alone can &ldquo;grow the US out of debt.&rdquo; Address: (a) Why wage-indexed Social Security benefit formulas (AIME) generate delayed spending liabilities when average wages surge; and (b) How cognitive task automation could compress the labor share of national income (
            <code className="bg-slate-950 px-1 py-0.5 rounded text-emerald-300 font-mono">wL/Y</code>
            ), eroding FICA payroll tax receipts unless capital/compute income is taxed or broadened.
          </p>

          <textarea
            rows={5}
            value={prompt3}
            onChange={(e) => setPrompt3(e.target.value)}
            placeholder="While higher Total Factor Productivity (TFP) expands the GDP denominator... (Discuss AIME wage-indexing lags and Acemoglu-Restrepo factor-share shifts between labor wL/Y and capital ΠK/Y)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-400 transition-colors font-sans leading-relaxed"
          />
        </div>

        {/* Prompt 4: Tradeoff Analysis */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-indigo-400">
              PROMPT 4: ECONOMIC TRADEOFF ANALYSIS &amp; POLITICAL ECONOMY (25 PTS)
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              Word Count:{' '}
              <strong className={words4 >= 75 ? 'text-emerald-400' : 'text-amber-400'}>
                {words4}
              </strong>{' '}
              / 75 min
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Identify the single enacted proposal in your package that carries the largest Harberger deadweight loss, capital/labor supply distortion, or distributional friction. Defend why you enacted it despite those costs in order to achieve long-term sovereign solvency and fulfill your chosen governing priorities.
          </p>

          <textarea
            rows={5}
            value={prompt4}
            onChange={(e) => setPrompt4(e.target.value)}
            placeholder="The most economically contentious reform in our package is... (Analyze marginal tax or benefit elasticities, deadweight loss triangles, or political economy constraints)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-colors font-sans leading-relaxed"
          />
        </div>
      </div>

      {/* Submission Action Callout Banner */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-xs font-mono text-amber-400 block mb-1 tabular-nums">
            CANVAS SUBMISSION READY: {totalWords} WORDS WRITTEN · VERIFICATION CODE: {verificationHash}
          </span>
          <p className="text-xs text-slate-300">
            Submit your work to Canvas via <strong>File Upload (PDF)</strong> using Print PDF, or paste the formatted Markdown report directly into Canvas <strong>Text Entry</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleCopyCanvasText}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-4 h-4" />
            <span>Copy for Canvas</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
