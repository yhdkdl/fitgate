import React, { useMemo, useState } from "react";
import type {
  DailyCheckinPoint,
  MonthlyRevenuePoint,
} from "../../api/analytics";

interface TrendAreaChartProps {
  monthlyRevenue?: MonthlyRevenuePoint[];
  dailyCheckins?: DailyCheckinPoint[];
  currency: string;
}

type ChartSeriesMode = "revenue" | "checkins";

export const TrendAreaChart: React.FC<TrendAreaChartProps> = ({
  monthlyRevenue = [],
  dailyCheckins = [],
  currency,
}) => {
  const [mode, setMode] = useState<ChartSeriesMode>("revenue");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const points = useMemo(() => {
    if (mode === "revenue") {
      return monthlyRevenue.map((item) => ({
        label: item.label,
        sublabel: item.month,
        value: Math.max(0, parseFloat(item.revenue) || 0),
        formatted: `${(parseFloat(item.revenue) || 0).toLocaleString(
          undefined,
          {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }
        )} ${currency}`,
      }));
    }
    return dailyCheckins.map((item) => ({
      label: item.label,
      sublabel: item.date,
      value: Math.max(0, item.count || 0),
      formatted: `${item.count} check-in${item.count === 1 ? "" : "s"}`,
    }));
  }, [mode, monthlyRevenue, dailyCheckins, currency]);

  const width = 540;
  const height = 210;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 26;
  const padBottom = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const rawMax = points.reduce((m, p) => Math.max(m, p.value), 0);
    if (rawMax <= 0) return mode === "revenue" ? 1000 : 10;
    return rawMax * 1.2;
  }, [points, mode]);

  const coords = useMemo(() => {
    if (points.length === 0) return [];
    const stepX = points.length > 1 ? chartW / (points.length - 1) : 0;
    return points.map((pt, idx) => {
      const x =
        points.length === 1 ? padLeft + chartW / 2 : padLeft + idx * stepX;
      const ratio = maxVal > 0 ? pt.value / maxVal : 0;
      const y = padTop + chartH - ratio * chartH;
      return { ...pt, x, y };
    });
  }, [points, chartW, chartH, maxVal]);

  const linePath = useMemo(() => {
    if (coords.length === 0) return "";
    if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const midX = (p0.x + p1.x) / 2;
      d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [coords]);

  const areaPath = useMemo(() => {
    if (coords.length === 0) return "";
    const baselineY = padTop + chartH;
    if (coords.length === 1) {
      return `M ${coords[0].x} ${baselineY} L ${coords[0].x} ${coords[0].y} L ${coords[0].x} ${baselineY} Z`;
    }
    return `${linePath} L ${coords[coords.length - 1].x} ${baselineY} L ${coords[0].x} ${baselineY} Z`;
  }, [coords, linePath, chartH]);

  const highlightIdx =
    activeIndex !== null && activeIndex < coords.length
      ? activeIndex
      : coords.length > 0
        ? coords.length - 1
        : null;
  const activePoint =
    highlightIdx !== null && coords[highlightIdx] ? coords[highlightIdx] : null;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const val = Math.round(maxVal * frac);
    const label =
      mode === "revenue" && val >= 1000
        ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
        : `${val}`;
    return {
      y: padTop + chartH - frac * chartH,
      label,
    };
  });

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between shadow-sm min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-bold text-text">
            {mode === "revenue" ? "Revenue Analytics" : "Check-in Analytics"}
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            {mode === "revenue"
              ? "Confirmed member payments over the last 6 months"
              : "Daily member check-ins over the last 7 days"}
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-surface-2 border border-border self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setMode("revenue");
              setActiveIndex(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              mode === "revenue"
                ? "bg-primary text-[var(--on-primary,#FFFFFF)] shadow-xs"
                : "text-text-muted hover:text-text"
            }`}
          >
            Revenue (6m)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("checkins");
              setActiveIndex(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              mode === "checkins"
                ? "bg-primary text-[var(--on-primary,#FFFFFF)] shadow-xs"
                : "text-text-muted hover:text-text"
            }`}
          >
            Check-ins (7d)
          </button>
        </div>
      </div>

      {coords.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-12 text-xs text-text-muted">
          No trend data available yet.
        </div>
      ) : (
        <div className="pt-4 relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-52 overflow-visible"
            role="img"
            aria-label={
              mode === "revenue"
                ? "6-month revenue trend chart"
                : "7-day check-in trend chart"
            }
          >
            <defs>
              <linearGradient
                id={`trendFill-${mode}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--primary, #4F46E5)"
                  stopOpacity="0.24"
                />
                <stop
                  offset="100%"
                  stopColor="var(--primary, #4F46E5)"
                  stopOpacity="0.01"
                />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines + Y-axis labels */}
            {yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-muted)"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            {/* Vertical guide for active point */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + chartH}
                stroke="var(--primary, #4F46E5)"
                strokeOpacity="0.35"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            )}

            {/* Area & Curve */}
            <path d={areaPath} fill={`url(#trendFill-${mode})`} />
            <path
              d={linePath}
              fill="none"
              stroke="var(--primary, #4F46E5)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Interactive Nodes & X-Axis Labels */}
            {coords.map((pt, idx) => {
              const isSelected = highlightIdx === idx;
              return (
                <g key={pt.sublabel}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5 : 3.5}
                    fill={
                      isSelected ? "var(--primary, #4F46E5)" : "var(--surface)"
                    }
                    stroke="var(--primary, #4F46E5)"
                    strokeWidth="2"
                  />
                  {/* Larger invisible hit target */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={16}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setActiveIndex(idx)}
                  />
                  <text
                    x={pt.x}
                    y={height - 6}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSelected ? "700" : "500"}
                    fill={isSelected ? "var(--text)" : "var(--text-muted)"}
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}

            {/* Floating Tooltip Pill */}
            {activePoint && (
              <g
                transform={`translate(${Math.min(
                  Math.max(padLeft + 46, activePoint.x),
                  width - padRight - 46
                )}, ${Math.max(18, activePoint.y - 16)})`}
              >
                <rect
                  x="-54"
                  y="-16"
                  width="108"
                  height="22"
                  rx="7"
                  fill="#0F172A"
                />
                <text
                  x="0"
                  y="-2"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#FFFFFF"
                >
                  {activePoint.formatted}
                </text>
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
};
