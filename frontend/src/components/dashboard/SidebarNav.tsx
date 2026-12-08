import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  Wrench,
} from "lucide-react";
import type { NavGroup, NavItem } from "./navigationConfig";

interface SidebarNavProps {
  role: string;
  tenant: string | null;
  gymBranding?: {
    name?: string;
    logo?: string | null;
  } | null;
  accentColor: string;
  currentPath: string;
  primaryItem?: NavItem;
  groups: NavGroup[];
  helpItems: NavItem[];
  userName: string;
  onLogout: () => void;
}

const GROUP_ICONS: Record<
  NavGroup["iconName"],
  React.FC<{ className?: string; style?: React.CSSProperties }>
> = {
  users: Users,
  operations: Wrench,
  finance: CreditCard,
  comms: MessageSquare,
  settings: Settings,
  coaching: Dumbbell,
  platform: ShieldCheck,
};

function isPathActive(itemPath: string, currentPath: string): boolean {
  if (itemPath === "/dashboard") return currentPath === "/dashboard";
  if (itemPath === "/settings/branding" && currentPath === "/settings") {
    return true;
  }
  return currentPath === itemPath || currentPath.startsWith(itemPath + "/");
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  role,
  tenant,
  gymBranding,
  accentColor,
  currentPath,
  primaryItem,
  groups,
  helpItems,
  onLogout,
}) => {
  const [minimized, setMinimized] = useState(false);

  // Track which dropdown groups are expanded; auto-open active group
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    let anyMatched = false;
    for (const g of groups) {
      const hasActive = g.items.some((item) =>
        isPathActive(item.path, currentPath)
      );
      if (hasActive) {
        initial[g.id] = true;
        anyMatched = true;
      }
    }
    if (!anyMatched && groups.length === 1) {
      initial[groups[0].id] = true;
    }
    return initial;
  });

  useEffect(() => {
    const activeGroup = groups.find((g) =>
      g.items.some((item) => isPathActive(item.path, currentPath))
    );
    if (activeGroup) {
      setOpenGroups((prev) =>
        prev[activeGroup.id] ? prev : { ...prev, [activeGroup.id]: true }
      );
    }
  }, [currentPath, groups]);

  const toggleGroup = (groupId: string) => {
    if (minimized) {
      setMinimized(false);
      setOpenGroups((prev) => ({ ...prev, [groupId]: true }));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <aside
      className={`hidden md:flex flex-col bg-[#121622] text-slate-200 border-r border-slate-800/80 shrink-0 min-h-screen sticky top-0 h-screen justify-between transition-all duration-200 z-20 ${
        minimized ? "w-20 px-2.5 py-4" : "w-64 px-4 py-5"
      }`}
    >
      <div className="space-y-4 overflow-y-auto overflow-x-hidden pr-0.5 flex-1">
        {/* Brand Block */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          {role === "super_admin" ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 shadow-md"
                style={{
                  backgroundColor: accentColor,
                  color: "var(--on-primary, #FFFFFF)",
                }}
              >
                <Building2 className="w-5 h-5" />
              </div>
              {!minimized && (
                <div className="min-w-0">
                  <span className="font-bold text-base tracking-tight text-white block truncate">
                    FitGate
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate">
                    Platform Governance
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              {gymBranding?.logo ? (
                <img
                  src={gymBranding.logo}
                  alt={`${gymBranding.name || tenant || "Gym"} logo`}
                  className="w-9 h-9 rounded-xl object-cover border border-white/10 shrink-0"
                />
              ) : (
                <div
                  className="w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 shadow-md"
                  style={{
                    backgroundColor: accentColor,
                    color: "var(--on-primary, #FFFFFF)",
                  }}
                >
                  {(gymBranding?.name || tenant || "FG")
                    .charAt(0)
                    .toUpperCase()}
                </div>
              )}
              {!minimized && (
                <div className="min-w-0">
                  <span className="font-bold text-sm tracking-tight text-white block truncate">
                    {gymBranding?.name || "FitGate"}
                  </span>
                  <span className="text-[11px] text-slate-400 block truncate">
                    {tenant ? `${tenant}.fitgate` : "Gym Dashboard"}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Minimize Toggle (Deskboard style) */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setMinimized((m) => !m)}
            aria-label={minimized ? "Expand sidebar" : "Minimize sidebar"}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 transition"
          >
            {minimized ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <>
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Minimize</span>
              </>
            )}
          </button>
        </div>

        {/* Main Menu */}
        <div className="space-y-1">
          {!minimized && (
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2.5 pb-1">
              Main Menu
            </div>
          )}

          {primaryItem && (
            <Link
              to={primaryItem.path}
              title={primaryItem.label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition min-h-[42px] ${
                isPathActive(primaryItem.path, currentPath)
                  ? "bg-white/10 text-white font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
              style={
                isPathActive(primaryItem.path, currentPath)
                  ? { boxShadow: `inset 3px 0 0 ${accentColor}` }
                  : undefined
              }
            >
              <LayoutDashboard
                className="w-4 h-4 shrink-0"
                style={
                  isPathActive(primaryItem.path, currentPath)
                    ? { color: accentColor }
                    : undefined
                }
              />
              {!minimized && (
                <span className="truncate">{primaryItem.label}</span>
              )}
            </Link>
          )}

          {/* Collapsible Dropdown Groups */}
          <nav className="space-y-1 pt-1" aria-label="Dashboard navigation">
            {groups.map((group) => {
              const Icon = GROUP_ICONS[group.iconName] || Wrench;
              const hasActiveChild = group.items.some((item) =>
                isPathActive(item.path, currentPath)
              );
              const isOpen = Boolean(openGroups[group.id]) && !minimized;

              return (
                <div key={group.id} className="space-y-0.5">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    title={group.label}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition min-h-[42px] ${
                      hasActiveChild
                        ? "text-white bg-white/[0.06]"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className="w-4 h-4 shrink-0"
                        style={
                          hasActiveChild ? { color: accentColor } : undefined
                        }
                      />
                      {!minimized && (
                        <span className="truncate">{group.label}</span>
                      )}
                    </span>
                    {!minimized && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? "rotate-180 text-slate-200"
                            : "text-slate-500"
                        }`}
                      />
                    )}
                  </button>

                  {/* Sub-items revealed on click (kept in DOM for accessibility/tests) */}
                  <ul
                    className={
                      isOpen
                        ? "space-y-0.5 pl-4 ml-3 border-l border-white/10 pt-0.5 pb-1"
                        : "hidden"
                    }
                    aria-hidden={!isOpen}
                  >
                    {group.items.map((item) => {
                      const active = isPathActive(item.path, currentPath);
                      return (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            tabIndex={isOpen ? 0 : -1}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition min-h-[36px] ${
                              active
                                ? "bg-white/10 text-white font-semibold"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <span className="truncate">{item.label}</span>
                            {active && (
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: accentColor }}
                              />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Help, Public Preview & Log Out */}
      <div className="pt-3 border-t border-white/10 space-y-1.5">
        {!minimized && (
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2.5 pb-0.5">
            Account &amp; Support
          </div>
        )}

        {role !== "super_admin" && (
          <a
            href="/entry?preview=true"
            target="_blank"
            rel="noreferrer"
            title="Public Gym Page"
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition min-h-[38px]"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            {!minimized && <span className="truncate">View Public Page</span>}
          </a>
        )}

        {helpItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            title={item.label}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition min-h-[38px] ${
              isPathActive(item.path, currentPath)
                ? "bg-white/10 text-white"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <UserCircle className="w-4 h-4 shrink-0" />
            {!minimized && <span className="truncate">{item.label}</span>}
          </Link>
        ))}

        <button
          type="button"
          onClick={onLogout}
          title="Log Out"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-white/5 transition min-h-[40px]"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!minimized && <span>Log Out</span>}
        </button>
      </div>
    </aside>
  );
};
