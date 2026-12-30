import React, { useState } from 'react';
import { YearProjection } from '../types/fiscal';

interface TrajectoryChartProps {
  projections: YearProjection[];
  baseline2056: number;
  active2056: number;
}

type ChartMetric = 'debt' | 'primary' | 'interest' | 'budget';

export const TrajectoryChart: React.FC<TrajectoryChartProps> = ({
  projections,
  baseline2056,
  active2056,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('debt');
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);

  if (!projections || projections.length === 0) return null;

  const svgWidth = 840;
  const svgHeight = 360;
  const margin = { top: 25, right: 45, bottom: 40, left: 55 };
  const chartWidth = svgWidth - margin.left - margin.right;
  const chartHeight = svgHeight - margin.top - margin.bottom;

  let yMin = 0;
  let yMax = 190;
  let targetReferenceLine: number | null = null;
  let referenceLabel = '';

  if (metric === 'debt') {
    yMin = 40;
    yMax = Math.max(
      190,
      Math.ceil(baseline2056 / 10) * 10 + 10,
      Math.ceil(active2056 / 10) * 10 + 10
    );
    targetReferenceLine = 75;
    referenceLabel = '75% Historical Safe Anchor';
  } else if (metric === 'primary') {
    yMin = -4;
    yMax = 6;
    targetReferenceLine = 0;
    referenceLabel = 'Balanced Primary Budget (0.0%)';
  } else if (metric === 'interest') {
    yMin = 0;
    yMax = 9;
    targetReferenceLine = 2.0;
    referenceLabel = 'Historical Avg (2.0%)';
  } else if (metric === 'budget') {
    yMin = 14;
    yMax = 30;
  }

  const startYear = projections[0].year;
  const endYear = projections[projections.length - 1].year;

  const xScale = (year: number) => {
    return margin.left + ((year - startYear) / (endYear - startYear)) * chartWidth;
  };

  const yScale = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return margin.top + chartHeight - ((clamped - yMin) / (yMax - yMin)) * chartHeight;
  };

  const getPathData = (accessor: (p: YearProjection) => number) => {
    return projections.reduce((acc, p, i) => {
      const x = xScale(p.year);
      const y = yScale(accessor(p));
      return i === 0 ? `M ${x},${y}` : `${acc} L ${x},${y}`;
    }, '');
  };

  const activeDebtPath = getPathData((p) => p.debtToGdp);
  const baselineDebtPath = getPathData((p) => p.baselineDebtToGdp);
  const primaryPath = getPathData((p) => p.primaryDeficitPctGDP);
  const interestPath = getPathData((p) => p.netInterestPctGDP);
  const revenuesPath = getPathData((p) => p.revenuesPctGDP);
  const outlaysPath = getPathData((p) => p.outlaysPctGDP);

  const yTicks: number[] = [];
  const tickCount = 6;
  for (let i = 0; i <= tickCount; i++) {
    yTicks.push(Math.round(yMin + (i / tickCount) * (yMax - yMin)));
  }

  const xTicks = [2026, 2031, 2036, 2041, 2046, 2051, 2056];

  const currentHoveredPoint = hoveredYear
    ? projections.find((p) => p.year === hoveredYear)
    : projections[projections.length - 1];

  const isEndpointIdentical = Math.abs(baseline2056 - active2056) < 0.1;

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Horizon: 2026 to 2056</span>
            <span aria-hidden="true">·</span>
            <span>Domar Debt Dynamics Equation</span>
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            {metric === 'debt' && 'Federal Debt-to-GDP Trajectory'}
            {metric === 'primary' && 'Primary Deficit Path (Excluding Net Interest)'}
            {metric === 'interest' && 'Nominal Net Interest Outlays'}
            {metric === 'budget' && 'Federal Outlays vs Revenues'}
          </h3>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950/80 rounded-lg border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => setMetric('debt')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'debt'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Debt/GDP
          </button>
          <button
            onClick={() => setMetric('primary')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'primary'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Primary Deficit
          </button>
          <button
            onClick={() => setMetric('interest')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'interest'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Net Interest
          </button>
          <button
            onClick={() => setMetric('budget')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              metric === 'budget'
                ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Outlays &amp; Revenues
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[650px] select-none"
        >
          {yTicks.map((val) => {
            const y = yScale(val);
            return (
              <g key={val} className="text-slate-600 text-[11px] font-mono">
                <line
                  x1={margin.left}
                  y1={y}
                  x2={svgWidth - margin.right}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={margin.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  className="tabular-nums"
                >
                  {val}%
                </text>
              </g>
            );
          })}

          {targetReferenceLine !== null && (
            <g>
              <line
                x1={margin.left}
                y1={yScale(targetReferenceLine)}
                x2={svgWidth - margin.right}
                y2={yScale(targetReferenceLine)}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth="1.5"
                opacity="0.75"
              />
              <text
                x={svgWidth - margin.right}
                y={yScale(targetReferenceLine) - 6}
                textAnchor="end"
                fill="#34d399"
                fontSize="10"
                fontFamily="sans-serif"
                fontWeight="500"
              >
                {referenceLabel}
              </text>
            </g>
          )}

          {xTicks.map((yr) => {
            const x = xScale(yr);
            return (
              <g key={yr} className="text-[11px] font-mono">
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={margin.top + chartHeight}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="2 4"
                />
                <text
                  x={x}
                  y={margin.top + chartHeight + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  className="tabular-nums"
                >
                  {yr}
                </text>
              </g>
            );
          })}

          {metric === 'debt' && (
            <>
              <path
                d={baselineDebtPath}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="2.5"
                strokeDasharray="6 5"
                opacity="0.85"
              />
              <path
                d={activeDebtPath}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3.5"
              />
              {!isEndpointIdentical && (
                <text
                  x={xScale(endYear) + 4}
                  y={yScale(baseline2056) - 4}
                  fill="#fb7185"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {baseline2056}%
                </text>
              )}
              <text
                x={xScale(endYear) + 4}
                y={yScale(active2056) + 4}
                fill="#38bdf8"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {active2056}%
              </text>
            </>
          )}

          {metric === 'primary' && (
            <path d={primaryPath} fill="none" stroke="#fbbf24" strokeWidth="3" />
          )}

          {metric === 'interest' && (
            <path d={interestPath} fill="none" stroke="#ec4899" strokeWidth="3" />
          )}

          {metric === 'budget' && (
            <>
              <path d={outlaysPath} fill="none" stroke="#ef4444" strokeWidth="2.5" />
              <path d={revenuesPath} fill="none" stroke="#10b981" strokeWidth="2.5" />
            </>
          )}

          {projections.map((p) => {
            const x = xScale(p.year);
            const colWidth = chartWidth / projections.length;
            return (
              <rect
                key={p.year}
                x={x - colWidth / 2}
                y={margin.top}
                width={colWidth}
                height={chartHeight}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredYear(p.year)}
              />
            );
          })}

          {hoveredYear && (
            <line
              x1={xScale(hoveredYear)}
              y1={margin.top}
              x2={xScale(hoveredYear)}
              y2={margin.top + chartHeight}
              stroke="#f59e0b"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}
        </svg>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          {metric === 'debt' && (
            <>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-sky-400"></span>
                <span className="font-medium text-white">Your Enacted Plan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 border-t border-dashed border-rose-500"></span>
                <span className="text-slate-400">CBO 2026 Current Law Baseline</span>
              </div>
            </>
          )}
          {metric === 'budget' && (
            <>
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-rose-500"></span>
                <span>Total Federal Outlays</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-emerald-500"></span>
                <span>Federal Revenues</span>
              </div>
            </>
          )}
        </div>

        {currentHoveredPoint && (
          <div className="flex items-center gap-3 font-mono text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 tabular-nums">
            <span className="text-amber-400 font-semibold">{currentHoveredPoint.year}:</span>
            <span>Debt: <strong className="text-white">{currentHoveredPoint.debtToGdp}%</strong></span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Primary: <strong className="text-white">{currentHoveredPoint.primaryDeficitPctGDP}%</strong></span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Interest: <strong className="text-white">{currentHoveredPoint.netInterestPctGDP}%</strong></span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>r − g: <strong className="text-white">{currentHoveredPoint.rMinusGSpread}%</strong></span>
          </div>
        )}
      </div>
    </div>
  );
};
