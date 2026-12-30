/**
 * Macroeconomic and Fiscal Policy Simulation Types
 * Designed for 200-Level College Macroeconomics
 * Updated with Fall 2026 Official CBO, BLS, BEA, Federal Reserve & Trustees Data
 */

export type PolicyCategory =
  | 'demographics_entitlements'
  | 'healthcare_longevity'
  | 'ai_automation_economy'
  | 'revenues_tcja'
  | 'defense_infrastructure';

export type PriorityId =
  | 'tech_ai_frontier'
  | 'intergen_safety_net'
  | 'fiscal_prudence'
  | 'supply_side_growth'
  | 'worker_transition'
  | 'strategic_clean_resilience';

export interface GoverningPriority {
  id: PriorityId;
  title: string;
  shortTagline: string;
  description: string;
  economicPhilosophy: string;
  targetCriteria: {
    maxDebt2056?: number; // % of GDP
    minAIInvestment?: number; // % of GDP
    minWorkerReskilling?: number;
    protectLowIncomeBenefits?: boolean;
    maxTaxBurdenGDP?: number;
    preserveTrustFunds?: boolean;
  };
  preferredCategory: PolicyCategory;
}

export interface PolicyOption {
  id: string;
  title: string;
  category: PolicyCategory;
  summary: string;
  fullMacroDescription: string;

  // Fiscal Impact: positive numbers = improves budget (deficit reduction), negative = costs money (increases deficit)
  annualDeficitImpact2026PctGDP: number; // e.g., +0.4% or -0.3%
  annualDeficitImpact2036PctGDP: number;
  annualDeficitImpact2056PctGDP: number;
  tenYearCumulativeBillions: number; // e.g. +$1,200B or -$850B

  // Demographic & Trust Fund effects
  oasiTrustFundYearsChange: number; // Change in Social Security OASI depletion year (baseline: 2032)
  hiTrustFundYearsChange: number; // Change in Medicare Part A (HI) depletion year (baseline: 2033)

  // Dynamic Macro & Growth effects
  tfpGrowthShockPct: number; // impact on annual Total Factor Productivity growth (e.g. +0.08% or -0.05%)
  laborSupplyShockPct: number; // impact on labor supply / participation rate
  capitalFormationShockPct: number; // impact on investment / capital stock

  // Governing philosophy score impact (-3 to +3)
  priorityImpacts: Record<PriorityId, number>;

  // Mutually exclusive policy IDs (e.g. repealing OBBBA vs expanding OBBBA tax cuts)
  mutuallyExclusiveWith?: string[];

  // Macroeconomic Analysis details for students
  proArguments: string[];
  conArguments: string[];
  macroEconomicMechanism: string; // Academic economic theory (e.g. Ramsey-Cass-Koopmans, Harberger incidence, Domar stability)
  current2026Context: string; // Current legislative / economic reality in late 2026
}

export interface RealTime2026Indicators {
  cpiInflationRate: number; // BLS Sep 2026 YoY CPI-U (3.7%; Core CPI 2.6%; 2027 SSA COLA 3.6%)
  unemploymentRate: number; // BLS Sep 2026 unemployment rate (4.2%, matching NAIRU)
  realGdpGrowth2026: number; // Full-year 2026 real GDP growth consensus (2.4%; Q3 2026 BEA 3.4% SAAR)
  tenYearTreasuryYield: number; // Late-2026 nominal 10-Yr Treasury note yield (4.4%)
  federalFundsRate: number; // Oct 28, 2026 FOMC target range 3.75%-4.00% (3.9% effective)
  naturalUnemploymentRate: number; // CBO NAIRU benchmark (4.2%)
  fedInflationTarget: number; // Fed long-run inflation anchor (2.0%)
}

export interface MacroScenarioParameters {
  aiProductivityMultiplier: number; // 0.2% (stagnant), 0.6% (baseline CBO), 1.2% (AI boom), 2.0% (transformative leap)
  realInterestRateRegime: number; // in % (e.g., 0.5% low, 1.7% baseline CBO, 3.2% risk premium spike)
  demographicTrajectory: 'low_fertility' | 'baseline' | 'high_immigration_growth';
  laborShareAdjustment: number; // in % of GDP (-4.0% AI labor share compression to +1.0% labor-augmenting tasks)

  // Real-time Fall 2026 economic indicators
  indicators2026: RealTime2026Indicators;
  presetScenarioName?: 'cbo_2026_baseline' | 'soft_landing' | 'stagflation_shock' | 'ai_productivity_boom';
}

export interface FiscalTransmissionChannels {
  inflationColaOutlaysPctGDP: number; // How CPI > 2.0% increases Social Security, pensions, SNAP outlays
  automaticStabilizersOutlaysPctGDP: number; // How unemployment > NAIRU raises UI, Medicaid, safety net
  unemploymentTaxRevenueLossPctGDP: number; // How unemployment reduces FICA and personal income tax receipts
  gdpRevenueElasticityBonusPctGDP: number; // How higher/lower GDP growth shifts overall tax base
  debtRolloverInterestOutlaysPctGDP: number; // How current Treasury yields roll over into debt service
}

export interface YearProjection {
  year: number;
  debtToGdp: number; // % of GDP
  baselineDebtToGdp: number;
  primaryDeficitPctGDP: number; // % of GDP
  netInterestPctGDP: number; // Nominal net interest outlays (% of GDP)
  unifiedDeficitPctGDP: number; // Total deficit = primary + net interest (% of GDP)
  revenuesPctGDP: number;
  outlaysPctGDP: number;
  realGdpGrowthRate: number; // g in %
  realInterestRate: number; // r in %
  nominalInterestRate: number; // effective nominal coupon rate in %
  rMinusGSpread: number; // r - g in %
  nominalGdpTrillions: number;
  debtTrillions: number;
  oasiTrustFundSolvent: boolean;
  hiTrustFundSolvent: boolean;
  transmission: FiscalTransmissionChannels;
}

export interface SimulationResult {
  projections: YearProjection[];
  debt2056: number;
  baselineDebt2056: number;
  debtReduction2056: number; // baselineDebt2056 - debt2056 (positive = debt reduced)
  primaryDeficit2056: number;
  netInterest2056: number;
  unifiedDeficit2056: number;
  oasiDepletionYear: number;
  hiDepletionYear: number;
  priorityScores: Record<PriorityId, number>;
  overallPriorityFulfillment: number; // 0 to 100%
  fiscalSustainabilityGrade: 'A+' | 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'D' | 'F';
  intergenerationalFairnessScore: number; // 0 to 100
  aiReadinessScore: number; // 0 to 100

  // Real-time 2026 transmission summary
  transmission2026: FiscalTransmissionChannels;
  activeIndicators2026: RealTime2026Indicators;
}
