"""Analytics and overview dashboard queries for Gym Owners and Managers (Sprint 27)."""

from datetime import date, datetime, time, timedelta
from decimal import Decimal
from typing import Any, Dict, List, Optional
from zoneinfo import ZoneInfo

from django.db.models import Count, Q, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone

from apps.attendance.models import Attendance
from apps.memberships.models import Member, MemberSubscription
from apps.payments.models import Payment
from apps.tenants.models import GymTenant


def get_gym_analytics_overview(tenant: GymTenant) -> Dict[str, Any]:
    """
    Computes dashboard analytics for Owner and Manager:
    1. Active members count (derived status active; frozen count returned separately).
    2. Today's check-ins count in Africa/Addis_Ababa timezone.
    3. Monthly net revenue: confirmed net cash received this calendar month
       (upgrade payments count their net amount, reversed payments excluded).
    4. Memberships expiring within 7 days: active subscriptions ending within 7 days
       that have NO queued following subscription (superseded subscriptions excluded).
    5. Premium analytics (revenue by plan): Growth/Pro only (has_analytics=True).
       Starter tier gets upgrade prompt.
    """
    tz_addis = ZoneInfo("Africa/Addis_Ababa")
    now_addis = timezone.now().astimezone(tz_addis)
    today_addis = now_addis.date()

    # 1. Member counts (active and frozen; derived status)
    member_counts = Member.all_objects.filter(gym=tenant).aggregate(
        active_count=Count("id", filter=Q(status=Member.STATUS_ACTIVE)),
        frozen_count=Count("id", filter=Q(status=Member.STATUS_FROZEN)),
        total_count=Count("id"),
    )
    active_members = member_counts["active_count"] or 0
    frozen_members = member_counts["frozen_count"] or 0
    total_members = member_counts["total_count"] or 0

    # 2. Today's check-ins & last 7 days trend in Addis Ababa timezone
    today_checkins = Attendance.all_objects.filter(
        gym=tenant,
        date=today_addis,
    ).count()

    seven_days_ago = today_addis - timedelta(days=6)
    checkin_rows = (
        Attendance.all_objects.filter(
            gym=tenant,
            date__gte=seven_days_ago,
            date__lte=today_addis,
        )
        .values("date")
        .annotate(count=Count("id"))
    )
    checkin_by_date = {row["date"]: row["count"] for row in checkin_rows}
    daily_checkins_trend: List[Dict[str, Any]] = []
    for offset in range(7):
        day = seven_days_ago + timedelta(days=offset)
        daily_checkins_trend.append(
            {
                "date": str(day),
                "label": day.strftime("%a"),
                "count": checkin_by_date.get(day, 0),
            }
        )

    # 3. Monthly net revenue in current & previous calendar month (Addis Ababa)
    # Confirmed net cash received this calendar month.
    # Reversed payments (STATUS_REVERSED) are excluded by filtering STATUS_CONFIRMED.
    # Upgrade payments record net cash received in amount_etb.
    start_of_month = today_addis.replace(day=1)
    start_dt = timezone.make_aware(datetime.combine(start_of_month, time.min), tz_addis)

    payments_month_qs = Payment.all_objects.filter(
        gym=tenant,
        status=Payment.STATUS_CONFIRMED,
        payer_type=Payment.PAYER_TYPE_MEMBER,
        created_at__gte=start_dt,
    )

    monthly_rev_total = payments_month_qs.aggregate(total=Sum("amount_etb"))["total"]
    monthly_net_revenue = monthly_rev_total or Decimal("0.00")

    prev_month_end = start_of_month - timedelta(days=1)
    prev_month_start = prev_month_end.replace(day=1)
    prev_start_dt = timezone.make_aware(
        datetime.combine(prev_month_start, time.min), tz_addis
    )
    previous_month_revenue = Payment.all_objects.filter(
        gym=tenant,
        status=Payment.STATUS_CONFIRMED,
        payer_type=Payment.PAYER_TYPE_MEMBER,
        created_at__gte=prev_start_dt,
        created_at__lt=start_dt,
    ).aggregate(total=Sum("amount_etb"))["total"] or Decimal("0.00")

    # 3b. Last 6 months revenue trend (strictly member payments, confirmed only)
    month_starts: List[date] = []
    cursor_month = start_of_month
    for _ in range(6):
        month_starts.append(cursor_month)
        prev_day = cursor_month - timedelta(days=1)
        cursor_month = prev_day.replace(day=1)
    month_starts.reverse()
    six_months_start_dt = timezone.make_aware(
        datetime.combine(month_starts[0], time.min), tz_addis
    )
    monthly_trend_rows = (
        Payment.all_objects.filter(
            gym=tenant,
            status=Payment.STATUS_CONFIRMED,
            payer_type=Payment.PAYER_TYPE_MEMBER,
            created_at__gte=six_months_start_dt,
        )
        .annotate(month_bucket=TruncMonth("created_at", tzinfo=tz_addis))
        .values("month_bucket")
        .annotate(total=Sum("amount_etb"))
    )
    revenue_by_month = {}
    for row in monthly_trend_rows:
        bucket = row["month_bucket"]
        if bucket is not None:
            key = (
                bucket.date().replace(day=1)
                if hasattr(bucket, "date")
                else bucket.replace(day=1)
            )
            revenue_by_month[key] = row["total"] or Decimal("0.00")

    monthly_revenue_trend: List[Dict[str, Any]] = [
        {
            "month": m.strftime("%Y-%m"),
            "label": m.strftime("%b"),
            "revenue": str(revenue_by_month.get(m, Decimal("0.00"))),
        }
        for m in month_starts
    ]

    # 4. Memberships expiring in 7 days without queued renewal
    seven_days_out = today_addis + timedelta(days=7)

    # Find members who have queued/future subscriptions starting after today
    # (superseded subscriptions are strictly excluded)
    queued_member_ids = (
        MemberSubscription.all_objects.filter(
            gym=tenant,
            start_date__gt=today_addis,
            status__in=[
                MemberSubscription.STATUS_PENDING,
                MemberSubscription.STATUS_ACTIVE,
            ],
        )
        .exclude(status=MemberSubscription.STATUS_SUPERSEDED)
        .values_list("member_id", flat=True)
    )

    expiring_subs_qs = (
        MemberSubscription.all_objects.filter(
            gym=tenant,
            status=MemberSubscription.STATUS_ACTIVE,
            end_date__gte=today_addis,
            end_date__lte=seven_days_out,
        )
        .exclude(status=MemberSubscription.STATUS_SUPERSEDED)
        .exclude(member_id__in=queued_member_ids)
        .select_related("member", "plan")
        .order_by("end_date")
    )

    expiring_members: List[Dict[str, Any]] = []
    for sub in expiring_subs_qs:
        expiring_members.append(
            {
                "member_id": str(sub.member.id),
                "member_name": sub.member.full_name,
                "member_phone": sub.member.phone,
                "plan_name": sub.plan.name if sub.plan else "Unknown",
                "end_date": str(sub.end_date),
                "days_remaining": (sub.end_date - today_addis).days,
            }
        )

    # 5. Premium analytics (Revenue by plan) - Gated by has_analytics
    config = getattr(tenant, "config", None)
    if config is None:
        from apps.tenants.models import GymConfig

        config = GymConfig.objects.filter(gym_id=tenant.id).first()
    has_analytics = bool(config and getattr(config, "has_analytics", False))

    revenue_by_plan: Optional[List[Dict[str, Any]]] = None
    upgrade_prompt: Optional[str] = None

    if not has_analytics:
        upgrade_prompt = (
            "Upgrade to Growth or Pro to unlock revenue by plan breakdowns."
        )
    else:
        plan_stats = (
            Payment.all_objects.filter(
                gym=tenant,
                status=Payment.STATUS_CONFIRMED,
                payer_type=Payment.PAYER_TYPE_MEMBER,
                plan__isnull=False,
            )
            .values("plan_id", "plan__name")
            .annotate(
                total_revenue=Sum("amount_etb"),
                payment_count=Count("id"),
            )
            .order_by("-total_revenue")
        )

        revenue_by_plan = [
            {
                "plan_id": str(item["plan_id"]),
                "plan_name": item["plan__name"] or "Unknown",
                "revenue": str(item["total_revenue"] or Decimal("0.00")),
                "payment_count": item["payment_count"],
            }
            for item in plan_stats
        ]

    pending_receipt_reviews_count = Payment.all_objects.filter(
        gym=tenant,
        payer_type=Payment.PAYER_TYPE_MEMBER,
        status=Payment.STATUS_PENDING_REVIEW,
    ).count()

    recent_payment_rows = (
        Payment.all_objects.filter(
            gym=tenant,
            payer_type=Payment.PAYER_TYPE_MEMBER,
        )
        .select_related("member", "plan")
        .order_by("-created_at")[:6]
    )
    recent_payments: List[Dict[str, Any]] = [
        {
            "id": str(p.id),
            "member_name": p.member.full_name if p.member else "Member",
            "plan_name": p.plan.name if p.plan else "Membership",
            "method": p.method,
            "amount_etb": str(p.amount_etb),
            "currency": p.currency or tenant.currency or "ETB",
            "status": p.status,
            "created_at": p.created_at.isoformat(),
        }
        for p in recent_payment_rows
    ]

    return {
        "total_members": total_members,
        "active_members": active_members,
        "frozen_members": frozen_members,
        "today_checkins": today_checkins,
        "monthly_net_revenue": str(monthly_net_revenue),
        "previous_month_revenue": str(previous_month_revenue),
        "currency": tenant.currency or "ETB",
        "expiring_memberships_count": len(expiring_members),
        "expiring_memberships": expiring_members,
        "pending_receipt_reviews_count": pending_receipt_reviews_count,
        "has_analytics": has_analytics,
        "upgrade_prompt": upgrade_prompt,
        "revenue_by_plan": revenue_by_plan,
        "monthly_revenue_trend": monthly_revenue_trend,
        "daily_checkins_trend": daily_checkins_trend,
        "recent_payments": recent_payments,
        "server_date": str(today_addis),
    }
