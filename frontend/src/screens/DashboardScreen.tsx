import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ReceiptReviewQueueSection } from "../components/payments/ReceiptReviewQueueSection";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { NotificationCenter } from "../components/ui/NotificationCenter";
import { SectionErrorBoundary } from "../components/ui/SectionErrorBoundary";
import { getPublicGymEntry } from "../api/gyms";
import {
  GymManagementSection,
  type GymPrefillData,
} from "../components/superadmin/GymManagementSection";
import { DemoRequestSection } from "../components/superadmin/DemoRequestSection";
import { FirstRunChecklistCard } from "../components/owner/FirstRunChecklistCard";
import {
  GymBrandingSection,
  type GymSettingsSectionTab,
} from "../components/owner/GymBrandingSection";
import { StaffManagementSection } from "../components/owner/StaffManagementSection";
import { MembershipPlansSection } from "../components/owner/MembershipPlansSection";
import { PaymentGatewaySection } from "../components/owner/PaymentGatewaySection";
import { GymPaymentsSection } from "../components/staff/GymPaymentsSection";
import { GymFreezesSection } from "../components/staff/GymFreezesSection";
import { MemberFreezeSection } from "../components/member/MemberFreezeSection";
import { MemberManagementSection } from "../components/dashboard/MemberManagementSection";
import { MemberSelfSection } from "../components/dashboard/MemberSelfSection";
import { MemberPaymentCompleteSection } from "../components/member/MemberPaymentCompleteSection";
import { TrainerMeasurementsSection } from "../components/trainer/TrainerMeasurementsSection";
import { TrainersManagementSection } from "../components/owner/TrainersManagementSection";
import { AssignmentsSection } from "../components/owner/AssignmentsSection";
import { MyClientsSection } from "../components/trainer/MyClientsSection";
import {
  getMyClients,
  getTrainerProfileMe,
  type Trainer,
  type TrainerMyClient,
} from "../api/trainers";
import { AuthenticatedImage } from "../components/ui/AuthenticatedImage";
import { AuditLogSection } from "../components/dashboard/AuditLogSection";
import { AttendanceScannerSection } from "../components/attendance/AttendanceScannerSection";
import { EquipmentSection } from "../components/equipment/EquipmentSection";
import { AnalyticsOverviewSection } from "../components/analytics/AnalyticsOverviewSection";
import { NoticeBoardSection } from "../components/notices/NoticeBoardSection";
import { PlatformNoticesSection } from "../components/superadmin/PlatformNoticesSection";
import { PlatformSupportSection } from "../components/superadmin/PlatformSupportSection";
import { ContactFitGateSection } from "../components/support/ContactFitGateSection";
import { FitGateMessagesSection } from "../components/owner/FitGateMessagesSection";
import { OwnerPlatformMessagesCard } from "../components/owner/OwnerPlatformMessagesCard";
import { ExpensesSection } from "../components/expenses/ExpensesSection";
import { ClassScheduleSection } from "../components/classes/ClassScheduleSection";
import { SidebarNav } from "../components/dashboard/SidebarNav";
import { buildFilteredNavigation } from "../components/dashboard/navigationConfig";
import { ProfileScreen } from "./ProfileScreen";
import {
  ACCENT_COLOR_STORAGE_KEY,
  DASHBOARD_ACCENT_PRESETS,
  darkenHexColor,
  getContrastForeground,
  getSafeAccentColor,
  getStoredThemeMode,
  isValidHexColor,
  saveThemeMode,
  type ThemeMode,
} from "../utils/theme";
import {
  ChevronDown,
  LogOut,
  MessageSquare,
  Moon,
  Palette,
  Search,
  Settings,
  Sun,
  UserCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useOptionalTheme } from "../context/ThemeContext";
import { getTenantFromHostname } from "../utils/tenant";

const SETTINGS_SUBTABS: Array<{
  id: GymSettingsSectionTab | "payments";
  label: string;
  path: string;
}> = [
  { id: "branding", label: "Branding & Color", path: "/settings/branding" },
  { id: "landing", label: "Landing Page", path: "/settings/landing" },
  {
    id: "operations",
    label: "Operations & Alerts",
    path: "/settings/operations",
  },
  { id: "payments", label: "Payments & Banks", path: "/settings/payments" },
  {
    id: "subscription",
    label: "Gym Details & Plan",
    path: "/settings/subscription",
  },
];

export const DashboardScreen: React.FC = () => {
  const { user, dashboardConfig, capabilities, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const tenant = getTenantFromHostname();

  const [checklistKey, setChecklistKey] = useState(0);
  const [trainerWorkload, setTrainerWorkload] = useState<Trainer | null>(null);
  const [trainerClients, setTrainerClients] = useState<TrainerMyClient[]>([]);
  const [showMoreMobile, setShowMoreMobile] = useState(false);
  const [prefillGymData, setPrefillGymData] = useState<GymPrefillData | null>(
    null
  );
  const [gymBranding, setGymBranding] = useState<{
    name?: string;
    logo?: string | null;
    brand_color?: string | null;
    has_group_classes?: boolean;
  } | null>(null);

  const { theme: ctxTheme, setTheme: setCtxTheme } = useOptionalTheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(getStoredThemeMode);
  const prevCtxThemeRef = useRef(ctxTheme);
  useEffect(() => {
    if (ctxTheme !== prevCtxThemeRef.current) {
      prevCtxThemeRef.current = ctxTheme;
      setThemeMode(ctxTheme);
    }
  }, [ctxTheme]);
  const [accentColor, setAccentColor] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(ACCENT_COLOR_STORAGE_KEY);
      if (isValidHexColor(saved)) return saved.toUpperCase();
    } catch {
      // Storage unavailable
    }
    return getSafeAccentColor(
      (dashboardConfig as { branding?: { brand_color?: string } } | null)
        ?.branding?.brand_color
    );
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const colorMenuRef = useRef<HTMLDivElement>(null);

  const role = user?.role || "member";
  const caps = capabilities || dashboardConfig?.capabilities;

  const {
    primaryItem,
    groups: navGroups,
    helpItems,
    flatItems: userRoleNav,
    homePath,
  } = useMemo(
    () => buildFilteredNavigation(role, caps, gymBranding?.has_group_classes),
    [role, caps, gymBranding?.has_group_classes]
  );

  const safeBrandColor = getSafeAccentColor(
    gymBranding?.brand_color ||
      (dashboardConfig as { branding?: { brand_color?: string } } | null)
        ?.branding?.brand_color
  );

  const accentPresets = useMemo(() => {
    const list = [...DASHBOARD_ACCENT_PRESETS];
    if (
      safeBrandColor &&
      !list.some((p) => p.hex.toLowerCase() === safeBrandColor.toLowerCase())
    ) {
      list.unshift({ name: "Gym Brand", hex: safeBrandColor });
    }
    return list;
  }, [safeBrandColor]);

  // Sync accent color from saved gym branding if no manual override exists
  useEffect(() => {
    const serverColor = gymBranding?.brand_color;
    if (!isValidHexColor(serverColor)) return;
    try {
      const saved = localStorage.getItem(ACCENT_COLOR_STORAGE_KEY);
      if (!saved) {
        setAccentColor(serverColor.toUpperCase());
      }
    } catch {
      setAccentColor(serverColor.toUpperCase());
    }
  }, [gymBranding?.brand_color]);

  // Close header dropdowns on outside click
  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
      if (
        colorMenuRef.current &&
        !colorMenuRef.current.contains(event.target as Node)
      ) {
        setColorMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleToggleTheme = () => {
    setThemeMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      saveThemeMode(next);
      setCtxTheme(next);
      return next;
    });
  };

  const handleSelectAccent = (hex: string) => {
    const normalized = getSafeAccentColor(hex);
    setAccentColor(normalized);
    try {
      localStorage.setItem(ACCENT_COLOR_STORAGE_KEY, normalized);
    } catch {
      // Storage unavailable
    }
  };

  const currentPath = location.pathname.replace(/\/+$/, "") || "/dashboard";

  // Role permissions routing check: send to own home page if unauthorized
  useEffect(() => {
    if (!user) return;
    const allowedPaths = userRoleNav.map((item) => item.path);
    allowedPaths.push("/profile");
    if (role === "owner") {
      allowedPaths.push("/settings");
    }
    if (role === "super_admin") {
      allowedPaths.push("/platform/gyms");
      allowedPaths.push("/settings");
    }

    const isAllowed = allowedPaths.some(
      (p) =>
        currentPath === p ||
        (p !== "/dashboard" && currentPath.startsWith(p + "/"))
    );

    if (!isAllowed) {
      navigate(homePath || "/dashboard", { replace: true });
    }
  }, [currentPath, role, user, userRoleNav, homePath, navigate]);

  useEffect(() => {
    if (role === "trainer" && capabilities?.has_trainer_module !== false) {
      getTrainerProfileMe()
        .then((t) => setTrainerWorkload(t))
        .catch(() => {});
      getMyClients()
        .then((c) => setTrainerClients(c))
        .catch(() => {});
    }
  }, [role, capabilities?.has_trainer_module]);

  useEffect(() => {
    if (!tenant) return;
    let isMounted = true;
    getPublicGymEntry(tenant)
      .then((res) => {
        if (isMounted && res) {
          setGymBranding({
            name: res.name,
            logo: res.logo,
            brand_color: res.brand_color,
            has_group_classes: res.has_group_classes,
          });
        }
      })
      .catch(() => {
        // Ignore fallback
      });
    return () => {
      isMounted = false;
    };
  }, [tenant, checklistKey]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return userRoleNav
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          (item.group && item.group.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, userRoleNav]);

  const widgets = dashboardConfig?.widgets || [
    { id: "overview", title: "General Overview" },
  ];

  // Mobile navigation partitioning: at most 5 items (first 4 + More, or all if <= 5)
  const isMobileMoreNeeded = userRoleNav.length > 5;
  const mobileVisibleNav = isMobileMoreNeeded
    ? userRoleNav.slice(0, 4)
    : userRoleNav;
  const mobileMoreNav = isMobileMoreNeeded ? userRoleNav.slice(4) : [];

  const renderSettingsPage = () => {
    let activeTab: GymSettingsSectionTab | "payments" = "branding";
    if (currentPath.startsWith("/settings/landing")) activeTab = "landing";
    else if (currentPath.startsWith("/settings/operations"))
      activeTab = "operations";
    else if (currentPath.startsWith("/settings/payments"))
      activeTab = "payments";
    else if (currentPath.startsWith("/settings/subscription"))
      activeTab = "subscription";

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          {SETTINGS_SUBTABS.map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition min-h-[38px] inline-flex items-center ${
                  isTabActive
                    ? "bg-primary text-[var(--on-primary,#FFFFFF)] shadow-xs"
                    : "bg-surface border border-border text-text-muted hover:text-text hover:bg-surface-2"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        {activeTab === "payments" ? (
          <SectionErrorBoundary title="Payment Gateway">
            <PaymentGatewaySection
              onUpdated={() => setChecklistKey((k) => k + 1)}
            />
          </SectionErrorBoundary>
        ) : (
          <SectionErrorBoundary title="Gym Settings">
            <GymBrandingSection
              section={activeTab}
              onUpdated={() => setChecklistKey((k) => k + 1)}
              onAccentColorApplied={handleSelectAccent}
            />
          </SectionErrorBoundary>
        )}
      </div>
    );
  };

  // Determine current page render
  const renderCurrentPage = () => {
    if (
      currentPath === "/membership/payment-complete" ||
      currentPath.startsWith("/membership/payment-complete")
    ) {
      return (
        <SectionErrorBoundary title="Payment Status">
          <MemberPaymentCompleteSection />
        </SectionErrorBoundary>
      );
    }

    if (
      currentPath === "/membership" ||
      currentPath.startsWith("/membership/")
    ) {
      return (
        <SectionErrorBoundary title="My Membership">
          <MemberSelfSection view="membership" />
        </SectionErrorBoundary>
      );
    }

    if (currentPath === "/members" || currentPath.startsWith("/members/")) {
      return (
        <SectionErrorBoundary title="Members">
          <MemberManagementSection
            userRole={role}
            onMemberRegistered={() => setChecklistKey((k) => k + 1)}
          />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/check-in")) {
      return (
        <SectionErrorBoundary title="Check-in">
          <AttendanceScannerSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/payments")) {
      if (role === "member") {
        return (
          <SectionErrorBoundary title="My Payments">
            <MemberSelfSection view="payments" />
          </SectionErrorBoundary>
        );
      }
      return (
        <SectionErrorBoundary title="Payments">
          <GymPaymentsSection defaultTab="payments" />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/bank-transfers")) {
      return (
        <SectionErrorBoundary title="Bank Transfers">
          <GymPaymentsSection defaultTab="unreconciled" />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/plans")) {
      return (
        <SectionErrorBoundary title="Membership Plans">
          <MembershipPlansSection
            onPlansUpdated={() => setChecklistKey((k) => k + 1)}
          />
        </SectionErrorBoundary>
      );
    }

    if (
      currentPath === "/freeze-request" ||
      currentPath.startsWith("/freeze-request/") ||
      currentPath === "/freeze" ||
      currentPath.startsWith("/freeze/") ||
      (role === "member" && currentPath.startsWith("/freezes"))
    ) {
      return (
        <SectionErrorBoundary title="Freeze Request">
          <MemberFreezeSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/freezes")) {
      return (
        <SectionErrorBoundary title="Freeze Requests">
          <GymFreezesSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/trainers")) {
      return (
        <SectionErrorBoundary title="Trainers">
          <TrainersManagementSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/assignments")) {
      return (
        <SectionErrorBoundary title="Trainer Assignments">
          <AssignmentsSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/staff")) {
      return (
        <SectionErrorBoundary title="Staff Management">
          <StaffManagementSection
            onStaffUpdated={() => setChecklistKey((k) => k + 1)}
          />
        </SectionErrorBoundary>
      );
    }

    if (
      currentPath.startsWith("/audit-log") ||
      currentPath.startsWith("/platform/audit-log")
    ) {
      return (
        <SectionErrorBoundary title="Audit Log">
          <AuditLogSection
            userRole={role}
            isPlatform={role === "super_admin"}
          />
        </SectionErrorBoundary>
      );
    }

    if (currentPath === "/settings" || currentPath.startsWith("/settings/")) {
      return renderSettingsPage();
    }

    if (currentPath === "/profile" || currentPath.startsWith("/profile/")) {
      return (
        <SectionErrorBoundary title="Account Settings">
          <ProfileScreen embedded={true} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/my-clients")) {
      return (
        <SectionErrorBoundary title="My Clients">
          <MyClientsSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/measurements")) {
      return (
        <SectionErrorBoundary title="Trainer Measurements">
          <TrainerMeasurementsSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/notices")) {
      return (
        <SectionErrorBoundary title="Notice Board">
          <NoticeBoardSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/equipment")) {
      return (
        <SectionErrorBoundary title="Gym Equipment">
          <EquipmentSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/expenses")) {
      return (
        <SectionErrorBoundary title="Expenses & Reports">
          <ExpensesSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/classes")) {
      return (
        <SectionErrorBoundary title="Group Classes">
          <ClassScheduleSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/receipt-reviews")) {
      return (
        <SectionErrorBoundary title="Bank Receipt Reviews">
          <ReceiptReviewQueueSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/my-classes")) {
      return (
        <SectionErrorBoundary title="My Classes">
          <ClassScheduleSection userRole={role} />
        </SectionErrorBoundary>
      );
    }

    if (currentPath === "/platform/notices" && role === "super_admin") {
      return (
        <SectionErrorBoundary title="Platform Notices">
          <PlatformNoticesSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/platform/support") && role === "super_admin") {
      return (
        <SectionErrorBoundary title="Support Requests">
          <PlatformSupportSection />
        </SectionErrorBoundary>
      );
    }

    if (
      currentPath.startsWith("/support") &&
      (role === "owner" || role === "manager")
    ) {
      return (
        <SectionErrorBoundary title="Contact FitGate">
          <ContactFitGateSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/platform-messages") && role === "owner") {
      return (
        <SectionErrorBoundary title="FitGate Messages">
          <FitGateMessagesSection />
        </SectionErrorBoundary>
      );
    }

    if (currentPath.startsWith("/platform/demo-requests")) {
      return (
        <SectionErrorBoundary title="Demo Requests">
          <DemoRequestSection
            onConvertToGym={(data) => {
              setPrefillGymData(data);
              navigate("/dashboard");
            }}
          />
        </SectionErrorBoundary>
      );
    }

    if (role === "super_admin") {
      return (
        <SectionErrorBoundary title="Gyms">
          <GymManagementSection
            prefillData={prefillGymData}
            onClearPrefill={() => setPrefillGymData(null)}
          />
        </SectionErrorBoundary>
      );
    }

    if (role === "member") {
      return (
        <SectionErrorBoundary title="Member Home">
          <MemberSelfSection view="home" />
        </SectionErrorBoundary>
      );
    }

    // Owner, Manager, Trainer Overview
    return (
      <div className="space-y-6">
        {role === "owner" && (
          <>
            <SectionErrorBoundary title="FitGate Messages">
              <OwnerPlatformMessagesCard />
            </SectionErrorBoundary>
            <SectionErrorBoundary title="First-run Checklist">
              <FirstRunChecklistCard
                key={checklistKey}
                onOpenBranding={() => navigate("/settings/branding")}
                onOpenStaff={() => navigate("/staff")}
              />
            </SectionErrorBoundary>
          </>
        )}

        {role === "trainer" ? (
          capabilities && !capabilities.has_trainer_module ? (
            <Card className="bg-surface border-border p-8 text-center space-y-3">
              <h2 className="text-xl font-bold text-text">
                Trainer Module Not Enabled
              </h2>
              <p className="text-sm text-text-muted max-w-md mx-auto">
                The trainer module is not enabled for your gym. Please contact
                your gym administrator or owner for more information.
              </p>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-border pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-text">
                    Trainer Overview
                  </h2>
                  <p className="text-xs text-text-muted">
                    Your live client workload and measurement tracking overview.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => navigate("/measurements")}
                  >
                    Member measurements
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => navigate("/my-clients")}
                  >
                    My clients
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="bg-surface border-border p-5 space-y-1">
                  <span className="text-xs text-text-muted block">
                    Client Workload
                  </span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold text-text">
                      {trainerWorkload
                        ? `${trainerWorkload.client_count} of ${trainerWorkload.max_clients}`
                        : `${trainerClients.length} clients`}
                    </span>
                    {trainerWorkload &&
                    trainerWorkload.client_count >=
                      trainerWorkload.max_clients ? (
                      <Badge variant="warning">At Capacity</Badge>
                    ) : (
                      <Badge variant="success">Capacity Available</Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-text-muted mt-1">
                    Active client assignments
                  </p>
                </Card>

                <Card className="bg-surface border-border p-5 space-y-1">
                  <span className="text-xs text-text-muted block">
                    No Measurements Recorded
                  </span>
                  <span className="text-2xl font-bold text-amber-500">
                    {trainerClients.filter((c) => !c.has_measurements).length}
                  </span>
                  <p className="text-[11px] text-text-muted mt-1">
                    Assigned clients needing initial intake measurements
                  </p>
                </Card>

                <Card className="bg-surface border-border p-5 space-y-1">
                  <span className="text-xs text-text-muted block">
                    Measured Clients
                  </span>
                  <span className="text-2xl font-bold text-primary">
                    {trainerClients.filter((c) => c.has_measurements).length}
                  </span>
                  <p className="text-[11px] text-text-muted mt-1">
                    Clients with body composition history
                  </p>
                </Card>
              </div>

              {(() => {
                const clientsWithoutPlan = trainerClients.filter(
                  (c) => !c.has_approved_plan_this_week
                );
                return (
                  <Card className="bg-surface border-border p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-text uppercase tracking-wider">
                            Clients with no approved plan this week
                          </h3>
                          <Badge
                            variant={
                              clientsWithoutPlan.length > 0
                                ? "warning"
                                : "success"
                            }
                          >
                            {clientsWithoutPlan.length}
                          </Badge>
                        </div>
                        <p className="text-xs text-text-muted mt-0.5">
                          Assigned clients needing review or plan generation for
                          the current week.
                        </p>
                      </div>
                    </div>

                    {clientsWithoutPlan.length === 0 ? (
                      <div className="text-center py-6 text-text-muted text-xs">
                        All assigned clients have an approved workout plan for
                        this week.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="border-b border-border text-text-muted">
                              <th className="py-2 px-3 font-semibold">
                                Client
                              </th>
                              <th className="py-2 px-3 font-semibold">
                                Status
                              </th>
                              <th className="py-2 px-3 font-semibold text-right">
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/50">
                            {clientsWithoutPlan.map((c) => (
                              <tr
                                key={c.assignment_id}
                                className="hover:bg-surface-2/40 cursor-pointer"
                                onClick={() =>
                                  navigate(
                                    `/measurements?memberId=${c.member_id}&tab=training_plans`
                                  )
                                }
                              >
                                <td className="py-2.5 px-3 font-medium text-text">
                                  <div className="flex items-center gap-2.5">
                                    {c.photo_url ? (
                                      <AuthenticatedImage
                                        src={c.photo_url}
                                        alt={c.member_name}
                                        className="w-7 h-7 rounded-full object-cover border border-border shrink-0"
                                      />
                                    ) : (
                                      <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-[10px] border border-border shrink-0">
                                        {c.member_name
                                          .slice(0, 2)
                                          .toUpperCase()}
                                      </div>
                                    )}
                                    <span>{c.member_name}</span>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3">
                                  {c.plan_status_this_week ===
                                  "pending_review" ? (
                                    <Badge variant="warning">
                                      Draft waiting for your review
                                    </Badge>
                                  ) : (
                                    <Badge variant="neutral">
                                      No draft yet
                                    </Badge>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-right">
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(
                                        `/measurements?memberId=${c.member_id}&tab=training_plans`
                                      );
                                    }}
                                    className="text-xs"
                                  >
                                    Open Plan &rarr;
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>
                );
              })()}

              <Card className="bg-surface border-border p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-text uppercase tracking-wider">
                      Newest Assigned Clients
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5">
                      Your 5 most recently assigned members
                    </p>
                  </div>
                  {trainerClients.length > 5 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate("/my-clients")}
                      className="text-xs text-primary"
                    >
                      View all ({trainerClients.length}) &rarr;
                    </Button>
                  )}
                </div>

                {trainerClients.length === 0 ? (
                  <div className="text-center py-8 text-text-muted text-xs">
                    You do not have any assigned clients at this time.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border text-text-muted">
                          <th className="py-2 px-3 font-semibold">Client</th>
                          <th className="py-2 px-3 font-semibold">Phone</th>
                          <th className="py-2 px-3 font-semibold">
                            Membership Plan
                          </th>
                          <th className="py-2 px-3 font-semibold">
                            Assigned Date
                          </th>
                          <th className="py-2 px-3 font-semibold">
                            Measurements
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {trainerClients.slice(0, 5).map((c) => (
                          <tr
                            key={c.assignment_id}
                            className="hover:bg-surface-2/40"
                          >
                            <td className="py-2.5 px-3 font-medium text-text">
                              <div className="flex items-center gap-2.5">
                                {c.photo_url ? (
                                  <AuthenticatedImage
                                    src={c.photo_url}
                                    alt={c.member_name}
                                    className="w-7 h-7 rounded-full object-cover border border-border shrink-0"
                                  />
                                ) : (
                                  <div className="w-7 h-7 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center text-[10px] border border-border shrink-0">
                                    {c.member_name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                                <span>{c.member_name}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-text-muted">
                              {c.member_phone}
                            </td>
                            <td className="py-2.5 px-3 text-text">
                              {c.plan_name}
                            </td>
                            <td className="py-2.5 px-3 text-text-muted">
                              {new Date(c.assigned_at).toLocaleDateString()}
                            </td>
                            <td className="py-2.5 px-3">
                              {c.has_measurements ? (
                                <Badge variant="success">Recorded</Badge>
                              ) : (
                                <Badge variant="warning">No measurements</Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )
        ) : role === "owner" || role === "manager" ? (
          <SectionErrorBoundary title="Operational Analytics">
            <AnalyticsOverviewSection
              onUpgradeClick={() => navigate("/settings/subscription")}
            />
          </SectionErrorBoundary>
        ) : (
          <div>
            <h2 className="text-lg font-semibold text-text mb-4">
              Operational Overview
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {widgets.map((widget) => (
                <Card
                  key={widget.id}
                  className="bg-surface hover:border-border/80 transition-shadow p-5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-sm text-text">
                      {widget.title}
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  <p className="text-xs text-text-muted">
                    Live operational tracking
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const displayUserName =
    user?.full_name || user?.email?.split("@")[0] || "User";

  const activeNavLabel =
    currentPath === "/profile" || currentPath.startsWith("/profile/")
      ? "Profile"
      : userRoleNav.find(
          (n) =>
            currentPath === n.path ||
            (n.path !== "/dashboard" && currentPath.startsWith(n.path + "/"))
        )?.label || "Overview";

  return (
    <div
      className={`${
        themeMode === "dark" ? "dark theme-dark" : ""
      } min-h-screen bg-bg text-text flex flex-col md:flex-row pb-20 md:pb-0 w-full font-sans`}
      style={{
        ["--brand-accent" as string]: accentColor,
        ["--brand-accent-hover" as string]: darkenHexColor(accentColor),
        ["--brand-on-primary" as string]: getContrastForeground(accentColor),
        ["--primary-fg" as string]: getContrastForeground(accentColor),
      }}
    >
      <SidebarNav
        role={role}
        tenant={tenant}
        gymBranding={gymBranding}
        accentColor={accentColor}
        currentPath={currentPath}
        primaryItem={primaryItem}
        groups={navGroups}
        helpItems={helpItems}
        userName={displayUserName}
        onLogout={handleLogout}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 w-full bg-bg">
        {/* Top Header Bar (Deskboard style: Greeting, Search, Theme & Accent, Messages, Notifications, User) */}
        <header className="border-b border-border bg-surface/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3 sticky top-0 z-30 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-text truncate">
              Welcome Back, {displayUserName}
            </h1>
            <div className="flex items-center gap-2 text-xs text-text-muted truncate">
              <span>
                {gymBranding?.name ||
                  (role === "super_admin" ? "FitGate Platform" : "Gym Portal")}
              </span>
              <span>/</span>
              <span className="font-semibold text-text">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Functional Quick Jump Search */}
            <div className="relative hidden lg:block">
              <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3 py-1.5 text-xs text-text">
                <Search className="w-3.5 h-3.5 text-text-muted shrink-0" />
                <input
                  type="text"
                  aria-label="Quick navigation search"
                  placeholder="Search pages..."
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchMatches.length > 0) {
                      navigate(searchMatches[0].path);
                      setSearchQuery("");
                      setSearchFocused(false);
                    }
                  }}
                  className="bg-transparent border-none outline-none text-xs text-text placeholder-text-muted w-32 focus:w-48 transition-all"
                />
              </div>

              {searchFocused && searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-surface border border-border rounded-xl shadow-lg py-1 z-50">
                  {searchMatches.map((match) => (
                    <button
                      key={match.path}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        navigate(match.path);
                        setSearchQuery("");
                        setSearchFocused(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-surface-2 flex items-center justify-between gap-2"
                    >
                      <span className="font-medium text-text">
                        {match.label}
                      </span>
                      {match.group && (
                        <span className="text-[10px] text-text-muted">
                          {match.group}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Preferred Accent Color Picker (preserves per-gym / live color customization) */}
            <div className="relative" ref={colorMenuRef}>
              <button
                type="button"
                aria-label="Choose preferred accent color"
                title="Preferred Color"
                onClick={() => setColorMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-2 border border-border hover:bg-border/40 transition min-h-[38px]"
              >
                <Palette className="w-3.5 h-3.5 text-text-muted" />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
              </button>

              {colorMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-2xl shadow-xl p-3 z-50 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Preferred Accent Color
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {accentPresets.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        title={preset.name}
                        onClick={() => {
                          handleSelectAccent(preset.hex);
                          setColorMenuOpen(false);
                        }}
                        className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                          accentColor.toUpperCase() === preset.hex.toUpperCase()
                            ? "ring-2 ring-ring ring-offset-2 ring-offset-surface"
                            : "border-black/20"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                themeMode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                themeMode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text transition"
            >
              {themeMode === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Support / Messages Shortcut */}
            {(role === "owner" ||
              role === "manager" ||
              role === "super_admin") && (
              <button
                type="button"
                aria-label="Support messages"
                title={
                  role === "super_admin"
                    ? "Support requests"
                    : "Contact FitGate"
                }
                onClick={() =>
                  navigate(
                    role === "super_admin" ? "/platform/support" : "/support"
                  )
                }
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-surface-2 border border-border text-text-muted hover:text-text transition"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            )}

            <NotificationCenter />

            {/* User Profile Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl bg-surface-2 border border-border hover:bg-border/40 transition min-h-[38px]"
              >
                <span
                  className="w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: accentColor,
                    color: "var(--brand-on-primary, #FFFFFF)",
                  }}
                >
                  {displayUserName.slice(0, 2).toUpperCase()}
                </span>
                <div className="hidden sm:block text-left leading-tight">
                  <span className="text-xs font-semibold text-text block max-w-[110px] truncate">
                    {displayUserName}
                  </span>
                  <span className="text-[10px] text-text-muted capitalize block">
                    {role.replace("_", " ")}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-surface border border-border rounded-2xl shadow-xl py-1.5 z-50">
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-text hover:bg-surface-2"
                  >
                    <UserCircle className="w-4 h-4 text-text-muted" />
                    <span>Profile</span>
                  </Link>
                  {role === "owner" && (
                    <Link
                      to="/settings/branding"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-text hover:bg-surface-2"
                    >
                      <Settings className="w-4 h-4 text-text-muted" />
                      <span>Gym Settings</span>
                    </Link>
                  )}
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-danger hover:bg-danger/10"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto w-full min-w-0 max-w-full">
          {renderCurrentPage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation (at most 5 items per DESIGN.md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-40 flex items-center justify-around py-1 px-1">
        {mobileVisibleNav.map((item, idx) => {
          const isActive =
            item.path === "/dashboard"
              ? currentPath === "/dashboard"
              : currentPath === item.path ||
                currentPath.startsWith(item.path + "/");

          return (
            <Link
              key={idx}
              to={item.path}
              className={`flex flex-col items-center justify-center text-xs px-2 py-1 min-h-[44px] min-w-[44px] transition-colors ${
                isActive
                  ? "text-primary font-bold"
                  : "text-text-muted hover:text-text"
              }`}
            >
              <span className="font-medium text-center truncate max-w-[70px]">
                {item.label}
              </span>
            </Link>
          );
        })}

        {isMobileMoreNeeded && (
          <button
            type="button"
            onClick={() => setShowMoreMobile((prev) => !prev)}
            className={`flex flex-col items-center justify-center text-xs px-2 py-1 min-h-[44px] min-w-[44px] transition-colors ${
              showMoreMobile
                ? "text-primary font-bold"
                : "text-text-muted hover:text-text"
            }`}
          >
            <span className="text-base leading-none">•••</span>
            <span className="text-[10px] mt-0.5">More</span>
          </button>
        )}
      </nav>

      {/* Mobile "More" Drawer / Popover Menu */}
      {showMoreMobile && isMobileMoreNeeded && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end"
          onClick={() => setShowMoreMobile(false)}
        >
          <div
            className="bg-surface border-t border-border p-4 rounded-t-xl space-y-2 max-h-[75vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                More Options
              </span>
              <button
                type="button"
                onClick={() => setShowMoreMobile(false)}
                className="text-text-muted hover:text-text font-bold text-lg px-2"
              >
                &times;
              </button>
            </div>
            <div className="space-y-1 pt-1">
              {mobileMoreNav.map((item, idx) => {
                const isActive =
                  currentPath === item.path ||
                  currentPath.startsWith(item.path + "/");
                return (
                  <Link
                    key={idx}
                    to={item.path}
                    onClick={() => setShowMoreMobile(false)}
                    className={`flex items-center justify-between px-4 py-3 text-sm rounded-lg min-h-[44px] ${
                      isActive
                        ? "bg-primary text-[var(--on-primary,#FFFFFF)] font-semibold"
                        : "text-text hover:bg-surface-2"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.group && (
                      <span className="text-[10px] opacity-75">
                        {item.group}
                      </span>
                    )}
                  </Link>
                );
              })}
              <div className="pt-2 border-t border-border">
                <Link
                  to="/profile"
                  onClick={() => setShowMoreMobile(false)}
                  className="flex items-center px-4 py-3 text-sm rounded-lg text-text hover:bg-surface-2 min-h-[44px]"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMobile(false);
                    handleLogout();
                  }}
                  className="w-full text-left flex items-center px-4 py-3 text-sm rounded-lg text-danger hover:bg-danger/10 min-h-[44px]"
                >
                  Log out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
