import { apiFetch } from "./client";

export interface ExpiringMembership {
  member_id: string;
  member_name: string;
  member_phone: string;
  plan_name: string;
  end_date: string;
  days_remaining: number;
}

export interface PlanRevenue {
  plan_id: string;
  plan_name: string;
  revenue: string;
  payment_count: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  label: string;
  revenue: string;
}

export interface DailyCheckinPoint {
  date: string;
  label: string;
  count: number;
}

export interface RecentMemberPayment {
  id: string;
  member_name: string;
  plan_name: string;
  method: string;
  amount_etb: string;
  currency: string;
  status: string;
  created_at: string;
}

export interface GymAnalyticsOverview {
  total_members?: number;
  active_members: number;
  frozen_members: number;
  today_checkins: number;
  monthly_net_revenue: string;
  previous_month_revenue?: string;
  currency: string;
  expiring_memberships_count: number;
  expiring_memberships: ExpiringMembership[];
  has_analytics: boolean;
  upgrade_prompt?: string | null;
  revenue_by_plan?: PlanRevenue[] | null;
  monthly_revenue_trend?: MonthlyRevenuePoint[];
  daily_checkins_trend?: DailyCheckinPoint[];
  recent_payments?: RecentMemberPayment[];
  server_date: string;
  pending_receipt_reviews_count?: number;
}

export async function getGymAnalyticsOverview(): Promise<GymAnalyticsOverview> {
  return apiFetch<GymAnalyticsOverview>("/api/gym/analytics/overview/");
}
