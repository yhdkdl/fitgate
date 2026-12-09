"""Data models for FitGate multi-tenancy and configuration."""

import re
import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from apps.tenants.context import get_current_tenant
from apps.tenants.managers import PlatformTenantManager, TenantManager

SUBDOMAIN_REGEX = re.compile(r"^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$")
RESERVED_SUBDOMAINS = frozenset(
    {
        "api",
        "admin",
        "www",
        "app",
        "mail",
        "localhost",
    }
)


def validate_subdomain(value: str) -> None:
    """
    Enforce valid single DNS label format and reject reserved subdomains.

    Must match ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$ and not be in RESERVED_SUBDOMAINS.
    """
    if not isinstance(value, str):
        raise ValidationError("Subdomain must be a string.")
    if not SUBDOMAIN_REGEX.match(value):
        raise ValidationError(
            "Subdomain must be a valid DNS label (lowercase alphanumeric and hyphens, 1-63 chars, no leading/trailing hyphens)."
        )
    if value.lower() in RESERVED_SUBDOMAINS:
        raise ValidationError(f"'{value}' is a reserved subdomain.")


HEX_COLOR_REGEX = re.compile(r"^#[0-9a-fA-F]{6}$")


def validate_hex_color(value: str) -> None:
    """Validate 6-digit hex color format (e.g. #FF5733)."""
    if value and not HEX_COLOR_REGEX.match(value):
        raise ValidationError(
            "Brand color must be a valid 6-character hex code (e.g. #FF5733)."
        )


class GymTenant(models.Model):
    """
    Represents a gym tenant on the FitGate platform.

    Each tenant has a dedicated subdomain and subscription tier.
    """

    STATUS_PENDING = "pending"
    STATUS_ACTIVE = "active"
    STATUS_SUSPENDED = "suspended"
    STATUS_TERMINATED = "terminated"

    STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_ACTIVE, "Active"),
        (STATUS_SUSPENDED, "Suspended"),
        (STATUS_TERMINATED, "Terminated"),
    ]

    TIER_STARTER = "starter"
    TIER_GROWTH = "growth"
    TIER_PRO = "pro"

    TIER_CHOICES = [
        (TIER_STARTER, "Starter"),
        (TIER_GROWTH, "Growth"),
        (TIER_PRO, "Pro"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=150)
    subdomain = models.CharField(
        max_length=63,
        unique=True,
        db_index=True,
        validators=[validate_subdomain],
    )
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING
    )
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, default=TIER_STARTER)
    currency = models.CharField(max_length=3, default="ETB")
    location = models.CharField(max_length=255, blank=True, default="")
    public_contact_phone = models.CharField(max_length=20, blank=True, default="")
    contact_name = models.CharField(max_length=150, blank=True, default="")
    contact_phone = models.CharField(max_length=20, blank=True, default="")
    contact_email = models.EmailField(blank=True, default="")
    subscription_expires_at = models.DateTimeField(null=True, blank=True)
    tls_confirmed_at = models.DateTimeField(null=True, blank=True)
    lapse_flagged_at = models.DateTimeField(null=True, blank=True)
    suspended_at = models.DateTimeField(null=True, blank=True)
    is_demo = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def contact_line(self) -> str:
        from apps.tenants.utils import format_gym_contact_line

        return format_gym_contact_line(
            self.public_contact_phone or self.contact_phone, self.location
        )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gym Tenant"
        verbose_name_plural = "Gym Tenants"

    def clean_fields(self, exclude=None):
        if self.subdomain and isinstance(self.subdomain, str):
            self.subdomain = self.subdomain.strip().lower()
        super().clean_fields(exclude=exclude)

    def clean(self):
        super().clean()
        if self.subdomain and isinstance(self.subdomain, str):
            self.subdomain = self.subdomain.strip().lower()

    def save(self, *args, **kwargs):
        if self.subdomain and isinstance(self.subdomain, str):
            self.subdomain = self.subdomain.strip().lower()
        if self.subdomain is not None:
            validate_subdomain(self.subdomain)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.subdomain})"


def default_subscription_reminder_days():
    return [14, 7]


def default_member_reminder_days():
    return [7, 2]


class GymConfig(models.Model):
    """
    Feature-gating configuration and payment keys for a gym tenant.

    1:1 relationship with GymTenant where gym_id is both PK and FK.
    """

    gym = models.OneToOneField(
        GymTenant,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name="config",
    )
    has_trainer_module = models.BooleanField(default=False)
    has_ai_plans = models.BooleanField(default=False)
    has_analytics = models.BooleanField(default=False)
    has_group_classes = models.BooleanField(default=False)
    has_notices = models.BooleanField(default=False)
    has_expenses = models.BooleanField(default=False)
    has_multi_branch = models.BooleanField(default=False)
    chapa_merchant_id = models.CharField(max_length=100, null=True, blank=True)
    freeze_days_allowed = models.PositiveIntegerField(default=0)
    freeze_days_cap = models.PositiveIntegerField(default=30)
    payment_grace_days = models.PositiveIntegerField(default=7)
    subscription_reminder_days = models.JSONField(
        default=default_subscription_reminder_days
    )
    member_reminder_days = models.JSONField(default=default_member_reminder_days)
    brand_color = models.CharField(
        max_length=7, null=True, blank=True, validators=[validate_hex_color]
    )
    logo = models.CharField(max_length=500, null=True, blank=True)
    landing_customization = models.JSONField(default=dict, blank=True)
    show_unavailable_equipment = models.BooleanField(default=False)
    is_equipment_list_complete = models.BooleanField(default=False)
    telegram_channel = models.CharField(max_length=33, blank=True, default="")
    disabled_roles = models.JSONField(default=list, blank=True)
    first_run_dismissed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Gym Configuration"
        verbose_name_plural = "Gym Configurations"

    def __str__(self):
        return f"Config for {self.gym.name}"


def get_tier_defaults(tier: str) -> dict:
    """Return default GymConfig feature flags and settings for the given tier."""
    defaults = {
        "payment_grace_days": 7,
        "subscription_reminder_days": [14, 7],
        "member_reminder_days": [7, 2],
    }
    if tier == GymTenant.TIER_STARTER:
        defaults.update(
            {
                "has_trainer_module": False,
                "has_ai_plans": False,
                "has_analytics": False,
                "has_group_classes": False,
                "has_notices": False,
                "has_expenses": False,
                "has_multi_branch": False,
                "freeze_days_allowed": 0,
                "freeze_days_cap": 0,
            }
        )
    elif tier == GymTenant.TIER_GROWTH:
        defaults.update(
            {
                "has_trainer_module": True,
                "has_ai_plans": True,
                "has_analytics": True,
                "has_group_classes": True,
                "has_notices": True,
                "has_expenses": True,
                "has_multi_branch": False,
                "freeze_days_allowed": 30,
                "freeze_days_cap": 30,
            }
        )
    elif tier == GymTenant.TIER_PRO:
        defaults.update(
            {
                "has_trainer_module": True,
                "has_ai_plans": True,
                "has_analytics": True,
                "has_group_classes": True,
                "has_multi_branch": True,
                "freeze_days_allowed": 30,
                "freeze_days_cap": 30,
            }
        )
    return defaults


def get_gym_capabilities(gym) -> dict:
    """Return dictionary of feature capabilities for the given gym tenant."""
    if gym is None:
        return {}
    config = getattr(gym, "config", None)
    if not config:
        config = GymConfig.objects.filter(gym=gym).first()

    tier = getattr(gym, "tier", GymTenant.TIER_STARTER)
    has_trainer = getattr(config, "has_trainer_module", False) if config else False
    has_ai = getattr(config, "has_ai_plans", False) if config else False
    has_analytics = getattr(config, "has_analytics", False) if config else False
    has_classes = getattr(config, "has_group_classes", False) if config else False
    has_notices = getattr(config, "has_notices", False) if config else False
    has_expenses = getattr(config, "has_expenses", False) if config else False
    freeze_cap = getattr(config, "freeze_days_cap", 0) if config else 0
    freeze_allowed = getattr(config, "freeze_days_allowed", 0) if config else 0
    has_freeze = bool(freeze_allowed > 0 and tier != GymTenant.TIER_STARTER)

    return {
        "tier": tier,
        "has_trainer_module": has_trainer,
        "has_ai_plans": has_ai,
        "has_analytics": has_analytics,
        "has_group_classes": has_classes,
        "has_notices": has_notices,
        "has_expenses": has_expenses,
        "has_freeze": has_freeze,
        "freeze_days_allowed": freeze_allowed,
        "freeze_days_cap": freeze_cap,
    }


class TenantAwareModel(models.Model):
    """
    Abstract base class for all row-level tenant-scoped models.

    Carries gym_id foreign key, enforces automatic query filtering via
    TenantManager, and provides all_objects for unscoped system access.
    """

    gym = models.ForeignKey(
        GymTenant,
        on_delete=models.CASCADE,
        related_name="%(app_label)s_%(class)ss",
    )

    objects = TenantManager()
    all_objects = models.Manager()

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        """
        Validate tenant context and auto-populate gym foreign key.

        Fails closed:
        - If tenant context is active and instance carries a mismatched gym, raises ValidationError.
        - If tenant context is active and instance has no gym, auto-assigns current_tenant.
        - If no tenant context is active and instance has no gym, raises ValidationError.
        """
        current_tenant = get_current_tenant()
        if current_tenant is not None:
            if self.gym_id and str(self.gym_id) != str(current_tenant.id):
                raise ValidationError(
                    "Cannot assign or modify record for a different tenant."
                )
            if not self.gym_id:
                self.gym = current_tenant
        else:
            if not getattr(self, "gym_id", None):
                raise ValidationError(
                    "Tenant context or explicit gym assignment is required to save a tenant-scoped record."
                )
        super().save(*args, **kwargs)


class PlatformTenantAwareModel(models.Model):
    """
    Abstract base class for platform-level models with a nullable gym foreign key.

    Inside a gym (tenant context active) -> only that gym's rows.
    At the apex (no tenant context) -> only rows with gym null.
    Explicit unscoped access via all_objects and .unscoped().
    """

    gym = models.ForeignKey(
        GymTenant,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="%(app_label)s_%(class)ss",
    )

    objects = PlatformTenantManager()
    all_objects = models.Manager()

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        """
        Validate tenant context and auto-populate gym foreign key.

        - With tenant context: gym must equal the current tenant (auto-assign if empty),
          except role super_admin which raises ValidationError.
        - Without tenant context: a null gym or an explicit gym is allowed.
        """
        current_tenant = get_current_tenant()
        if current_tenant is not None:
            if getattr(self, "role", None) == "super_admin":
                raise ValidationError(
                    "Super Admin cannot belong to a gym or be created in tenant context."
                )
            if self.gym_id and str(self.gym_id) != str(current_tenant.id):
                raise ValidationError(
                    "Cannot assign or modify record for a different tenant."
                )
            if not self.gym_id:
                self.gym = current_tenant
        else:
            # Without tenant context (apex): null gym or explicit gym allowed.
            pass
        super().save(*args, **kwargs)


class DemoRequest(models.Model):
    """
    Platform-level demo request submitted from the public apex marketing site.

    Not tenant-scoped (no gym foreign key until converted).
    """

    STATUS_NEW = "new"
    STATUS_CONTACTED = "contacted"
    STATUS_DEMO_DONE = "demo_done"
    STATUS_CONVERTED = "converted"
    STATUS_LOST = "lost"

    STATUS_CHOICES = [
        (STATUS_NEW, "New"),
        (STATUS_CONTACTED, "Contacted"),
        (STATUS_DEMO_DONE, "Demo Done"),
        (STATUS_CONVERTED, "Converted"),
        (STATUS_LOST, "Lost"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    gym_name = models.CharField(max_length=150)
    contact_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=50)
    city = models.CharField(max_length=100, blank=True, default="")
    email = models.EmailField(blank=True, default="")
    desired_tier = models.CharField(
        max_length=20,
        choices=GymTenant.TIER_CHOICES,
        blank=True,
        default="",
    )
    message = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_NEW,
        db_index=True,
    )
    notes = models.TextField(blank=True, default="")
    handled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="handled_demo_requests",
    )
    converted_gym = models.ForeignKey(
        GymTenant,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="converted_from_demo",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def contact_line(self) -> str:
        from apps.tenants.utils import format_gym_contact_line

        return format_gym_contact_line(
            self.public_contact_phone or self.contact_phone, self.location
        )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"DemoRequest({self.gym_name} - {self.status})"


class GymNotice(PlatformTenantAwareModel):
    """
    Notice board announcement posted by Owner or Manager (gym-scoped) or Super Admin (platform-wide).
    Visible to all gym members on Home and Notices views without creating per-member notification rows.
    Platform-wide announcements have gym=None, appear on every Owner's dashboard, and are never sent to Telegram.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=100)
    body = models.TextField(max_length=1000)
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="posted_notices",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def contact_line(self) -> str:
        from apps.tenants.utils import format_gym_contact_line

        return format_gym_contact_line(
            self.public_contact_phone or self.contact_phone, self.location
        )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Gym Notice"
        verbose_name_plural = "Gym Notices"

    def __str__(self):
        prefix = f"[{self.gym.name}]" if self.gym else "[Platform]"
        return f"{prefix} {self.title}"


class PlatformNotice(models.Model):
    """
    Super Admin announcements sent to targeted gym Owners.
    Completely separate from tenant-level GymNotice.
    Never broadcasts to Telegram.
    """

    AUDIENCE_ALL = "all"
    AUDIENCE_SELECTED = "selected"
    AUDIENCE_CHOICES = [
        (AUDIENCE_ALL, "All gyms"),
        (AUDIENCE_SELECTED, "Selected gyms"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=100)
    message = models.TextField(max_length=1000)
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="platform_notices_posted",
    )
    audience_type = models.CharField(
        max_length=20,
        choices=AUDIENCE_CHOICES,
        default=AUDIENCE_ALL,
    )
    target_gyms = models.ManyToManyField(
        GymTenant,
        blank=True,
        related_name="targeted_platform_notices",
    )
    show_until = models.DateField(null=True, blank=True)
    is_withdrawn = models.BooleanField(default=False)
    withdrawn_at = models.DateTimeField(null=True, blank=True)
    withdrawn_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="platform_notices_withdrawn",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def contact_line(self) -> str:
        from apps.tenants.utils import format_gym_contact_line

        return format_gym_contact_line(
            self.public_contact_phone or self.contact_phone, self.location
        )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Platform Notice"
        verbose_name_plural = "Platform Notices"

    def __str__(self):
        return f"{self.title} ({self.audience_type})"


class SupportRequest(models.Model):
    """
    Two-way support request thread between gym staff (Owner/Manager) and Super Admin.
    Tier-exempt, available on every tier.
    """

    TYPE_SYSTEM_PROBLEM = "system_problem"
    TYPE_QUESTION = "question"
    TYPE_FEATURE_REQUEST = "feature_request"
    TYPE_BILLING = "billing"
    TYPE_OTHER = "other"

    TYPE_CHOICES = [
        (TYPE_SYSTEM_PROBLEM, "Problem with the system"),
        (TYPE_QUESTION, "Question"),
        (TYPE_FEATURE_REQUEST, "Feature request"),
        (TYPE_BILLING, "Billing or subscription"),
        (TYPE_OTHER, "Other"),
    ]

    STATUS_OPEN = "open"
    STATUS_IN_PROGRESS = "in_progress"
    STATUS_RESOLVED = "resolved"

    STATUS_CHOICES = [
        (STATUS_OPEN, "Open"),
        (STATUS_IN_PROGRESS, "In Progress"),
        (STATUS_RESOLVED, "Resolved"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    gym = models.ForeignKey(
        GymTenant,
        on_delete=models.CASCADE,
        related_name="support_requests",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="support_requests_created",
    )
    request_type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    subject = models.CharField(max_length=100)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_OPEN,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Support Request"
        verbose_name_plural = "Support Requests"

    def __str__(self):
        return f"{self.subject} ({self.gym.name} - {self.status})"


class SupportMessage(models.Model):
    """
    Individual message in a support request thread.
    At most 20 messages per request thread.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    request = models.ForeignKey(
        SupportRequest,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="support_messages_sent",
    )
    sender_role = models.CharField(max_length=30)
    message = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "Support Message"
        verbose_name_plural = "Support Messages"

    def __str__(self):
        return f"Message by {self.sender.email} on {self.request.subject}"
