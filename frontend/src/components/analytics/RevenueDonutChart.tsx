import React, { useMemo, useState } from "react";
import type { PlanRevenue } from "../../api/analytics";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Lock, TrendingUp } from "lucide-react";

interface RevenueDonutChartProps {
  hasAnalytics: boolean;
  plans?: PlanRevenue[] | null;
  totalMonthlyRevenue: string;
  currency: string;
  upgradePrompt?: string | null;
  onUpgradeClick?: () => void;
}

const SLICE_PALETTE = [
  "var(--primary, #4F46E5)",
  "#06B6D4",
  "#1E293B",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
];

export const RevenueDonutChart: React.FC<RevenueDonutChartProps> = ({
  hasAnalytics,
  plans,
  totalMonthlyRevenue,
  currency,
  upgradePrompt,
  onUpgradeClick,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const segments = useMemo(() => {
    if (!plans || plans.length === 0) return [];
    const total = plans.reduce(
      (sum, item) => sum + Math.max(0, parseFloat(item.revenue) || 0),
      0
    );
    const radius = 46;
    const circumference = 2 * Math.PI * radius;
    let cumulativeFraction = 0;

    return plans.map((item, index) => {
      const numeric = Math.max(0, parseFloat(item.revenue) || 0);
      const fraction = total > 0 ? numeric / total : 0;
      const percentage = total > 0 ? Math.round(fraction * 1000) / 10 : 0;
      const dashLength = fraction * circumference;
      const dashOffset = -cumulativeFraction * circumference;
      cumulativeFraction += fraction;

      return {
        ...item,
        numeric,
        fraction,
        percentage,
        dashLength,
        dashOffset,
        circumference,
        color: SLICE_PALETTE[index % SLICE_PALETTE.length],
      };
    });
  }, [plans]);

  const totalPlanRevenue = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.numeric, 0),
    [segments]
  );

  const activeSeg = hoveredIndex !== null ? segments[hoveredIndex] : null;
  const centerValue = activeSeg
    ? activeSeg.numeric
    : totalPlanRevenue > 0
      ? totalPlanRevenue
      : parseFloat(totalMonthlyRevenue) || 0;
  const centerLabel = activeSeg ? activeSeg.plan_name : "Total Plan Revenue";

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between shadow-sm min-w-0">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-border">
        <div>
          <h3 className="text-sm font-bold text-text">
            Tier &amp; Plan Revenue
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Confirmed member revenue breakdown by plan
          </p>
        </div>
        {hasAnalytics ? (
          <Badge variant="primary">{currency}</Badge>
        ) : (
          <Badge variant="neutral">Growth / Pro</Badge>
        )}
      </div>

      {!hasAnalytics ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-xs">
            <h4 className="text-sm font-bold text-text">
              Revenue by Plan Locked
            </h4>
            <p className="text-xs text-text-muted leading-relaxed">
              {upgradePrompt ||
                "Upgrade to Growth or Pro to unlock revenue by plan breakdowns."}
            </p>
          </div>
          {onUpgradeClick && (
            <Button size="sm" variant="primary" onClick={onUpgradeClick}>
              <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
              Upgrade Tier
            </Button>
          )}
        </div>
      ) : segments.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-xs text-text-muted">
          No confirmed plan payments recorded yet.
        </div>
      ) : (
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-6 pt-5">
          {/* Interactive SVG Donut */}
          <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90 transform"
              viewBox="0 0 120 120"
              role="img"
              aria-label="Revenue by membership plan donut chart"
            >
              <circle
                cx="60"
                cy="60"
                r={46}
                fill="none"
                stroke="var(--surface-2)"
                strokeWidth="15"
              />
              {segments.map((seg, index) => {
                const isActive = hoveredIndex === index;
                return (
                  <circle
                    key={seg.plan_id}
                    cx="60"
                    cy="60"
                    r={46}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? 18 : 15}
                    strokeDasharray={`${seg.dashLength} ${seg.circumference - seg.dashLength}`}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-200 cursor-pointer"
                    style={{
                      opacity: hoveredIndex === null || isActive ? 1 : 0.45,
                    }}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                );
              })}
            </svg>

            {/* Center Metric */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-5">
              <span className="text-base font-extrabold text-text tracking-tight leading-tight">
                {centerValue.toLocaleString(undefined, {
                  maximumFractionDigits: 0,
                })}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted mt-0.5 truncate max-w-[96px]">
                {activeSeg
                  ? `${activeSeg.percentage}% · ${currency}`
                  : currency}
              </span>
              <span className="text-[10px] text-text-muted truncate max-w-[96px]">
                {centerLabel}
              </span>
            </div>
          </div>

          {/* Interactive Legend with Exact Figures */}
          <div className="flex-1 w-full space-y-2 min-w-0">
            {segments.map((seg, index) => {
              const isActive = hoveredIndex === index;
              return (
                <button
                  key={seg.plan_id}
                  type="button"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition ${
                    isActive
                      ? "bg-surface-2 border-primary/50"
                      : "bg-transparent border-transparent hover:bg-surface-2/70"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-text truncate">
                        {seg.plan_name}
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {seg.payment_count} payment
                        {seg.payment_count === 1 ? "" : "s"} · {seg.percentage}%
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-text shrink-0">
                    {seg.numeric.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    {currency}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
