import { GoverningPriority } from '../types/fiscal';

export const GOVERNING_PRIORITIES: GoverningPriority[] = [
  {
    id: 'tech_ai_frontier',
    title: 'Technological Frontier & AI Innovation',
    shortTagline: 'Ignite TFP growth through computing infrastructure, energy grid, and AI research',
    description: 'Prioritize frontier technological leadership. Modern macro models show long-run living standards and debt sustainability depend primarily on Total Factor Productivity (TFP) growth. Avoid punitive capital and compute taxes that stifle AI scaling.',
    economicPhilosophy: 'Endogenous Growth Theory (Romer / Aghion-Howitt). High tech investment generates positive knowledge spillovers that permanently lift the production possibilities frontier and expand the tax base (g).',
    targetCriteria: {
      minAIInvestment: 0.3,
      maxTaxBurdenGDP: 20.5,
    },
    preferredCategory: 'ai_automation_economy',
  },
  {
    id: 'intergen_safety_net',
    title: 'Intergenerational Equity & Social Safety Net',
    shortTagline: 'Shield vulnerable seniors and children; avert the 2032 OASI and 2033 Medicare cliffs',
    description: 'Preserve Social Security and Medicare solvency without shifting severe poverty burdens onto low-income seniors or underfunding education and child welfare. Protect the social contract across demographic transitions.',
    economicPhilosophy: 'Overlapping Generations (OLG) Models (Diamond / Samuelson). In the presence of incomplete insurance markets and aging demographics, social insurance prevents elderly impoverishment and ensures intergenerational risk-sharing.',
    targetCriteria: {
      preserveTrustFunds: true,
      protectLowIncomeBenefits: true,
    },
    preferredCategory: 'demographics_entitlements',
  },
  {
    id: 'fiscal_prudence',
    title: 'Fiscal Prudence & Debt Stabilization',
    shortTagline: 'Bend the Debt-to-GDP ratio below 95% to prevent crowding out and debt spirals',
    description: 'Steer the federal debt path toward long-term stabilization. With public debt passing 101% of GDP in 2026 and net interest topping $1 trillion, compounding interest burdens (r × B) squeeze out productive investment and risk fiscal crises.',
    economicPhilosophy: 'Domar Debt Sustainability & Neoclassical Crowding-Out. High sovereign debt absorbs private domestic savings, reduces physical capital accumulation, raises sovereign risk premiums, and risks explosive snowball trajectories when r > g.',
    targetCriteria: {
      maxDebt2056: 95.0,
    },
    preferredCategory: 'revenues_tcja',
  },
  {
    id: 'supply_side_growth',
    title: 'Supply-Side Growth & Capital Formation',
    shortTagline: 'Preserve competitive tax rates, encourage private capital investment, and limit government size',
    description: 'Maintain low marginal corporate and individual tax rates enacted under TCJA and OBBBA to maximize private sector investment, labor force participation, and entrepreneurial risk-taking. Avoid distortionary capital taxation.',
    economicPhilosophy: 'Supply-Side Economics & Ramsey Optimal Capital Taxation (Judd / Chamley). Capital taxes create compounding intertemporal distortions on investment; broad tax bases with low marginal rates minimize deadweight loss.',
    targetCriteria: {
      maxTaxBurdenGDP: 18.5,
    },
    preferredCategory: 'revenues_tcja',
  },
  {
    id: 'worker_transition',
    title: 'Worker Protection & Automation Transition',
    shortTagline: 'Equip workers for AI disruption, protect labor income share, and fund human capital',
    description: 'Ensure the benefits of automation and cognitive AI are widely shared. As generative AI and robotics displace routine cognitive and physical tasks, provide wage insurance, universal reskilling vouchers, and strong safety net bridges.',
    economicPhilosophy: 'Task-Based Models of Automation (Acemoglu & Restrepo). When automation displaces labor tasks faster than new complex tasks are created, labor share of income (wL/Y) falls, requiring institutional and fiscal mechanisms to protect living wages.',
    targetCriteria: {
      minWorkerReskilling: 0.2,
      protectLowIncomeBenefits: true,
    },
    preferredCategory: 'ai_automation_economy',
  },
  {
    id: 'strategic_clean_resilience',
    title: 'Strategic Resilience & Energy Grid',
    shortTagline: 'Build next-gen clean nuclear grid power for data centers and maintain national defense',
    description: 'Upgrade high-voltage electrical grid infrastructure and nuclear power to meet the gigawatt power demands of AI clusters and electrification, while maintaining sovereign defense deterrence in an unstable geopolitical world.',
    economicPhilosophy: 'Public Goods & Strategic Capital Infrastructure. Energy transmission and national defense are non-excludable public goods with massive network externalities that private markets cannot coordinate alone.',
    targetCriteria: {
      maxDebt2056: 120.0,
    },
    preferredCategory: 'defense_infrastructure',
  },
];
