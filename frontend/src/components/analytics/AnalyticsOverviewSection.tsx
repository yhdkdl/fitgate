import React, { useMemo, useState, useEffect } from "react";
import {
  GymAnalyticsOverview,
  ExpiringMembership,
  getGymAnalyticsOverview,
} from "../../api/analytics";
import { Button, Badge, Modal, Spinner, Alert } from "../ui";
import { ExportDataModal } from "../export/ExportDataModal";
import { RevenueDonutChart } from "./RevenueDonutChart";
import { TrendAreaChart } from "./TrendAreaChart";
import {
  Users,
  DollarSign,
  ShieldAlert,
  Clock,
  QrCode,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Download,
} from "lucide-react";

interface AnalyticsOverviewSectionProps {
  onUpgradeClick?: () => void;
}

export const AnalyticsOverviewSection: React.FC<
  AnalyticsOverviewSectionProps
> = ({ onUpgradeClick }) => {
  const [data, setData] = useState<GymAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showExpiringModal, setShowExpiringModal] = useState<boolean>(false);
  const [showExportAttendanceModal, setShowExportAttendanceModal] =
    useState<boolean>(false);
  const [methodFilter, setMethodFilter] = useState<string>("all");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getGymAnalyticsOverview();
      setData(res);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to load gym analytics overview.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const filteredPayments = useMemo(() => {
    const items = data?.recent_payments || [];
    if (methodFilter === "all") return items;
    return items.filter((p) => p.method === methodFilter);
  }, [data?.recent_payments, methodFilter]);

  if (loading && !data) {
    return (
      <div className="p-12 flex flex-col items-center justify-center space-y-3 bg-surface border border-border rounded-2xl">
        <Spinner size="md" />
        <p className="text-xs text-text-muted">
          Loading live operational analytics...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-3">
        <Alert variant="danger" title="Analytics Unavailable">
          {error}
        </Alert>
        <Button size="sm" variant="secondary" onClick={fetchAnalytics}>
          Retry
        </Button>
      </div>
    );
  }

  if (!data) return null;

  const currentRev = parseFloat(data.monthly_net_revenue) || 0;
  const prevRev = parseFloat(data.previous_month_revenue || "0") || 0;
  const revenueDeltaPct =
    prevRev > 0
      ? Math.round(((currentRev - prevRev) / prevRev) * 1000) / 10
      : null;

  const formatMethod = (method: string) => {
    if (method === "bank_transfer") return "Bank Transfer";
    if (method === "chapa") return "Chapa";
    if (method === "cash") return "Cash";
    return method;
  };

  const getStatusVariant = (
    status: string
  ): "success" | "warning" | "danger" | "neutral" => {
    if (status === "confirmed") return "success";
    if (status === "pending" || status === "pending_review") return "warning";
    if (status === "reversed" || status === "declined" || status === "failed") {
      return "danger";
    }
    return "neutral";
  };

  return (
    <div className="space-y-6" data-testid="analytics-overview-section">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-text tracking-tight">
            Operational Overview
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Live member activity, confirmed revenue, and upcoming renewals.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowExportAttendanceModal(true)}
            className="text-xs font-semibold gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Attendance CSV</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={fetchAnalytics}
            disabled={loading}
            className="text-xs font-semibold gap-1.5"
          >
            {loading ? (
              <Spinner size="sm" />
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Pending Bank Receipt Reviews Banner */}
      {Boolean(
        data.pending_receipt_reviews_count &&
        data.pending_receipt_reviews_count > 0
      ) && (
        <div
          className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          data-testid="pending-receipt-reviews-banner"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-500 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text">
                Receipts waiting for review:{" "}
                {data.pending_receipt_reviews_count}
              </h4>
              <p className="text-xs text-text-muted mt-0.5">
                Bank transfer receipts awaiting statement verification.
              </p>
            </div>
          </div>
          <a href="/receipt-reviews">
            <Button
              size="sm"
              variant="primary"
              className="whitespace-nowrap font-semibold"
            >
              Review receipts &rarr;
            </Button>
          </a>
        </div>
      )}

      {/* Row 1: 4 Clean KPI Cards (Deskboard Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Active Members */}
        <div className="bg-surface border border-border border-l-4 border-l-primary rounded-2xl p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-text-muted block">
                Active Members
              </span>
              <span
                className="text-2xl font-extrabold text-text tracking-tight mt-1 block"
                data-testid="stat-active-members"
              >
                {data.active_members}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-text-muted">
            <span className="font-medium text-text">
              ({data.frozen_members} frozen)
            </span>{" "}
            {typeof data.total_members === "number" && (
              <span>· {data.total_members} total registered</span>
            )}
          </div>
        </div>

        {/* Card 2: Monthly Net Revenue */}
        <div className="bg-surface border border-border border-l-4 border-l-emerald-500 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs font-medium text-text-muted block">
                Monthly Net Revenue
              </span>
              <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                <span
                  className="text-2xl font-extrabold text-text tracking-tight truncate"
                  data-testid="stat-monthly-revenue"
                >
                  {currentRev.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-xs font-semibold text-text-muted">
                  {data.currency}
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs flex items-center gap-1.5">
            {revenueDeltaPct !== null ? (
              <>
                <span
                  className={`inline-flex items-center font-semibold ${
                    revenueDeltaPct >= 0 ? "text-emerald-500" : "text-danger"
                  }`}
                >
                  {revenueDeltaPct >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {revenueDeltaPct >= 0 ? "+" : ""}
                  {revenueDeltaPct}%
                </span>
                <span className="text-text-muted">vs previous month</span>
              </>
            ) : (
              <span className="text-text-muted">
                Confirmed member payments this month
              </span>
            )}
          </div>
        </div>

        {/* Card 3: Today's Check-ins */}
        <div className="bg-surface border border-border border-l-4 border-l-cyan-500 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-text-muted block">
                Today&apos;s Check-ins
              </span>
              <span
                className="text-2xl font-extrabold text-text tracking-tight mt-1 block"
                data-testid="stat-today-checkins"
              >
                {data.today_checkins}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 text-xs text-text-muted">
            Verified gate &amp; manual check-ins today
          </div>
        </div>

        {/* Card 4: Expiring in 7 Days */}
        <div className="bg-surface border border-border border-l-4 border-l-amber-500 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-medium text-text-muted block">
                Expiring in 7 Days
              </span>
              <span
                className="text-2xl font-extrabold text-text tracking-tight mt-1 block"
                data-testid="stat-expiring-count"
              >
                {data.expiring_memberships_count}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-xs">
            <span className="text-text-muted truncate">
              Plans ending without renewal
            </span>
            {data.expiring_memberships_count > 0 && (
              <button
                type="button"
                onClick={() => setShowExpiringModal(true)}
                className="font-semibold text-primary hover:underline shrink-0"
              >
                View list →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Visual Charts (40% Donut Tier/Plan Revenue + 60% Revenue/Check-in Area Trend) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col">
          <div className="flex-1 flex flex-col">
            <RevenueDonutChart
              hasAnalytics={data.has_analytics}
              plans={data.revenue_by_plan}
              totalMonthlyRevenue={data.monthly_net_revenue}
              currency={data.currency}
              upgradePrompt={data.upgrade_prompt}
              onUpgradeClick={onUpgradeClick}
            />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="flex-1 flex flex-col">
            <TrendAreaChart
              monthlyRevenue={data.monthly_revenue_trend}
              dailyCheckins={data.daily_checkins_trend}
              currency={data.currency}
            />
          </div>
        </div>
      </div>

      {/* Row 3: Recent Member Payments Table (Deskboard Bottom Table) */}
      <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h3 className="text-sm font-bold text-text">Recent Payments</h3>
            <p className="text-xs text-text-muted mt-0.5">
              Latest member subscription transactions at your gym.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <select
              aria-label="Filter recent payments by method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="bg-surface-2 border border-border rounded-xl px-3 py-1.5 text-xs font-medium text-text focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Methods</option>
              <option value="cash">Cash</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="chapa">Chapa</option>
            </select>
            <a
              href="/payments"
              className="text-xs font-semibold text-primary hover:underline px-2 py-1"
            >
              View ledger &rarr;
            </a>
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="py-8 text-center text-xs text-text-muted">
            No recent member payments match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="py-2.5 px-3 font-semibold">Member</th>
                  <th className="py-2.5 px-3 font-semibold">Plan</th>
                  <th className="py-2.5 px-3 font-semibold">Method</th>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="hover:bg-surface-2/60 transition"
                  >
                    <td className="py-3 px-3 font-semibold text-text">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[10px] shrink-0">
                          {payment.member_name.slice(0, 2).toUpperCase()}
                        </span>
                        <span>{payment.member_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-text">{payment.plan_name}</td>
                    <td className="py-3 px-3 text-text-muted">
                      {formatMethod(payment.method)}
                    </td>
                    <td className="py-3 px-3 text-text-muted">
                      {new Date(payment.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={getStatusVariant(payment.status)}>
                        {payment.status.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-text">
                      {Number(payment.amount_etb).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      {payment.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expiring Members Modal */}
      {showExpiringModal && (
        <Modal
          isOpen={showExpiringModal}
          onClose={() => setShowExpiringModal(false)}
          title="Memberships Expiring Within 7 Days"
        >
          <div className="space-y-4">
            <p className="text-xs text-text-muted">
              These members have active subscriptions expiring within 7 days and
              do not have a queued renewal.
            </p>
            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-text-muted sticky top-0 bg-surface-2">
                    <th className="py-2.5 px-3 font-semibold">Member</th>
                    <th className="py-2.5 px-3 font-semibold">Phone</th>
                    <th className="py-2.5 px-3 font-semibold">Plan</th>
                    <th className="py-2.5 px-3 font-semibold">End Date</th>
                    <th className="py-2.5 px-3 font-semibold text-right">
                      Remaining
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.expiring_memberships.map((sub: ExpiringMembership) => (
                    <tr key={sub.member_id} className="hover:bg-surface-2/60">
                      <td className="py-2.5 px-3 font-medium text-text">
                        {sub.member_name}
                      </td>
                      <td className="py-2.5 px-3 text-text-muted">
                        {sub.member_phone}
                      </td>
                      <td className="py-2.5 px-3 text-text">{sub.plan_name}</td>
                      <td className="py-2.5 px-3 text-text-muted">
                        {sub.end_date}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Badge
                          variant={
                            sub.days_remaining <= 2 ? "danger" : "warning"
                          }
                        >
                          {sub.days_remaining === 0
                            ? "Expires today"
                            : `${sub.days_remaining} day${sub.days_remaining > 1 ? "s" : ""}`}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end pt-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowExpiringModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <ExportDataModal
        isOpen={showExportAttendanceModal}
        onClose={() => setShowExportAttendanceModal(false)}
        exportType="attendance"
      />
    </div>
  );
};
