import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { PolicyOption, YearProjection, RealTime2026Indicators } from '../types/fiscal';
import { Cpu, MapPin, Layers } from 'lucide-react';

interface D3GdpHeatmapProps {
  projections: YearProjection[];
  enactedPolicyIds: string[];
  catalog: PolicyOption[];
  aiProductivityMultiplier: number;
  laborShareAdjustment: number;
  indicators: RealTime2026Indicators;
}

type HeatmapMode = 'sector' | 'regional';
type HeatmapMetric = 'gdp_growth' | 'ai_tfp' | 'labor_share';

interface HeatmapRow {
  id: string;
  name: string;
  subtext: string;
  aiExposure: 'Extreme' | 'High' | 'Moderate' | 'Low';
  baseGrowth: number;
  aiSensitivity: number;
  laborVulnerability: number;
  policyBoosts: Record<string, number>;
}

const SECTOR_DATA: HeatmapRow[] = [
  {
    id: 'info_tech',
    name: 'Information Tech & Cloud Compute',
    subtext: 'Hyperscalers, foundation models, semiconductor IP',
    aiExposure: 'Extreme',
    baseGrowth: 3.3,
    aiSensitivity: 1.4,
    laborVulnerability: 0.6,
    policyBoosts: {
      ai_federal_frontier_rd: 0.8,
      infra_nuclear_ai_grid_fasttrack: 0.6,
      ai_data_center_compute_tax: -0.3,
    },
  },
  {
    id: 'prof_services',
    name: 'Professional, Legal & Business Services',
    subtext: 'Legal research, accounting, software, marketing',
    aiExposure: 'High',
    baseGrowth: 2.1,
    aiSensitivity: 1.1,
    laborVulnerability: 0.85,
    policyBoosts: {
      ai_federal_frontier_rd: 0.4,
      ai_worker_reskilling_voucher: 0.3,
    },
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Clinical Diagnostics',
    subtext: 'Diagnostic imaging, ambient charting, drug discovery',
    aiExposure: 'High',
    baseGrowth: 1.9,
    aiSensitivity: 0.9,
    laborVulnerability: 0.4,
    policyBoosts: {
      medicare_ai_clinical_automation: 0.9,
      ai_federal_frontier_rd: 0.3,
      immigration_high_skill_care: 0.4,
    },
  },
  {
    id: 'finance',
    name: 'Financial Services & Insurance',
    subtext: 'Underwriting, automated compliance, algorithmic risk',
    aiExposure: 'High',
    baseGrowth: 2.0,
    aiSensitivity: 1.0,
    laborVulnerability: 0.7,
    policyBoosts: {
      ai_federal_frontier_rd: 0.3,
      tax_billionaire_minimum_wealth: -0.2,
    },
  },
  {
    id: 'manufacturing',
    name: 'Advanced Manufacturing & Power Grid',
    subtext: 'Industrial robotics, SMR nuclear power, fabs',
    aiExposure: 'Moderate',
    baseGrowth: 1.6,
    aiSensitivity: 0.7,
    laborVulnerability: 0.5,
    policyBoosts: {
      infra_nuclear_ai_grid_fasttrack: 0.9,
      ai_worker_reskilling_voucher: 0.4,
      tcja_make_permanent: 0.3,
    },
  },
  {
    id: 'public_sector',
    name: 'Public Sector & Tax Administration',
    subtext: 'Predictive IRS compliance, benefits adjudication',
    aiExposure: 'Moderate',
    baseGrowth: 0.9,
    aiSensitivity: 0.5,
    laborVulnerability: 0.3,
    policyBoosts: {
      ai_irs_tax_enforcement: 0.7,
      ai_federal_frontier_rd: 0.2,
    },
  },
  {
    id: 'services_trades',
    name: 'Manual Trades & In-Person Care',
    subtext: 'Construction, nursing, elder care, hospitality',
    aiExposure: 'Low',
    baseGrowth: 1.2,
    aiSensitivity: 0.2,
    laborVulnerability: 0.1,
    policyBoosts: {
      ai_worker_reskilling_voucher: 0.3,
      immigration_high_skill_care: 0.3,
    },
  },
];

const REGIONAL_DATA: HeatmapRow[] = [
  {
    id: 'pacific',
    name: 'Pacific / West Coast',
    subtext: 'CA, WA, OR — Frontier AI labs, cloud & venture capital',
    aiExposure: 'Extreme',
    baseGrowth: 2.6,
    aiSensitivity: 1.3,
    laborVulnerability: 0.7,
    policyBoosts: {
      ai_federal_frontier_rd: 0.7,
      infra_nuclear_ai_grid_fasttrack: 0.4,
      tax_billionaire_minimum_wealth: -0.2,
    },
  },
  {
    id: 'northeast',
    name: 'Northeast Corridor',
    subtext: 'NY, MA, DC, PA — Biotech, finance, legal & SMR restarts',
    aiExposure: 'High',
    baseGrowth: 1.9,
    aiSensitivity: 1.0,
    laborVulnerability: 0.65,
    policyBoosts: {
      ai_federal_frontier_rd: 0.5,
      medicare_ai_clinical_automation: 0.4,
    },
  },
  {
    id: 'sunbelt',
    name: 'Sunbelt & Southeast',
    subtext: 'TX, FL, GA, NC — Workforce inflow & gigawatt AI clusters',
    aiExposure: 'High',
    baseGrowth: 2.5,
    aiSensitivity: 1.1,
    laborVulnerability: 0.55,
    policyBoosts: {
      infra_nuclear_ai_grid_fasttrack: 0.8,
      immigration_high_skill_care: 0.5,
    },
  },
  {
    id: 'mountain_west',
    name: 'Mountain West & Desert Hubs',
    subtext: 'AZ, NV, UT, CO — Semiconductor fabs, solar/nuclear hubs',
    aiExposure: 'High',
    baseGrowth: 2.3,
    aiSensitivity: 0.95,
    laborVulnerability: 0.5,
    policyBoosts: {
      infra_nuclear_ai_grid_fasttrack: 0.9,
      ai_data_center_compute_tax: -0.2,
    },
  },
  {
    id: 'midwest',
    name: 'Midwest & Great Lakes',
    subtext: 'OH, MI, IL, IN — Industrial robotics & grid equipment',
    aiExposure: 'Moderate',
    baseGrowth: 1.4,
    aiSensitivity: 0.6,
    laborVulnerability: 0.45,
    policyBoosts: {
      ai_worker_reskilling_voucher: 0.5,
      infra_nuclear_ai_grid_fasttrack: 0.4,
      tcja_make_permanent: 0.25,
    },
  },
];

const TIME_YEARS = [2026, 2031, 2036, 2041, 2046, 2051, 2056];

export const D3GdpHeatmap: React.FC<D3GdpHeatmapProps> = ({
  projections,
  enactedPolicyIds,
  aiProductivityMultiplier,
  laborShareAdjustment,
  indicators,
}) => {
  const [mode, setMode] = useState<HeatmapMode>('sector');
  const [metric, setMetric] = useState<HeatmapMetric>('gdp_growth');
  const [hoveredCell, setHoveredCell] = useState<{
    rowName: string;
    subtext: string;
    year: number;
    gdpGrowth: number;
    tfp: number;
    laborShift: number;
    aiExposure: string;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(850);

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

  const activeRows = mode === 'sector' ? SECTOR_DATA : REGIONAL_DATA;

  const matrixData = useMemo(() => {
    return activeRows.map((row) => {
      let totalPolicyBoost = 0;
      for (const [pId, boost] of Object.entries(row.policyBoosts)) {
        if (enactedPolicyIds.includes(pId)) {
          totalPolicyBoost += boost;
        }
      }

      const yearsData = TIME_YEARS.map((year) => {
        const t = (year - 2026) / 30;

        // S-curve AI diffusion across 2026-2056
        const sCurveDiffusion = 1 / (1 + Math.exp(-6 * (t - 0.28)));
        const aiTfpBoost =
          aiProductivityMultiplier * row.aiSensitivity * sCurveDiffusion +
          totalPolicyBoost * sCurveDiffusion;

        const demographicDrag = t * 0.45;
        const baselineGrowth =
          year === 2026
            ? indicators.realGdpGrowth2026 * (row.baseGrowth / 2.2)
            : Math.max(0.4, row.baseGrowth - demographicDrag);

        const realGdpGrowth = Math.round((baselineGrowth + aiTfpBoost) * 10) / 10;

        // Labor Share Shift (wL/Y): combines structural AI displacement + Sandbox laborShareAdjustment
        const hasReskilling = enactedPolicyIds.includes('ai_worker_reskilling_voucher');
        const hasSovereignFund = enactedPolicyIds.includes('ai_sovereign_wealth_fund');
        const reskillingShield = (hasReskilling ? 0.35 : 0) + (hasSovereignFund ? 0.15 : 0);

        const baseDisplacement =
          -1 * row.laborVulnerability * sCurveDiffusion * (aiProductivityMultiplier * 1.6);
        const sandboxShiftEffect = laborShareAdjustment * row.laborVulnerability * sCurveDiffusion;
        const rawLaborDelta = (baseDisplacement + sandboxShiftEffect) * (1 - reskillingShield);
        const laborDeltaRounded = Math.round(rawLaborDelta * 10) / 10;
        const laborShareDelta = Object.is(laborDeltaRounded, -0) ? 0 : laborDeltaRounded;
        const aiTfpRounded = Math.round(aiTfpBoost * 100) / 100;
        const aiTfpClean = Object.is(aiTfpRounded, -0) ? 0 : aiTfpRounded;

        return {
          rowId: row.id,
          rowName: row.name,
          subtext: row.subtext,
          aiExposure: row.aiExposure,
          year,
          gdp_growth: realGdpGrowth,
          ai_tfp: aiTfpClean,
          labor_share: laborShareDelta,
        };
      });

      return {
        row,
        yearsData,
      };
    });
  }, [
    activeRows,
    enactedPolicyIds,
    aiProductivityMultiplier,
    laborShareAdjustment,
    projections,
    indicators.realGdpGrowth2026,
  ]);

  useEffect(() => {
    if (!svgRef.current || matrixData.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = Math.max(760, containerWidth);
    const rowHeight = 44;
    const numRows = matrixData.length;
    const margin = { top: 35, right: 30, bottom: 25, left: 245 };
    const innerWidth = width - margin.left - margin.right;
    const cellWidth = innerWidth / TIME_YEARS.length;

    let colorScale: (val: number) => string;
    if (metric === 'gdp_growth') {
      colorScale = (val: number) => {
        const t = Math.max(0, Math.min(1, (val - 0.5) / 4.2));
        return d3.interpolateRgbBasis(['#0f172a', '#0369a1', '#06b6d4', '#f59e0b', '#10b981'])(t);
      };
    } else if (metric === 'ai_tfp') {
      colorScale = (val: number) => {
        const t = Math.max(0, Math.min(1, val / 2.0));
        return d3.interpolateRgbBasis(['#090d16', '#0284c7', '#38bdf8', '#34d399', '#4ade80'])(t);
      };
    } else {
      colorScale = (val: number) => {
        if (val > 0) {
          const tPos = Math.min(1, val / 1.5);
          return d3.interpolateRgb('#0f172a', '#059669')(tPos);
        }
        const t = Math.max(0, Math.min(1, Math.abs(val) / 4.5));
        return d3.interpolateRgbBasis(['#0f172a', '#334155', '#ea580c', '#e11d48'])(t);
      };
    }

    TIME_YEARS.forEach((yr, colIdx) => {
      const x = margin.left + colIdx * cellWidth + cellWidth / 2;
      svg
        .append('text')
        .attr('x', x)
        .attr('y', margin.top - 12)
        .attr('text-anchor', 'middle')
        .attr('fill', '#94a3b8')
        .attr('font-size', '11px')
        .attr('font-family', 'monospace')
        .attr('font-weight', yr === 2026 || yr === 2036 || yr === 2056 ? 'bold' : 'normal')
        .text(`${yr}`);
    });

    matrixData.forEach((rowData, rowIdx) => {
      const y = margin.top + rowIdx * rowHeight;

      const labelGroup = svg
        .append('g')
        .attr('transform', `translate(15, ${y + 16})`)
        .attr('class', 'select-none');

      labelGroup
        .append('text')
        .attr('fill', '#ffffff')
        .attr('font-size', '11.5px')
        .attr('font-weight', '600')
        .text(rowData.row.name);

      labelGroup
        .append('text')
        .attr('y', 14)
        .attr('fill', '#64748b')
        .attr('font-size', '9.5px')
        .text(rowData.row.subtext.slice(0, 38) + (rowData.row.subtext.length > 38 ? '...' : ''));

      rowData.yearsData.forEach((cell, colIdx) => {
        const x = margin.left + colIdx * cellWidth;
        const cellVal = cell[metric];
        const bgColor = colorScale(cellVal);

        const cellGroup = svg
          .append('g')
          .attr('transform', `translate(${x}, ${y})`)
          .attr('class', 'cursor-pointer')
          .on('mouseenter', () => {
            setHoveredCell({
              rowName: cell.rowName,
              subtext: cell.subtext,
              year: cell.year,
              gdpGrowth: cell.gdp_growth,
              tfp: cell.ai_tfp,
              laborShift: cell.labor_share,
              aiExposure: cell.aiExposure,
            });
          })
          .on('mouseleave', () => {
            setHoveredCell(null);
          });

        cellGroup
          .append('rect')
          .attr('x', 2)
          .attr('y', 2)
          .attr('width', cellWidth - 4)
          .attr('height', rowHeight - 4)
          .attr('rx', 6)
          .attr('fill', bgColor)
          .attr('stroke', '#1e293b')
          .attr('stroke-width', 1);

        let formattedVal = `${cellVal}%`;
        if (metric === 'labor_share' && cellVal > 0) formattedVal = `+${cellVal}%`;
        if (metric === 'ai_tfp' && cellVal >= 0) formattedVal = `+${cellVal}%`;

        cellGroup
          .append('text')
          .attr('x', cellWidth / 2)
          .attr('y', rowHeight / 2 + 3)
          .attr('text-anchor', 'middle')
          .attr('fill', '#ffffff')
          .attr('font-size', '10.5px')
          .attr('font-family', 'monospace')
          .attr('font-weight', 'bold')
          .attr('pointer-events', 'none')
          .text(formattedVal);
      });
    });
  }, [matrixData, containerWidth, metric, mode]);

  const highestGrowthRow = useMemo(() => {
    let best = { name: '', val: -999 };
    matrixData.forEach((r) => {
      const finalYr = r.yearsData[r.yearsData.length - 1];
      if (finalYr.gdp_growth > best.val) {
        best = { name: r.row.name, val: finalYr.gdp_growth };
      }
    });
    return best;
  }, [matrixData]);

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
            <Cpu className="w-4 h-4" />
            <span>D3.JS MACROECONOMIC IMPACT HEATMAP</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {mode === 'sector'
              ? 'Sector-Specific AI Productivity & Growth Projections (2026–2056)'
              : 'Regional US Economic Growth & AI Infrastructure Diffusion (2026–2056)'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Visualize how AI capital deepening, labor-share adjustments, and enacted statutory reforms distribute growth across industries and US regions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setMode('sector')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                mode === 'sector'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>By Industry Sector</span>
            </button>
            <button
              onClick={() => setMode('regional')}
              className={`px-3 py-1 font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                mode === 'regional'
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>By US Region</span>
            </button>
          </div>

          <div className="flex items-center p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
            <button
              onClick={() => setMetric('gdp_growth')}
              className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'gdp_growth'
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Real Growth (g)
            </button>
            <button
              onClick={() => setMetric('ai_tfp')}
              className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'ai_tfp'
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI TFP Surge
            </button>
            <button
              onClick={() => setMetric('labor_share')}
              className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                metric === 'labor_share'
                  ? 'bg-rose-500 text-white font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Labor Share Δ
            </button>
          </div>
        </div>
      </div>

      <div className="relative w-full">
        <div ref={containerRef} className="w-full overflow-x-auto">
          <svg
            ref={svgRef}
            width={Math.max(760, containerWidth)}
            height={activeRows.length * 44 + 65}
            className="select-none"
          />
        </div>

        {hoveredCell && (
          <div className="absolute top-2 right-2 bg-slate-950/95 border border-amber-400/60 rounded-lg p-3 text-xs shadow-xl font-mono text-slate-200 max-w-xs z-20 pointer-events-none tabular-nums">
            <div className="text-amber-400 font-bold border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between gap-3">
              <span className="truncate">{hoveredCell.rowName}</span>
              <span className="text-[10px] text-slate-400 shrink-0">{hoveredCell.year}</span>
            </div>
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">AI Exposure:</span>
                <span className="text-cyan-300 font-semibold">{hoveredCell.aiExposure}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Real GDP Growth:</span>
                <span className="text-emerald-400 font-bold">{hoveredCell.gdpGrowth}% / yr</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">AI TFP Surge:</span>
                <span className="text-sky-300 font-bold">
                  {hoveredCell.tfp >= 0 ? `+${hoveredCell.tfp}%` : `${hoveredCell.tfp}%`}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">Labor Share Δ:</span>
                <span className={hoveredCell.laborShift < 0 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {hoveredCell.laborShift > 0 ? `+${hoveredCell.laborShift}%` : `${hoveredCell.laborShift}%`} GDP
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono tabular-nums">
        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-[10px] block">Top Growth Driver (2056)</span>
          <strong className="text-amber-400 text-sm block truncate">{highestGrowthRow.name}</strong>
          <span className="text-[10px] text-slate-500">Projected {highestGrowthRow.val}% annual real growth</span>
        </div>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-[10px] block">Active AI TFP Multiplier</span>
          <strong className="text-cyan-400 text-sm block">+{aiProductivityMultiplier}% TFP / year</strong>
          <span className="text-[10px] text-slate-500">Configured in Macro Wind Tunnel Sandbox</span>
        </div>

        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
          <span className="text-slate-400 text-[10px] block">Labor Share Protection</span>
          <strong
            className={`text-sm block ${
              enactedPolicyIds.includes('ai_worker_reskilling_voucher') ||
              enactedPolicyIds.includes('ai_sovereign_wealth_fund')
                ? 'text-emerald-400'
                : 'text-rose-400'
            }`}
          >
            {enactedPolicyIds.includes('ai_worker_reskilling_voucher') ||
            enactedPolicyIds.includes('ai_sovereign_wealth_fund')
              ? 'Shielded (Reskilling / Sovereign Equity)'
              : 'Unmitigated Displacement'}
          </strong>
          <span className="text-[10px] text-slate-500">
            {enactedPolicyIds.includes('ai_worker_reskilling_voucher')
              ? 'Vouchers cushion wL/Y payroll tax base'
              : 'Enact Reskilling Vouchers or Sovereign AI Fund'}
          </span>
        </div>
      </div>
    </div>
  );
};
