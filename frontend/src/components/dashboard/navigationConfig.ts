import type { GymCapabilities } from "../../api/auth";

export interface NavItem {
  label: string;
  path: string;
  capability?: keyof GymCapabilities;
  group?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  iconName:
    | "users"
    | "operations"
    | "finance"
    | "comms"
    | "settings"
    | "coaching"
    | "platform";
  items: NavItem[];
}

export interface RoleNavigationSpec {
  primaryItem?: NavItem;
  groups: NavGroup[];
  helpItems?: NavItem[];
  homePath: string;
}

const SETTINGS_ITEMS: NavItem[] = [
  { label: "Branding & Color", path: "/settings/branding" },
  { label: "Landing Page", path: "/settings/landing" },
  { label: "Operations & Alerts", path: "/settings/operations" },
  { label: "Payments & Banks", path: "/settings/payments" },
  { label: "Gym Details & Plan", path: "/settings/subscription" },
];

export const ROLE_NAVIGATION: Record<string, RoleNavigationSpec> = {
  owner: {
    homePath: "/dashboard",
    primaryItem: { label: "Overview", path: "/dashboard" },
    groups: [
      {
        id: "people",
        label: "Members & Staff",
        iconName: "users",
        items: [
          { label: "Members", path: "/members" },
          { label: "Staff", path: "/staff" },
          {
            label: "Trainers",
            path: "/trainers",
            capability: "has_trainer_module",
          },
          {
            label: "Assignments",
            path: "/assignments",
            capability: "has_trainer_module",
          },
          {
            label: "Freeze requests",
            path: "/freezes",
            capability: "has_freeze",
          },
        ],
      },
      {
        id: "operations",
        label: "Operations",
        iconName: "operations",
        items: [
          { label: "Check-in", path: "/check-in" },
          {
            label: "Classes",
            path: "/classes",
            capability: "has_group_classes",
          },
          { label: "Equipment", path: "/equipment" },
          { label: "Audit log", path: "/audit-log" },
        ],
      },
      {
        id: "finance",
        label: "Finance & Plans",
        iconName: "finance",
        items: [
          { label: "Payments", path: "/payments" },
          { label: "Receipt reviews", path: "/receipt-reviews" },
          { label: "Bank transfers", path: "/bank-transfers" },
          { label: "Plans", path: "/plans" },
          {
            label: "Expenses & Reports",
            path: "/expenses",
            capability: "has_expenses",
          },
        ],
      },
      {
        id: "comms",
        label: "Communications",
        iconName: "comms",
        items: [
          { label: "Notices", path: "/notices", capability: "has_notices" },
          { label: "FitGate messages", path: "/platform-messages" },
          { label: "Contact FitGate", path: "/support" },
        ],
      },
      {
        id: "settings",
        label: "Settings",
        iconName: "settings",
        items: SETTINGS_ITEMS,
      },
    ],
  },
  manager: {
    homePath: "/dashboard",
    primaryItem: { label: "Overview", path: "/dashboard" },
    groups: [
      {
        id: "people",
        label: "Members & Staff",
        iconName: "users",
        items: [
          { label: "Members", path: "/members" },
          { label: "Staff", path: "/staff" },
          {
            label: "Trainers",
            path: "/trainers",
            capability: "has_trainer_module",
          },
          {
            label: "Assignments",
            path: "/assignments",
            capability: "has_trainer_module",
          },
          {
            label: "Freeze requests",
            path: "/freezes",
            capability: "has_freeze",
          },
        ],
      },
      {
        id: "operations",
        label: "Operations",
        iconName: "operations",
        items: [
          { label: "Check-in", path: "/check-in" },
          {
            label: "Classes",
            path: "/classes",
            capability: "has_group_classes",
          },
          { label: "Equipment", path: "/equipment" },
          { label: "Audit log", path: "/audit-log" },
        ],
      },
      {
        id: "finance",
        label: "Finance & Plans",
        iconName: "finance",
        items: [
          { label: "Payments", path: "/payments" },
          { label: "Receipt reviews", path: "/receipt-reviews" },
          { label: "Plans", path: "/plans" },
          {
            label: "Expenses & Reports",
            path: "/expenses",
            capability: "has_expenses",
          },
        ],
      },
      {
        id: "comms",
        label: "Communications",
        iconName: "comms",
        items: [
          { label: "Notices", path: "/notices", capability: "has_notices" },
          { label: "Contact FitGate", path: "/support" },
        ],
      },
    ],
  },
  reception: {
    homePath: "/members",
    groups: [
      {
        id: "frontdesk",
        label: "Front Desk",
        iconName: "operations",
        items: [
          { label: "Members", path: "/members" },
          { label: "Check-in", path: "/check-in" },
          {
            label: "Classes",
            path: "/classes",
            capability: "has_group_classes",
          },
          { label: "Equipment", path: "/equipment" },
          { label: "Notices", path: "/notices", capability: "has_notices" },
        ],
      },
    ],
  },
  trainer: {
    homePath: "/dashboard",
    primaryItem: { label: "Overview", path: "/dashboard" },
    groups: [
      {
        id: "coaching",
        label: "Coaching",
        iconName: "coaching",
        items: [
          {
            label: "My classes",
            path: "/my-classes",
            capability: "has_group_classes",
          },
          {
            label: "My clients",
            path: "/my-clients",
            capability: "has_trainer_module",
          },
          {
            label: "Member measurements",
            path: "/measurements",
            capability: "has_trainer_module",
          },
        ],
      },
      {
        id: "facility",
        label: "Facility & Notices",
        iconName: "operations",
        items: [
          { label: "Equipment", path: "/equipment" },
          { label: "Notices", path: "/notices", capability: "has_notices" },
        ],
      },
    ],
  },
  member: {
    homePath: "/dashboard",
    primaryItem: { label: "Home", path: "/dashboard" },
    groups: [
      {
        id: "training",
        label: "Gym & Classes",
        iconName: "coaching",
        items: [
          {
            label: "Classes",
            path: "/classes",
            capability: "has_group_classes",
          },
          { label: "Equipment", path: "/equipment" },
          { label: "Notices", path: "/notices", capability: "has_notices" },
        ],
      },
      {
        id: "billing",
        label: "Membership & Billing",
        iconName: "finance",
        items: [
          { label: "My membership", path: "/membership" },
          {
            label: "Freeze request",
            path: "/freeze-request",
            capability: "has_freeze",
          },
          { label: "My payments", path: "/payments" },
        ],
      },
    ],
    helpItems: [{ label: "Profile", path: "/profile" }],
  },
  super_admin: {
    homePath: "/dashboard",
    primaryItem: { label: "Gyms", path: "/dashboard" },
    groups: [
      {
        id: "platform",
        label: "Platform Ops",
        iconName: "platform",
        items: [
          { label: "Demo requests", path: "/platform/demo-requests" },
          { label: "Audit log", path: "/platform/audit-log" },
        ],
      },
      {
        id: "platform-comms",
        label: "Communications",
        iconName: "comms",
        items: [
          { label: "Platform Notices", path: "/platform/notices" },
          { label: "Support requests", path: "/platform/support" },
        ],
      },
    ],
    helpItems: [{ label: "Profile", path: "/profile" }],
  },
};

export function isItemAllowedByCaps(
  item: NavItem,
  role: string,
  caps?: GymCapabilities | null,
  hasGroupClassesFallback?: boolean
): boolean {
  if (role === "super_admin") return true;
  if (caps) {
    if (item.capability && caps[item.capability] === false) {
      return false;
    }
    return true;
  }
  if (hasGroupClassesFallback === false) {
    if (item.path === "/classes" || item.path === "/my-classes") {
      return false;
    }
  }
  return true;
}

export function buildFilteredNavigation(
  role: string,
  caps?: GymCapabilities | null,
  hasGroupClassesFallback?: boolean
): {
  primaryItem?: NavItem;
  groups: NavGroup[];
  helpItems: NavItem[];
  flatItems: NavItem[];
  homePath: string;
} {
  const spec = ROLE_NAVIGATION[role] || ROLE_NAVIGATION.member;
  const groups = spec.groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        isItemAllowedByCaps(item, role, caps, hasGroupClassesFallback)
      ),
    }))
    .filter((group) => group.items.length > 0);

  const helpItems = (spec.helpItems || []).filter((item) =>
    isItemAllowedByCaps(item, role, caps, hasGroupClassesFallback)
  );

  const flatItems: NavItem[] = [
    ...(spec.primaryItem ? [spec.primaryItem] : []),
    ...groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label }))),
    ...helpItems,
  ];

  return {
    primaryItem: spec.primaryItem,
    groups,
    helpItems,
    flatItems,
    homePath: spec.homePath,
  };
}
