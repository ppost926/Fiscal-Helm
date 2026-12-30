import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { PolicyOption, YearProjection } from '../types/fiscal';
import { Compass, Sparkles } from 'lucide-react';

interface InflectionPoint {
  year: number;
  label: string;
  category: 'policy' | 'demographic' | 'solvency' | 'horizon';
  description: string;
  contributingPolicies: string[];
  macroMechanic: string;
  isTriggered: boolean;
  calloutTitle: string;
  calloutSubtext: string;
  calloutTone: 'positive' | 'warning' | 'neutral' | 'tech';
}

interface D3TrajectoryChartProps {
  projections: YearProjection[];
  baseline2056: number;
  active2056: number;
  enactedPolicyIds: string[];
  catalog: PolicyOption[];
  oasiDepletionYear: number;
  hiDepletionYear: number;
}

type ChartMetric = 'debt' | 'primary' | 'interest' | 'budget';
type CalloutDisplayMode = 'auto' | 'all' | 'off';

export const D3TrajectoryChart: React.FC<D3TrajectoryChartProps> = ({
  projections,
  baseline2056,
  active2056,
  enactedPolicyIds,
  catalog,
  oasiDepletionYear,
  hiDepletionYear,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [metric, setMetric] = useState<ChartMetric>('debt');
  const [calloutMode, setCalloutMode] = useState<CalloutDisplayMode>('auto');
  const [selectedInflectionYear, setSelectedInflectionYear] = useState<number | null>(null);
  const [hoveredData, setHoveredData] = useState<YearProjection | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(800);

  const enactedPolicies = useMemo(
    () => catalog.filter((p) => enactedPolicyIds.includes(p.id)),
    [catalog, enactedPolicyIds]
  );

  // Identify Key Policy & Structural Inflection Points (2026–2056)
  const inflectionPoints: InflectionPoint[] = useMemo(() => {
    const points: InflectionPoint[] = [];

    // 1. 2026: Post-OBBBA Tax & Revenue Crossroads
    const hasObbbaRepeal = enactedPolicyIds.includes('tcja_expire_scheduled');
    const hasObbbaExpand = enactedPolicyIds.includes('tcja_make_permanent');

    const taxPolicies = enactedPolicies
      .filter((p) =>
        [
          'tcja_expire_scheduled',
          'tcja_make_permanent',
          'tax_raise_corporate_rate_28',
          'tax_broad_based_vat',
          'tax_carbon_fee_border_adjust',
          'tax_billionaire_minimum_wealth',
        ].includes(p.id)
      )
      .map((p) => p.title);

    let taxDesc =
      'Post-OBBBA baseline: Public debt crosses 101% of GDP ($32.1T) following permanent 2025 H.R. 1 tax extensions.';
    let taxTitle = '2026: Post-OBBBA Baseline';
    let taxSubtext = '101% Debt/GDP · 5.8% Deficit';
    let taxTone: 'positive' | 'warning' | 'neutral' | 'tech' = 'neutral';

    if (hasObbbaRepeal) {
      taxDesc =
        'OBBBA tax extensions repealed: +1.15% to +1.38% GDP revenue recovery bends 10-year deficits down by $4.5T.';
      taxTitle = '2026: OBBBA Repeal (+$4.5T)';
      taxSubtext = 'Bends primary deficit down';
      taxTone = 'positive';
    } else if (hasObbbaExpand) {
      taxDesc =
        'OBBBA overtime/tips/senior cuts made permanent + 15% mfg rate: -$2.45T revenue loss widens primary deficits.';
      taxTitle = '2026: OBBBA Expanded (-$2.45T)';
      taxSubtext = 'Widens deficit (+0.85% GDP)';
      taxTone = 'warning';
    } else if (taxPolicies.length > 0) {
      taxDesc = `Structural tax reforms enacted (${taxPolicies.join(', ')}).`;
      taxTitle = '2026: Revenue Consolidation';
      taxSubtext = 'Broadens federal tax base';
      taxTone = 'positive';
    }

    points.push({
      year: 2026,
      label: '2026 Post-OBBBA Fiscal Crossroads',
      category: 'policy',
      description: taxDesc,
      contributingPolicies: taxPolicies,
      macroMechanic: 'Fiscal Consolidation / Revenue Elasticity: Sets initial primary deficit trajectory (d).',
      isTriggered: taxPolicies.length > 0,
      calloutTitle: taxTitle,
      calloutSubtext: taxSubtext,
      calloutTone: taxTone,
    });

    // 2. 2028: Entitlement & OBBBA Temporary Sunset Window
    const entitlementPolicies = enactedPolicies
      .filter((p) =>
        [
          'ss_raise_retirement_age',
          'medicare_raise_eligibility_age',
          'ss_chained_cpi',
          'immigration_high_skill_care',
        ].includes(p.id)
      )
      .map((p) => p.title);

    if (entitlementPolicies.length > 0) {
      points.push({
        year: 2028,
        label: '2028 Entitlement Phase-In',
        category: 'policy',
        description: `Statutory retirement age phase-ins, workforce immigration, and Chained CPI-U indexing commence (${entitlementPolicies.join(', ')}).`,
        contributingPolicies: entitlementPolicies,
        macroMechanic: 'Labor supply expansion (L) and moderation of compounding mandatory COLA growth.',
        isTriggered: true,
        calloutTitle: '2028: Entitlement Phase-In',
        calloutSubtext: 'Retirement & indexing start',
        calloutTone: 'positive',
      });
    }

    // 3. 2030: AI Frontier Scaling & SMR Nuclear Grid Inflection
    const techPolicies = enactedPolicies
      .filter((p) =>
        [
          'infra_nuclear_ai_grid_fasttrack',
          'ai_federal_frontier_rd',
          'medicare_ai_clinical_automation',
          'ai_data_center_compute_tax',
        ].includes(p.id)
      )
      .map((p) => p.title);

    points.push({
      year: 2030,
      label: techPolicies.length > 0 ? '2030 SMR Nuclear & AI Grid Takeoff' : '2030 Tech & Capital Inflection',
      category: 'policy',
      description:
        techPolicies.length > 0
          ? 'SMR nuclear baseload, HVDC transmission, and clinical AI automation begin generating compounding TFP gains.'
          : 'Baseline assumes CBO standard +0.6%/yr TFP contribution from digital capital deepening.',
      contributingPolicies: techPolicies,
      macroMechanic: 'Endogenous Growth & Network Infrastructure: Lifts potential real GDP growth (g).',
      isTriggered: techPolicies.length > 0,
      calloutTitle: techPolicies.length > 0 ? '2030: SMR Grid & AI Takeoff' : '2030: Tech Baseline',
      calloutSubtext: techPolicies.length > 0 ? 'TFP acceleration lifts g' : 'Trend digital TFP (+0.6%/yr)',
      calloutTone: techPolicies.length > 0 ? 'tech' : 'neutral',
    });

    // 4. 2032: Social Security (OASI) Solvency Cliff (June 2026 Trustees Report: Q4 2032)
    const isOasiAverted = oasiDepletionYear > 2034;
    points.push({
      year: 2032,
      label: isOasiAverted ? '2032 OASI Cliff Averted' : '2032 OASI Depletion Cliff (Q4)',
      category: 'solvency',
      description: isOasiAverted
        ? `Enacted reforms extended Social Security OASI solvency to ${
            oasiDepletionYear >= 2075 ? '2075+' : oasiDepletionYear
          }, averting the Q4 2032 cliff.`
        : 'June 2026 Trustees Report baseline: OASI reserves exhaust in Q4 2032, triggering an automatic 22% across-the-board benefit cut (78% payable).',
      contributingPolicies: enactedPolicies
        .filter((p) => p.oasiTrustFundYearsChange !== 0)
        .map((p) => p.title),
      macroMechanic: 'Pay-As-You-Go (PAYGO) reserve exhaustion under baby boomer retirement peak.',
      isTriggered: isOasiAverted,
      calloutTitle: isOasiAverted ? '2032: OASI Cliff Averted' : '2032: OASI Cliff (Q4)',
      calloutSubtext: isOasiAverted
        ? `Extended to ${oasiDepletionYear >= 2075 ? '2075+' : oasiDepletionYear}`
        : 'Triggers 22% benefit cut',
      calloutTone: isOasiAverted ? 'positive' : 'warning',
    });

    // 5. 2033: Medicare Part A (HI) Solvency Cliff (June 2026 Trustees Report: Q2 2033)
    const isHiAverted = hiDepletionYear > 2035;
    points.push({
      year: 2033,
      label: isHiAverted ? '2033 Medicare HI Cliff Averted' : '2033 Medicare HI Cliff (Q2)',
      category: 'solvency',
      description: isHiAverted
        ? `Enacted healthcare/revenue reforms extended Medicare Part A solvency to ${
            hiDepletionYear >= 2075 ? '2075+' : hiDepletionYear
          }.`
        : 'June 2026 Medicare Trustees Report: Hospital Insurance (Part A) reserves exhaust in Q2 2033, leaving an immediate 11% hospital reimbursement shortfall.',
      contributingPolicies: enactedPolicies
        .filter((p) => p.hiTrustFundYearsChange !== 0)
        .map((p) => p.title),
      macroMechanic: 'Healthcare cost growth + aging demographics outpace 2.9% HI payroll tax receipts.',
      isTriggered: isHiAverted,
      calloutTitle: isHiAverted ? '2033: Medicare HI Extended' : '2033: Medicare HI Cliff',
      calloutSubtext: isHiAverted
        ? `Extended to ${hiDepletionYear >= 2075 ? '2075+' : hiDepletionYear}`
        : 'Q2 2033 (11% shortfall)',
      calloutTone: isHiAverted ? 'positive' : 'warning',
    });

    // 6. 2036: 10-Year Budget Window & Domar Snowball Divergence
    const isDiverging = Math.abs(baseline2056 - active2056) > 10;
    points.push({
      year: 2036,
      label: '2036 10-Yr Window & Domar Divergence',
      category: 'horizon',
      description:
        'End of the 10-year CBO scoring window (2026–2036), where primary balance shifts determine whether (r − g) compounds upward toward 175% of GDP.',
      contributingPolicies: enactedPolicies.map((p) => p.title),
      macroMechanic: 'Domar Debt Dynamics: Tests whether primary balances offset the (r − g) snowball.',
      isTriggered: isDiverging,
      calloutTitle: isDiverging ? '2036: Snowball Contained' : '2036: 10-Yr CBO Horizon',
      calloutSubtext: isDiverging ? 'Trajectory bends from CBO' : '(r − g) compounding path',
      calloutTone: isDiverging ? 'positive' : 'neutral',
    });

    // 7. 2045: Demographic Dependency Nadir (2.1 Workers per Retiree)
    const hasImmigration = enactedPolicyIds.includes('immigration_high_skill_care');
    points.push({
      year: 2045,
      label: '2045 Demographic Dependency Nadir',
      category: 'demographic',
      description:
        'US old-age dependency ratio reaches 2.1 active workers per Social Security beneficiary as late boomers and Gen-X cohorts retire.',
      contributingPolicies: enactedPolicies
        .filter((p) => ['immigration_high_skill_care', 'social_expand_child_tax_credit'].includes(p.id))
        .map((p) => p.title),
      macroMechanic: 'Overlapping Generations (OLG) demographic transition peak.',
      isTriggered: hasImmigration,
      calloutTitle: hasImmigration ? '2045: Workforce Rejuvenated' : '2045: Demographic Nadir',
      calloutSubtext: hasImmigration ? 'STEM/care visas lift ratio' : '2.1 workers per retiree',
      calloutTone: hasImmigration ? 'positive' : 'neutral',
    });

    return points;
  }, [enactedPolicyIds, enactedPolicies, baseline2056, active2056, oasiDepletionYear, hiDepletionYear]);

  // Responsive resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Main D3 Rendering Effect
  useEffect(() => {
    if (!svgRef.current || !projections || projections.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = containerWidth;
    const height = 450;
    const margin = { top: 85, right: 64, bottom: 45, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    let yMin = 0;
    let yMax = 190;
    let targetRefLine: number | null = null;
    let targetRefLabel = '';

    if (metric === 'debt') {
      yMin = 30;
      yMax = Math.max(
        190,
        Math.ceil(baseline2056 / 10) * 10 + 10,
        Math.ceil(active2056 / 10) * 10 + 10
      );
      targetRefLine = 75;
      targetRefLabel = '75% Historical Safe Anchor';
    } else if (metric === 'primary') {
      yMin = -4;
      yMax = 6;
      targetRefLine = 0;
      targetRefLabel = 'Balanced Primary Budget (0.0%)';
    } else if (metric === 'interest') {
      yMin = 0;
      yMax = 9;
      targetRefLine = 2.0;
      targetRefLabel = 'Historical Avg (2.0% GDP)';
    } else if (metric === 'budget') {
      yMin = 14;
      yMax = 30;
    }

    const xScale = d3
      .scaleLinear()
      .domain([2026, 2056])
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleLinear()
      .domain([yMin, yMax])
      .range([height - margin.bottom, margin.top]);

    const defs = svg.append('defs');

    const activeGradient = defs
      .append('linearGradient')
      .attr('id', 'active-debt-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    activeGradient.append('stop').attr('offset', '0%').attr('stop-color', '#38bdf8').attr('stop-opacity', 0.25);
    activeGradient.append('stop').attr('offset', '100%').attr('stop-color', '#38bdf8').attr('stop-opacity', 0.0);

    const safeGradient = defs
      .append('linearGradient')
      .attr('id', 'safe-zone-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    safeGradient.append('stop').attr('offset', '0%').attr('stop-color', '#10b981').attr('stop-opacity', 0.12);
    safeGradient.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 0.02);

    if (metric === 'debt' && targetRefLine !== null) {
      svg
        .append('rect')
        .attr('x', margin.left)
        .attr('y', yScale(targetRefLine))
        .attr('width', innerWidth)
        .attr('height', yScale(yMin) - yScale(targetRefLine))
        .attr('fill', 'url(#safe-zone-gradient)')
        .attr('pointer-events', 'none');
    }

    const yTicks = yScale.ticks(6);
    svg
      .append('g')
      .attr('class', 'grid-lines')
      .selectAll('line')
      .data(yTicks)
      .enter()
      .append('line')
      .attr('x1', margin.left)
      .attr('y1', (d) => yScale(d))
      .attr('x2', width - margin.right)
      .attr('y2', (d) => yScale(d))
      .attr('stroke', '#1e293b')
      .attr('stroke-dasharray', '3 3')
      .attr('stroke-width', 1);

    const xAxis = d3
      .axisBottom(xScale)
      .tickValues([2026, 2031, 2036, 2041, 2046, 2051, 2056])
      .tickFormat((d) => `${d}`);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickFormat((d) => `${d}%`);

    svg
      .append('g')
      .attr('transform', `translate(0, ${height - margin.bottom})`)
      .call(xAxis)
      .attr('color', '#64748b')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .select('.domain')
      .attr('stroke', '#334155');

    svg
      .append('g')
      .attr('transform', `translate(${margin.left}, 0)`)
      .call(yAxis)
      .attr('color', '#64748b')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace')
      .select('.domain')
      .attr('stroke', '#334155');

    if (targetRefLine !== null) {
      svg
        .append('line')
        .attr('x1', margin.left)
        .attr('y1', yScale(targetRefLine))
        .attr('x2', width - margin.right)
        .attr('y2', yScale(targetRefLine))
        .attr('stroke', '#10b981')
        .attr('stroke-dasharray', '4 4')
        .attr('stroke-width', 1.5)
        .attr('opacity', 0.8);

      svg
        .append('text')
        .attr('x', width - margin.right)
        .attr('y', yScale(targetRefLine) - 6)
        .attr('text-anchor', 'end')
        .attr('fill', '#34d399')
        .attr('font-size', '10px')
        .attr('font-family', 'sans-serif')
        .attr('font-weight', '500')
        .text(targetRefLabel);
    }

    const createLine = (accessor: (p: YearProjection) => number) =>
      d3
        .line<YearProjection>()
        .x((d) => xScale(d.year))
        .y((d) => yScale(accessor(d)))
        .curve(d3.curveMonotoneX);

    if (metric === 'debt') {
      const activeArea = d3
        .area<YearProjection>()
        .x((d) => xScale(d.year))
        .y0(yScale(yMin))
        .y1((d) => yScale(d.debtToGdp))
        .curve(d3.curveMonotoneX);

      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'url(#active-debt-gradient)')
        .attr('d', activeArea);

      // 1. Baseline CBO 2026 Trajectory (Dashed Rose)
      const baselineLine = createLine((p) => p.baselineDebtToGdp);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#f43f5e')
        .attr('stroke-width', 2.5)
        .attr('stroke-dasharray', '6 5')
        .attr('opacity', 0.9)
        .attr('d', baselineLine);

      // 2. Active Enacted Trajectory (Solid Cyan)
      const activeLine = createLine((p) => p.debtToGdp);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 3.5)
        .attr('d', activeLine);

      // End-point labels (prevent collision when active2056 is close or identical to baseline2056)
      const yBaseEnd = yScale(baseline2056);
      const yActEnd = yScale(active2056);
      const isTooClose = Math.abs(yBaseEnd - yActEnd) < 14;

      if (Math.abs(baseline2056 - active2056) < 0.1) {
        svg
          .append('text')
          .attr('x', xScale(2056) + 6)
          .attr('y', yActEnd + 4)
          .attr('fill', '#38bdf8')
          .attr('font-size', '11px')
          .attr('font-family', 'monospace')
          .attr('font-weight', 'bold')
          .text(`${active2056}%`);
      } else {
        const baseYOffset = isTooClose ? (yBaseEnd <= yActEnd ? -6 : 12) : 4;
        const actYOffset = isTooClose ? (yActEnd < yBaseEnd ? -6 : 12) : 4;

        svg
          .append('text')
          .attr('x', xScale(2056) + 6)
          .attr('y', yBaseEnd + baseYOffset)
          .attr('fill', '#fb7185')
          .attr('font-size', '11px')
          .attr('font-family', 'monospace')
          .attr('font-weight', 'bold')
          .text(`${baseline2056}%`);

        svg
          .append('text')
          .attr('x', xScale(2056) + 6)
          .attr('y', yActEnd + actYOffset)
          .attr('fill', '#38bdf8')
          .attr('font-size', '11px')
          .attr('font-family', 'monospace')
          .attr('font-weight', 'bold')
          .text(`${active2056}%`);
      }

      // 3. Render Inflection Point Nodes & Callout Badges
      inflectionPoints.forEach((inflection) => {
        const pointData = projections.find((p) => p.year === inflection.year);
        if (!pointData) return;

        const cx = xScale(inflection.year);
        const cy = yScale(pointData.debtToGdp);
        const isSelected = selectedInflectionYear === inflection.year;

        const nodeGroup = svg
          .append('g')
          .attr('class', 'inflection-node cursor-pointer')
          .attr('transform', `translate(${cx}, ${cy})`)
          .on('click', () => {
            setSelectedInflectionYear((prev) => (prev === inflection.year ? null : inflection.year));
          });

        svg
          .append('line')
          .attr('x1', cx)
          .attr('y1', cy + 10)
          .attr('x2', cx)
          .attr('y2', height - margin.bottom)
          .attr('stroke', isSelected ? '#f59e0b' : inflection.isTriggered ? '#38bdf8' : '#64748b')
          .attr('stroke-width', isSelected ? 1.5 : 1)
          .attr('stroke-dasharray', '2 3')
          .attr('opacity', isSelected ? 0.9 : 0.45);

        nodeGroup
          .append('circle')
          .attr('r', 16)
          .attr('fill', 'transparent')
          .attr('cursor', 'pointer');

        if (inflection.isTriggered || isSelected) {
          nodeGroup
            .append('circle')
            .attr('r', isSelected ? 12 : 9)
            .attr('fill', isSelected ? '#f59e0b' : '#38bdf8')
            .attr('opacity', 0.25);
        }

        nodeGroup
          .append('circle')
          .attr('r', isSelected ? 6.5 : 4.5)
          .attr('fill', isSelected ? '#f59e0b' : inflection.isTriggered ? '#38bdf8' : '#94a3b8')
          .attr('stroke', '#020617')
          .attr('stroke-width', 2);

        nodeGroup
          .append('text')
          .attr('y', -10)
          .attr('text-anchor', 'middle')
          .attr('fill', isSelected ? '#fbbf24' : inflection.isTriggered ? '#7dd3fc' : '#94a3b8')
          .attr('font-size', '9.5px')
          .attr('font-family', 'monospace')
          .attr('font-weight', isSelected ? 'bold' : 'normal')
          .text(`${inflection.year}`);
      });

      // Collect visible callout boxes first and stagger overlapping boxes vertically
        const visibleInflections = inflectionPoints
          .map((inflection) => {
            const pointData = projections.find((p) => p.year === inflection.year);
            if (!pointData) return null;
            const cx = xScale(inflection.year);
            const cy = yScale(pointData.debtToGdp);
            const isSelected = selectedInflectionYear === inflection.year;
            const shouldShowCallout =
              calloutMode === 'all' ||
              isSelected ||
              (calloutMode === 'auto' &&
                (inflection.isTriggered ||
                  isSelected ||
                  inflection.year === 2026 ||
                  inflection.year === 2032));
            if (!shouldShowCallout) return null;

            let xOffset = 0;
            let yOffset = -56;
            if (inflection.year === 2026) {
              xOffset = 20;
              yOffset = -55;
            } else if (inflection.year === 2028) {
              xOffset = 20;
              yOffset = 38;
            } else if (inflection.year === 2030) {
              xOffset = -10;
              yOffset = -58;
            } else if (inflection.year === 2032) {
              xOffset = -20;
              yOffset = 36;
            } else if (inflection.year === 2033) {
              xOffset = 25;
              yOffset = 78;
            } else if (inflection.year === 2036) {
              xOffset = 15;
              yOffset = -60;
            } else if (inflection.year === 2045) {
              xOffset = -20;
              yOffset = -55;
            }

            const badgeWidth = 182;
            const badgeHeight = 34;
            const bx = Math.max(
              margin.left + 4,
              Math.min(width - margin.right - badgeWidth - 4, cx + xOffset - badgeWidth / 2)
            );
            const by = Math.max(6, Math.min(height - margin.bottom - badgeHeight - 4, cy + yOffset));
            return { inflection, cx, cy, isSelected, yOffset, bx, by, badgeWidth, badgeHeight };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null);

        // Resolve bounding-box overlaps cleanly
        const placedBoxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
        visibleInflections.forEach((box) => {
          let resolvedY = box.by;
          for (let attempt = 0; attempt < 6; attempt++) {
            const overlaps = placedBoxes.some(
              (p) =>
                box.bx < p.x2 + 6 &&
                box.bx + box.badgeWidth + 6 > p.x1 &&
                resolvedY < p.y2 + 6 &&
                resolvedY + box.badgeHeight + 6 > p.y1
            );
            if (!overlaps) break;
            const stepUp = resolvedY - (box.badgeHeight + 8);
            const stepDown = resolvedY + (box.badgeHeight + 8);
            if (box.yOffset < 0 && stepUp >= 6) {
              resolvedY = stepUp;
            } else if (stepDown <= height - margin.bottom - box.badgeHeight - 4) {
              resolvedY = stepDown;
            } else if (stepUp >= 6) {
              resolvedY = stepUp;
            }
          }
          box.by = resolvedY;
          placedBoxes.push({
            x1: box.bx,
            y1: box.by,
            x2: box.bx + box.badgeWidth,
            y2: box.by + box.badgeHeight,
          });
        });

        visibleInflections.forEach(({ inflection, cx, cy, isSelected, bx, by, badgeWidth, badgeHeight }) => {
          const toneColor = isSelected
            ? '#f59e0b'
            : inflection.calloutTone === 'positive'
            ? '#10b981'
            : inflection.calloutTone === 'warning'
            ? '#f43f5e'
            : inflection.calloutTone === 'tech'
            ? '#06b6d4'
            : '#64748b';

          const stemY = by + badgeHeight < cy ? by + badgeHeight : by;
          svg
            .append('line')
            .attr('x1', cx)
            .attr('y1', by + badgeHeight < cy ? cy - 7 : cy + 7)
            .attr('x2', bx + badgeWidth / 2)
            .attr('y2', stemY)
            .attr('stroke', toneColor)
            .attr('stroke-width', isSelected ? 1.5 : 1)
            .attr('stroke-dasharray', '2 2')
            .attr('opacity', isSelected ? 0.95 : 0.65);

          const badgeGroup = svg
            .append('g')
            .attr('class', 'callout-badge-card cursor-pointer')
            .attr('transform', `translate(${bx}, ${by})`)
            .on('click', () => {
              setSelectedInflectionYear((prev) => (prev === inflection.year ? null : inflection.year));
            });

          badgeGroup
            .append('rect')
            .attr('width', badgeWidth)
            .attr('height', badgeHeight)
            .attr('rx', 6)
            .attr('fill', '#020617')
            .attr('fill-opacity', 0.94)
            .attr('stroke', toneColor)
            .attr('stroke-width', isSelected ? 2 : 1.2);

          badgeGroup
            .append('circle')
            .attr('cx', 10)
            .attr('cy', 17)
            .attr('r', 3.5)
            .attr('fill', toneColor);

          badgeGroup
            .append('text')
            .attr('x', 20)
            .attr('y', 14)
            .attr('fill', '#ffffff')
            .attr('font-size', '9.5px')
            .attr('font-weight', 'bold')
            .attr('font-family', 'sans-serif')
            .text(inflection.calloutTitle);

          badgeGroup
            .append('text')
            .attr('x', 20)
            .attr('y', 26)
            .attr('fill', isSelected ? '#fde68a' : '#94a3b8')
            .attr('font-size', '8.5px')
            .attr('font-family', 'monospace')
            .text(inflection.calloutSubtext);
        });
    } else if (metric === 'primary') {
      const primaryLine = createLine((p) => p.primaryDeficitPctGDP);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#fbbf24')
        .attr('stroke-width', 3)
        .attr('d', primaryLine);
    } else if (metric === 'interest') {
      const interestLine = createLine((p) => p.netInterestPctGDP);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#ec4899')
        .attr('stroke-width', 3)
        .attr('d', interestLine);
    } else if (metric === 'budget') {
      const outlaysLine = createLine((p) => p.outlaysPctGDP);
      const revenuesLine = createLine((p) => p.revenuesPctGDP);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#ef4444')
        .attr('stroke-width', 2.5)
        .attr('d', outlaysLine);
      svg
        .append('path')
        .datum(projections)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 2.5)
        .attr('d', revenuesLine);
    }

    // Hover Scrubber
    const hoverGroup = svg.append('g').attr('class', 'hover-indicator').style('display', 'none');
    const hoverLine = hoverGroup
      .append('line')
      .attr('y1', margin.top)
      .attr('y2', height - margin.bottom)
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '3 3');

    const hoverActiveDot = hoverGroup
      .append('circle')
      .attr('r', 5)
      .attr('fill', metric === 'budget' ? '#ef4444' : '#38bdf8')
      .attr('stroke', '#020617')
      .attr('stroke-width', 2);

    const hoverSecondaryDot = hoverGroup
      .append('circle')
      .attr('r', 4.5)
      .attr('fill', metric === 'budget' ? '#10b981' : '#f43f5e')
      .attr('stroke', '#020617')
      .attr('stroke-width', 1.5);

    const bisectYear = d3.bisector<YearProjection, number>((d) => d.year).center;

    svg
      .append('rect')
      .attr('x', margin.left)
      .attr('y', margin.top)
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .attr('cursor', 'crosshair')
      .on('mousemove', function (event) {
        const [mx] = d3.pointer(event);
        const yearVal = Math.round(xScale.invert(mx));
        const index = Math.max(0, Math.min(projections.length - 1, bisectYear(projections, yearVal)));
        const datum = projections[index] || projections[0];

        let targetYVal = datum.debtToGdp;
        if (metric === 'primary') targetYVal = datum.primaryDeficitPctGDP;
        else if (metric === 'interest') targetYVal = datum.netInterestPctGDP;
        else if (metric === 'budget') targetYVal = datum.outlaysPctGDP;

        const xPos = xScale(datum.year);
        const yPos = yScale(targetYVal);

        hoverGroup.style('display', null);
        hoverLine.attr('x1', xPos).attr('x2', xPos);
        hoverActiveDot.attr('cx', xPos).attr('cy', yPos);

        if (metric === 'debt') {
          hoverSecondaryDot.style('display', null);
          hoverSecondaryDot.attr('cx', xPos).attr('cy', yScale(datum.baselineDebtToGdp));
        } else if (metric === 'budget') {
          hoverSecondaryDot.style('display', null);
          hoverSecondaryDot.attr('cx', xPos).attr('cy', yScale(datum.revenuesPctGDP));
        } else {
          hoverSecondaryDot.style('display', 'none');
        }

        setHoveredData(datum);
        setHoverPos({ x: xPos, y: yPos });
      })
      .on('mouseleave', function () {
        hoverGroup.style('display', 'none');
        setHoveredData(null);
        setHoverPos(null);
      });
  }, [
    projections,
    containerWidth,
    metric,
    baseline2056,
    active2056,
    inflectionPoints,
    selectedInflectionYear,
    calloutMode,
  ]);

  const activeInflection = inflectionPoints.find((ip) => ip.year === selectedInflectionYear);

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
      {/* Top Header & Metric Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Compass className="w-4 h-4" />
            <span>D3.JS INTERACTIVE TRAJECTORY &amp; POLICY INFLECTION MILESTONES</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {metric === 'debt' && 'Projected Debt-to-GDP Trajectory (2026–2056) vs CBO Extended Baseline'}
            {metric === 'primary' && 'Primary Deficit Trajectory (Non-Interest Outlays Minus Revenues)'}
            {metric === 'interest' && 'Nominal Net Interest Outlays (% of GDP)'}
            {metric === 'budget' && 'Federal Outlays vs Revenues (% of GDP)'}
          </h3>
        </div>

        {/* Metric & Callout Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {metric === 'debt' && (
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-[11px]">
              <span className="text-slate-500 font-mono px-1">Callouts:</span>
              <button
                onClick={() => setCalloutMode('auto')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  calloutMode === 'auto'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Auto
              </button>
              <button
                onClick={() => setCalloutMode('all')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  calloutMode === 'all'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setCalloutMode('off')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  calloutMode === 'off'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Off
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setMetric('debt')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'debt'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Debt/GDP
            </button>
            <button
              onClick={() => setMetric('primary')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'primary'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Primary Deficit
            </button>
            <button
              onClick={() => setMetric('interest')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'interest'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Net Interest
            </button>
            <button
              onClick={() => setMetric('budget')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'budget'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Outlays &amp; Revenues
            </button>
          </div>
        </div>
      </div>

      {/* D3 Chart Canvas Container */}
      <div ref={containerRef} className="relative w-full">
        <svg
          ref={svgRef}
          width="100%"
          height="450"
          className="overflow-visible select-none"
        />

        {/* Floating D3 Hover Scrubber Tooltip */}
        {hoveredData && hoverPos && (
          <div
            className="absolute pointer-events-none z-20 bg-slate-950/95 border border-slate-700/80 rounded-lg p-3 text-xs shadow-xl backdrop-blur-md font-mono tabular-nums w-[220px]"
            style={{
              left: Math.max(
                8,
                hoverPos.x > containerWidth * 0.65
                  ? hoverPos.x - 232
                  : Math.min(hoverPos.x + 12, containerWidth - 228)
              ),
              top: Math.max(10, hoverPos.y - 95),
            }}
          >
            <div className="text-amber-400 font-bold border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between gap-4">
              <span>Year {hoveredData.year}</span>
              <span className="text-[10px] text-slate-400 font-normal">
                r−g: {hoveredData.rMinusGSpread > 0 ? `+${hoveredData.rMinusGSpread}%` : `${hoveredData.rMinusGSpread}%`}
              </span>
            </div>
            <div className="space-y-0.5 text-slate-300">
              <div className="flex justify-between gap-3">
                <span className="text-sky-400">Your Debt Path:</span>
                <strong className="text-white">{hoveredData.debtToGdp}% (${hoveredData.debtTrillions}T)</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-rose-400">CBO Baseline:</span>
                <strong className="text-slate-300">{hoveredData.baselineDebtToGdp}%</strong>
              </div>
              {metric === 'budget' ? (
                <>
                  <div className="flex justify-between gap-3">
                    <span className="text-rose-400">Total Outlays:</span>
                    <strong className="text-slate-200">{hoveredData.outlaysPctGDP}%</strong>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-emerald-400">Total Revenues:</span>
                    <strong className="text-slate-200">{hoveredData.revenuesPctGDP}%</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between gap-3">
                    <span className="text-amber-300">Primary Deficit:</span>
                    <strong className="text-slate-200">{hoveredData.primaryDeficitPctGDP}%</strong>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-pink-400">Net Interest:</span>
                    <strong className="text-slate-200">{hoveredData.netInterestPctGDP}%</strong>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-3 pt-0.5 border-t border-slate-800/80">
                <span className="text-slate-400">Unified Deficit:</span>
                <strong className="text-white">{hoveredData.unifiedDeficitPctGDP}%</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Legend & Key Inflection Milestones Ribbon */}
      <div className="pt-2 border-t border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Key Policy &amp; Solvency Milestones (Click to Inspect):</span>
          </span>
          <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
            {metric === 'debt' && (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-sky-400 inline-block" />
                  <span className="text-slate-200">Your Enacted Course</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-rose-500 inline-block" />
                  <span>CBO 2026 Baseline (175%)</span>
                </span>
              </>
            )}
            <span>{enactedPolicies.length} Enacted</span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {inflectionPoints.map((inflection) => {
            const isSelected = selectedInflectionYear === inflection.year;
            return (
              <button
                key={inflection.year}
                onClick={() => {
                  if (metric !== 'debt') setMetric('debt');
                  setSelectedInflectionYear((prev) => (prev === inflection.year ? null : inflection.year));
                }}
                className={`px-3 py-1.5 rounded-lg border text-left shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200 shadow-sm ring-1 ring-amber-400/40'
                    : inflection.isTriggered
                    ? 'bg-slate-950 border-sky-500/50 text-slate-200 hover:border-sky-400'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5 font-mono whitespace-nowrap">
                  <span className="font-bold text-white">{inflection.year}:</span>
                  <span className="truncate max-w-[175px]">{inflection.label.replace(/^\d{4}\s/, '')}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed Inflection Callout Card when selected */}
      {activeInflection && (
        <div className="p-4 bg-slate-950 rounded-xl border border-amber-500/50 shadow-md space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-bold text-xs">
                {activeInflection.year}
              </span>
              <h4 className="text-sm font-bold text-white">
                {activeInflection.label}
              </h4>
            </div>
            <button
              onClick={() => setSelectedInflectionYear(null)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              &times; Close
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {activeInflection.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] border-t border-slate-800">
            <div>
              <span className="font-semibold text-slate-400 block mb-0.5">Contributing Enacted Policies:</span>
              {activeInflection.contributingPolicies.length > 0 ? (
                <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                  {activeInflection.contributingPolicies.map((pol, idx) => (
                    <li key={idx} className="truncate">{pol}</li>
                  ))}
                </ul>
              ) : (
                <span className="text-slate-500 italic">No specific policy enacted targeting this milestone yet.</span>
              )}
            </div>
            <div>
              <span className="font-semibold text-cyan-400 block mb-0.5">Macroeconomic Mechanism:</span>
              <span className="text-slate-300">{activeInflection.macroMechanic}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
