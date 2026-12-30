/**
 * Macroeconomic Simulation Engine: Domar Debt Dynamics & 2026–2056 Horizons
 * Calibrated to Official 2026 CBO Long-Term Budget Outlook, Fall 2026 BLS/BEA/FOMC Data,
 * and the June 2026 Social Security & Medicare Trustees Reports.
 */

import {
  FiscalTransmissionChannels,
  MacroScenarioParameters,
  PolicyOption,
  PriorityId,
  RealTime2026Indicators,
  SimulationResult,
  YearProjection,
} from '../types/fiscal';

// Official Fall 2026 US Macroeconomic Benchmark (BLS Sep 2026, BEA Q3 2026, FOMC Oct 28, 2026)
export const DEFAULT_2026_INDICATORS: RealTime2026Indicators = {
  cpiInflationRate: 3.7, // BLS Sep 2026 YoY CPI-U (energy rebound & tariff pass-through; Core CPI 2.6%; 2027 COLA 3.6%)
  unemploymentRate: 4.2, // BLS Sep 2026 unemployment rate (balanced at CBO NAIRU)
  realGdpGrowth2026: 2.4, // Full-year 2026 real GDP growth consensus (Q3 2026 BEA advance hit 3.4% SAAR)
  tenYearTreasuryYield: 4.4, // Late-2026 10-year Treasury note yield (4.2%–4.7% range amid OBBBA supply)
  federalFundsRate: 3.9, // Oct 28, 2026 FOMC target range 3.75%–4.00% (3.88% effective)
  naturalUnemploymentRate: 4.2, // CBO NAIRU benchmark
  fedInflationTarget: 2.0, // Federal Reserve 2.0% long-run inflation target
};

export const DEFAULT_SCENARIO: MacroScenarioParameters = {
  aiProductivityMultiplier: 0.6, // Baseline CBO tech TFP contribution (+0.6% annual TFP)
  realInterestRateRegime: 1.7, // Baseline CBO real portfolio rate (~1.7% real -> ~3.95% long-run nominal with debt risk premium)
  demographicTrajectory: 'baseline',
  laborShareAdjustment: 0.0, // Baseline stable factor shares (0.0% of GDP shift)
  indicators2026: DEFAULT_2026_INDICATORS,
  presetScenarioName: 'cbo_2026_baseline',
};

export const PRESET_SCENARIOS: Record<string, Partial<MacroScenarioParameters>> = {
  cbo_2026_baseline: {
    presetScenarioName: 'cbo_2026_baseline',
    indicators2026: { ...DEFAULT_2026_INDICATORS },
    aiProductivityMultiplier: 0.6,
    realInterestRateRegime: 1.7,
    demographicTrajectory: 'baseline',
    laborShareAdjustment: 0.0,
  },
  soft_landing: {
    presetScenarioName: 'soft_landing',
    indicators2026: {
      cpiInflationRate: 2.1,
      unemploymentRate: 4.0,
      realGdpGrowth2026: 2.3,
      tenYearTreasuryYield: 3.7,
      federalFundsRate: 3.1,
      naturalUnemploymentRate: 4.2,
      fedInflationTarget: 2.0,
    },
    aiProductivityMultiplier: 0.7,
    realInterestRateRegime: 1.4,
    demographicTrajectory: 'baseline',
    laborShareAdjustment: 0.0,
  },
  stagflation_shock: {
    presetScenarioName: 'stagflation_shock',
    indicators2026: {
      cpiInflationRate: 4.9,
      unemploymentRate: 5.6,
      realGdpGrowth2026: 0.5,
      tenYearTreasuryYield: 5.3,
      federalFundsRate: 4.9,
      naturalUnemploymentRate: 4.2,
      fedInflationTarget: 2.0,
    },
    aiProductivityMultiplier: 0.3,
    realInterestRateRegime: 2.7,
    demographicTrajectory: 'baseline',
    laborShareAdjustment: -0.5,
  },
  ai_productivity_boom: {
    presetScenarioName: 'ai_productivity_boom',
    indicators2026: {
      cpiInflationRate: 2.3,
      unemploymentRate: 4.1,
      realGdpGrowth2026: 3.2,
      tenYearTreasuryYield: 4.1,
      federalFundsRate: 3.5,
      naturalUnemploymentRate: 4.2,
      fedInflationTarget: 2.0,
    },
    aiProductivityMultiplier: 1.4,
    realInterestRateRegime: 1.6,
    demographicTrajectory: 'baseline',
    laborShareAdjustment: -1.2,
  },
};

/**
 * Calculates transmission channels: how 2026 inflation, unemployment,
 * real GDP growth, and Treasury rates affect government outlays and tax revenues.
 */
export function calculateFiscalTransmission(
  indicators: RealTime2026Indicators,
  realGdpGrowth: number,
  debtToGdp: number
): FiscalTransmissionChannels {
  const inflationGap = indicators.cpiInflationRate - indicators.fedInflationTarget; // e.g. 3.7% - 2.0% = +1.7%
  const laborSlackGap = indicators.unemploymentRate - indicators.naturalUnemploymentRate; // e.g. 4.2% - 4.2% = 0.0%
  const gdpGrowthGap = realGdpGrowth - 1.8; // potential growth anchor

  // 1. Inflation COLA Outlays: Each +1% excess CPI raises Social Security, civilian/military pensions,
  // SSI, and veterans' benefits by ~0.14% of GDP through mandatory statutory COLAs.
  const inflationColaOutlaysPctGDP = Math.max(-0.5, Math.round(inflationGap * 0.14 * 100) / 100);

  // 2. Automatic Stabilizers (Spending): Each +1% unemployment above NAIRU raises Unemployment Insurance,
  // Medicaid enrollment, and SNAP outlays by ~0.35% of GDP.
  const automaticStabilizersOutlaysPctGDP = Math.max(-0.4, Math.round(laborSlackGap * 0.35 * 100) / 100);

  // 3. Unemployment Revenue Loss (Tax Base): Each +1% unemployment reduces aggregate labor compensation (wL),
  // lowering federal income and FICA payroll tax collections by ~0.55% of GDP.
  const unemploymentTaxRevenueLossPctGDP = Math.round(laborSlackGap * 0.55 * 100) / 100;

  // 4. GDP Revenue Elasticity: Federal revenue elasticity to real GDP growth (~0.22% of GDP per +1% growth).
  const gdpRevenueElasticityBonusPctGDP = Math.round(gdpGrowthGap * 0.22 * 100) / 100;

  // 5. Debt Rollover Interest Cost: Current 10-Yr Treasury yield (4.4%) vs historical low-coupon stock (~2.4%).
  const yieldGap = Math.max(0, indicators.tenYearTreasuryYield - 2.4);
  const debtRolloverInterestOutlaysPctGDP = Math.round((yieldGap / 100) * (debtToGdp * 0.32) * 10) / 10;

  return {
    inflationColaOutlaysPctGDP,
    automaticStabilizersOutlaysPctGDP,
    unemploymentTaxRevenueLossPctGDP,
    gdpRevenueElasticityBonusPctGDP,
    debtRolloverInterestOutlaysPctGDP,
  };
}

interface TrajectoryPointInternal {
  year: number;
  debtToGdp: number;
  primaryDeficitPctGDP: number;
  netInterestPctGDP: number;
  unifiedDeficitPctGDP: number;
  revenuesPctGDP: number;
  outlaysPctGDP: number;
  realGdpGrowthRate: number;
  realInterestRate: number;
  nominalInterestRate: number;
  rMinusGSpread: number;
  nominalGdpTrillions: number;
  debtTrillions: number;
  transmission: FiscalTransmissionChannels;
}

/**
 * Core deterministic 30-year Domar path solver (2026–2056).
 * Running this with ([], DEFAULT_SCENARIO) yields the exact CBO 2026 Extended Baseline
 * (101.0% Debt/GDP in 2026 -> 175.0% in 2056; Net Interest 3.3% -> 6.9%; Unified Deficit 5.8% -> 9.1%),
 * ensuring zero spurious divergence when no policies or shocks are active.
 */
function simulatePath(
  enactedPolicies: PolicyOption[],
  scenario: MacroScenarioParameters
): TrajectoryPointInternal[] {
  const startYear = 2026;
  const endYear = 2056;
  const indicators = scenario.indicators2026;

  let totalTfpShift = 0;
  let totalLaborSupplyShift = 0;
  let totalCapitalFormationShift = 0;

  for (const policy of enactedPolicies) {
    totalTfpShift += policy.tfpGrowthShockPct;
    totalLaborSupplyShift += policy.laborSupplyShockPct;
    totalCapitalFormationShift += policy.capitalFormationShockPct;
  }

  let demoLaborGrowthAdjustment = 0;
  if (scenario.demographicTrajectory === 'low_fertility') {
    demoLaborGrowthAdjustment = -0.3;
  } else if (scenario.demographicTrajectory === 'high_immigration_growth') {
    demoLaborGrowthAdjustment = 0.35;
  }

  // Capital/reskilling shield against AI cognitive labor-share erosion
  const enactedIds = new Set(enactedPolicies.map((p) => p.id));
  const factorShareShieldCount = [
    'ai_sovereign_wealth_fund',
    'ai_worker_reskilling_voucher',
    'ai_data_center_compute_tax',
    'medicare_high_income_surcharge',
  ].filter((id) => enactedIds.has(id)).length;
  const factorShareShield = Math.min(0.65, factorShareShieldCount * 0.2);

  // Baseline transmission anchor so that DEFAULT_SCENARIO matches CBO 2026 baseline exactly
  const baselineRefTransmission = calculateFiscalTransmission(
    DEFAULT_2026_INDICATORS,
    DEFAULT_2026_INDICATORS.realGdpGrowth2026,
    101.0
  );
  const baselineNetTrans =
    baselineRefTransmission.inflationColaOutlaysPctGDP +
    baselineRefTransmission.automaticStabilizersOutlaysPctGDP +
    baselineRefTransmission.unemploymentTaxRevenueLossPctGDP -
    baselineRefTransmission.gdpRevenueElasticityBonusPctGDP;

  let currentDebtToGdp = 101.0; // CBO 2026 public debt = 101% of GDP (~$32.1T)
  let nominalGdp = 31.8; // FY2026 average nominal GDP ($31.8T -> $32.1T debt; Q3 2026 reached $33.0T SAAR)

  const points: TrajectoryPointInternal[] = [];

  for (let year = startYear; year <= endYear; year++) {
    const t = year - startYear;
    const progress = t / (endYear - startYear); // 0 to 1 across 30 years
    const shortTermWeight = Math.max(0, 1 - t / 5);

    // 1. Real GDP Growth (g):
    // Anchored at 2.4% in 2026 (DEFAULT_2026_INDICATORS), moderating structurally to 1.6% by 2056 on CBO baseline
    const baseNonTfpGrowth = (1.3 - progress * 0.3) + demoLaborGrowthAdjustment * 0.65 + totalLaborSupplyShift * 0.2;
    const totalTfpGrowth = scenario.aiProductivityMultiplier + totalTfpShift + totalCapitalFormationShift * 0.15;
    const structuralGdpGrowth = Math.max(0.4, baseNonTfpGrowth + totalTfpGrowth);
    const realGdpGrowth =
      Math.round(
        (shortTermWeight * indicators.realGdpGrowth2026 + (1 - shortTermWeight) * structuralGdpGrowth) * 100
      ) / 100;

    // 2. Real Interest Rate (r) & Nominal Effective Coupon Rate on Debt:
    // Incorporates 10-Yr Treasury yield deviations as maturing debt rolls over, plus sovereign risk premium above 110% debt/GDP
    const shortTermYieldDelta = indicators.tenYearTreasuryYield - DEFAULT_2026_INDICATORS.tenYearTreasuryYield;
    const sovereignRiskPremium = Math.max(0, (currentDebtToGdp - 110) * 0.005);
    const realInterestRate =
      scenario.realInterestRateRegime + sovereignRiskPremium + shortTermYieldDelta * 0.45 * (0.4 + 0.6 * (1 - shortTermWeight));

    // Portfolio nominal effective interest rate: starts at ~3.27% in 2026 (yielding 3.3% GDP net interest on 101% debt)
    // and converges as pre-2022 low-coupon debt rolls over into (realInterestRate + 2.0% inflation) -> ~3.95% on 175% = 6.9% GDP in 2056!
    const rolloverMaturityShare = Math.min(1, t / 7);
    const initialPortfolioNominalRate = 3.27 + shortTermYieldDelta * 0.32;
    const steadyNominalRate = Math.max(1.2, realInterestRate + 2.0);
    const nominalInterestRate =
      (1 - rolloverMaturityShare) * initialPortfolioNominalRate + rolloverMaturityShare * steadyNominalRate;

    // 3. Fiscal Transmission Channels
    const transmission = calculateFiscalTransmission(indicators, realGdpGrowth, currentDebtToGdp);
    const currentNetTrans =
      transmission.inflationColaOutlaysPctGDP +
      transmission.automaticStabilizersOutlaysPctGDP +
      transmission.unemploymentTaxRevenueLossPctGDP -
      transmission.gdpRevenueElasticityBonusPctGDP;

    // Differential macro shock relative to CBO 2026 baseline
    const macroTransmissionDeficitShock = shortTermWeight * (currentNetTrans - baselineNetTrans);

    // Factor-share compression shock (if AI shifts income from payroll-taxed labor wL/Y to lightly taxed capital)
    const laborShareFiscalDrag =
      scenario.laborShareAdjustment < 0
        ? Math.abs(scenario.laborShareAdjustment) * 0.16 * progress * (1 - factorShareShield)
        : -scenario.laborShareAdjustment * 0.12 * progress;

    // 4. Policy Primary Deficit Reductions
    let totalPolicyDeficitReduction = 0;
    for (const policy of enactedPolicies) {
      if (year <= 2026) {
        totalPolicyDeficitReduction += policy.annualDeficitImpact2026PctGDP;
      } else if (year <= 2036) {
        const subProgress = (year - 2026) / (2036 - 2026);
        totalPolicyDeficitReduction +=
          policy.annualDeficitImpact2026PctGDP +
          subProgress * (policy.annualDeficitImpact2036PctGDP - policy.annualDeficitImpact2026PctGDP);
      } else {
        const subProgress = (year - 2036) / (2056 - 2036);
        totalPolicyDeficitReduction +=
          policy.annualDeficitImpact2036PctGDP +
          subProgress * (policy.annualDeficitImpact2056PctGDP - policy.annualDeficitImpact2036PctGDP);
      }
    }

    // CBO 2026 Extended Baseline Primary Deficit: 2.5% in 2026 -> ~2.3% in 2056 (yielding 175.0% Debt/GDP in 2056)
    const cboBaselinePrimaryDeficit = 2.5 - 0.24 * progress;
    const activePrimaryDeficit =
      cboBaselinePrimaryDeficit - totalPolicyDeficitReduction + macroTransmissionDeficitShock + laborShareFiscalDrag;

    // 5. Net Interest & Unified Budget Outlays/Revenues
    const netInterestPct = (nominalInterestRate / 100) * currentDebtToGdp;
    const unifiedDeficitPct = activePrimaryDeficit + netInterestPct;

    // CBO 2026 Baseline Revenues: 17.5% of GDP in 2026 rising to 18.3% by 2056
    const cboBaselineRevenuesPct = 17.5 + progress * 0.8;
    const revenuePolicyBoost = enactedPolicies.reduce((acc, p) => {
      const yrImpact =
        year <= 2036
          ? p.annualDeficitImpact2026PctGDP +
            ((year - 2026) / 10) * (p.annualDeficitImpact2036PctGDP - p.annualDeficitImpact2026PctGDP)
          : p.annualDeficitImpact2036PctGDP +
            ((year - 2036) / 20) * (p.annualDeficitImpact2056PctGDP - p.annualDeficitImpact2036PctGDP);
      return p.category === 'revenues_tcja' ||
        p.id === 'ss_lift_payroll_tax_cap' ||
        p.id === 'medicare_high_income_surcharge' ||
        p.id === 'ai_data_center_compute_tax' ||
        p.id === 'ai_irs_tax_enforcement'
        ? acc + yrImpact
        : acc;
    }, 0);

    const activeRevenuesPct =
      cboBaselineRevenuesPct +
      revenuePolicyBoost +
      (transmission.gdpRevenueElasticityBonusPctGDP - baselineRefTransmission.gdpRevenueElasticityBonusPctGDP) *
        shortTermWeight -
      (transmission.unemploymentTaxRevenueLossPctGDP - baselineRefTransmission.unemploymentTaxRevenueLossPctGDP) *
        shortTermWeight -
      laborShareFiscalDrag;

    const activeOutlaysPct = activeRevenuesPct + unifiedDeficitPct;

    // 6. Domar Debt Accumulation Equation:
    // Δ(B/Y) = [(r - g) / (1 + g)] * (B/Y)_{t-1} + PrimaryDeficit
    const rMinusGSpread = realInterestRate - realGdpGrowth;
    const growthAdjustmentFactor = 1 + realGdpGrowth / 100;
    const snowballEffect = ((rMinusGSpread / 100) / growthAdjustmentFactor) * currentDebtToGdp;

    const debtTrillions = (currentDebtToGdp / 100) * nominalGdp;

    points.push({
      year,
      debtToGdp: Math.max(10, Math.round(currentDebtToGdp * 10) / 10),
      primaryDeficitPctGDP: Math.round(activePrimaryDeficit * 10) / 10,
      netInterestPctGDP: Math.round(netInterestPct * 10) / 10,
      unifiedDeficitPctGDP: Math.round(unifiedDeficitPct * 10) / 10,
      revenuesPctGDP: Math.round(activeRevenuesPct * 10) / 10,
      outlaysPctGDP: Math.round(activeOutlaysPct * 10) / 10,
      realGdpGrowthRate: Math.round(realGdpGrowth * 100) / 100,
      realInterestRate: Math.round(realInterestRate * 100) / 100,
      nominalInterestRate: Math.round(nominalInterestRate * 100) / 100,
      rMinusGSpread: Math.round(rMinusGSpread * 100) / 100,
      nominalGdpTrillions: Math.round(nominalGdp * 10) / 10,
      debtTrillions: Math.round(debtTrillions * 10) / 10,
      transmission,
    });

    // Advance nominal GDP & debt stock to next year
    const inflationRate = Math.max(
      0.018,
      (indicators.cpiInflationRate / 100) * shortTermWeight + 0.02 * (1 - shortTermWeight)
    );
    nominalGdp = nominalGdp * (1 + realGdpGrowth / 100 + inflationRate);
    currentDebtToGdp = Math.max(10, currentDebtToGdp + snowballEffect + activePrimaryDeficit);
  }

  return points;
}

export function runFiscalSimulation(
  enactedPolicyIds: string[],
  catalog: PolicyOption[],
  selectedPriorityIds: PriorityId[],
  scenario: MacroScenarioParameters
): SimulationResult {
  const enactedPolicies = catalog.filter((p) => enactedPolicyIds.includes(p.id));
  const indicators = scenario.indicators2026;

  // 1. Trust Fund Solvency Calculations (June 2026 Trustees Report Baselines: OASI = 2032, HI = 2033)
  let oasiShiftYears = 0;
  let hiShiftYears = 0;

  for (const policy of enactedPolicies) {
    oasiShiftYears += policy.oasiTrustFundYearsChange;
    hiShiftYears += policy.hiTrustFundYearsChange;
  }

  if (scenario.demographicTrajectory === 'low_fertility') {
    oasiShiftYears -= 2;
    hiShiftYears -= 2;
  } else if (scenario.demographicTrajectory === 'high_immigration_growth') {
    oasiShiftYears += 3;
    hiShiftYears += 2;
  }

  // Excess inflation above Fall 2026 baseline (e.g. > 4.2% stagflation) accelerates COLA drain;
  // rapid disinflation (< 2.4%) modestly eases near-term COLA outflow pressure.
  if (indicators.cpiInflationRate >= 4.3) {
    oasiShiftYears -= 1;
  } else if (indicators.cpiInflationRate <= 2.3) {
    oasiShiftYears += 1;
  }

  // Cognitive AI labor-share compression erodes payroll-tax-financed trust funds unless shielded
  if (
    scenario.laborShareAdjustment <= -1.5 &&
    !enactedPolicyIds.includes('ai_sovereign_wealth_fund') &&
    !enactedPolicyIds.includes('ss_lift_payroll_tax_cap')
  ) {
    oasiShiftYears -= 1;
    hiShiftYears -= 1;
  }

  const oasiDepletionYear = Math.max(2028, Math.min(2075, 2032 + oasiShiftYears));
  const hiDepletionYear = Math.max(2028, Math.min(2075, 2033 + hiShiftYears));

  // 2. Run Active Trajectory & Official CBO 2026 Extended Baseline Trajectory
  const baselinePoints = simulatePath([], DEFAULT_SCENARIO);
  const activePoints = simulatePath(enactedPolicies, scenario);

  const projections: YearProjection[] = activePoints.map((pt, idx) => ({
    ...pt,
    baselineDebtToGdp: baselinePoints[idx].debtToGdp,
    oasiTrustFundSolvent: pt.year < oasiDepletionYear,
    hiTrustFundSolvent: pt.year < hiDepletionYear,
  }));

  const finalYearProj = projections[projections.length - 1];
  const debt2056 = finalYearProj.debtToGdp;
  const baselineDebt2056 = finalYearProj.baselineDebtToGdp;
  const debtReduction2056Raw = Math.round((baselineDebt2056 - debt2056) * 10) / 10;
  const debtReduction2056 = Object.is(debtReduction2056Raw, -0) ? 0 : debtReduction2056Raw;

  // 3. Score Governing Priorities Fulfillment
  const priorityScores: Record<PriorityId, number> = {
    tech_ai_frontier: 0,
    intergen_safety_net: 0,
    fiscal_prudence: 0,
    supply_side_growth: 0,
    worker_transition: 0,
    strategic_clean_resilience: 0,
  };

  for (const policy of enactedPolicies) {
    for (const [pId, impact] of Object.entries(policy.priorityImpacts)) {
      priorityScores[pId as PriorityId] += impact;
    }
  }

  // Outcome-based adjustments for priority criteria
  if (debt2056 <= 85) priorityScores.fiscal_prudence += 4;
  else if (debt2056 <= 105) priorityScores.fiscal_prudence += 2;
  else if (debt2056 >= 150) priorityScores.fiscal_prudence -= 3;

  if (oasiDepletionYear >= 2045) priorityScores.intergen_safety_net += 2;
  if (hiDepletionYear >= 2045) priorityScores.intergen_safety_net += 1;

  if (enactedPolicies.length > 0 && finalYearProj.realGdpGrowthRate >= 2.0) {
    priorityScores.tech_ai_frontier += 1;
  }
  if (enactedPolicies.length > 0 && finalYearProj.revenuesPctGDP <= 18.5) {
    priorityScores.supply_side_growth += 2;
  }
  if (enactedPolicies.length > 0 && debt2056 <= 120) {
    priorityScores.strategic_clean_resilience += 1;
  }

  let totalSelectedPoints = 0;
  const maxPossiblePerPriority = 7;
  for (const pId of selectedPriorityIds) {
    const clamped = Math.min(maxPossiblePerPriority, Math.max(0, priorityScores[pId]));
    totalSelectedPoints += clamped;
  }
  const maxBenchmarkPoints = selectedPriorityIds.length * maxPossiblePerPriority;
  const overallPriorityFulfillment =
    maxBenchmarkPoints > 0
      ? Math.min(100, Math.round((totalSelectedPoints / maxBenchmarkPoints) * 100))
      : 0;

  // 4. Calculate Fiscal Sustainability Grade (2056 Horizon)
  let fiscalSustainabilityGrade: SimulationResult['fiscalSustainabilityGrade'] = 'C';
  if (debt2056 <= 75 && finalYearProj.primaryDeficitPctGDP <= 0.5) fiscalSustainabilityGrade = 'A+';
  else if (debt2056 <= 90) fiscalSustainabilityGrade = 'A';
  else if (debt2056 <= 105) fiscalSustainabilityGrade = 'A-';
  else if (debt2056 <= 120) fiscalSustainabilityGrade = 'B+';
  else if (debt2056 <= 135) fiscalSustainabilityGrade = 'B';
  else if (debt2056 <= 150) fiscalSustainabilityGrade = 'B-';
  else if (debt2056 <= 165) fiscalSustainabilityGrade = 'C+';
  else if (debt2056 <= 180) fiscalSustainabilityGrade = 'C';
  else if (debt2056 <= 195) fiscalSustainabilityGrade = 'D';
  else fiscalSustainabilityGrade = 'F';

  // 5. Intergenerational Fairness Index
  let fairness = 60;
  if (debt2056 < 105) fairness += 20;
  else if (debt2056 > 150) fairness -= 20;
  if (oasiDepletionYear > 2040) fairness += 10;
  if (enactedPolicyIds.includes('social_expand_child_tax_credit')) fairness += 10;
  if (enactedPolicyIds.includes('ss_lift_payroll_tax_cap')) fairness += 5;
  if (enactedPolicyIds.includes('ai_worker_reskilling_voucher')) fairness += 5;
  fairness = Math.max(10, Math.min(100, fairness));

  // 6. AI Readiness Score
  let aiReadiness = 50;
  if (enactedPolicyIds.includes('infra_nuclear_ai_grid_fasttrack')) aiReadiness += 15;
  if (enactedPolicyIds.includes('ai_federal_frontier_rd')) aiReadiness += 15;
  if (enactedPolicyIds.includes('ai_worker_reskilling_voucher')) aiReadiness += 10;
  if (enactedPolicyIds.includes('medicare_ai_clinical_automation')) aiReadiness += 10;
  if (enactedPolicyIds.includes('immigration_high_skill_care')) aiReadiness += 10;
  if (scenario.aiProductivityMultiplier >= 1.0) aiReadiness += 10;
  aiReadiness = Math.max(10, Math.min(100, aiReadiness));

  return {
    projections,
    debt2056: finalYearProj.debtToGdp,
    baselineDebt2056: finalYearProj.baselineDebtToGdp,
    debtReduction2056,
    primaryDeficit2056: finalYearProj.primaryDeficitPctGDP,
    netInterest2056: finalYearProj.netInterestPctGDP,
    unifiedDeficit2056: finalYearProj.unifiedDeficitPctGDP,
    oasiDepletionYear,
    hiDepletionYear,
    priorityScores,
    overallPriorityFulfillment,
    fiscalSustainabilityGrade,
    intergenerationalFairnessScore: fairness,
    aiReadinessScore: aiReadiness,
    transmission2026: projections[0].transmission,
    activeIndicators2026: indicators,
  };
}
