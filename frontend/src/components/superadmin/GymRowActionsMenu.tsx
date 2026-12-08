import React, { useEffect, useRef, useState } from "react";
import {
  AlertOctagon,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import type { GymTenantSummary } from "../../api/gyms";
import { Button } from "../ui/Button";

interface GymRowActionsMenuProps {
  gym: GymTenantSummary;
  openUpward?: boolean;
  confirmingTls: boolean;
  onOpenConfig: (gym: GymTenantSummary) => void;
  onEditDetails: (gym: GymTenantSummary) => void;
  onConfirmTls: (gymId: string) => void;
  onRenew: (gym: GymTenantSummary) => void;
  onSuspend: (gym: GymTenantSummary) => void;
  onTerminate: (gym: GymTenantSummary) => void;
  onReinstate: (gym: GymTenantSummary) => void;
}

export const GymRowActionsMenu: React.FC<GymRowActionsMenuProps> = ({
  gym,
  openUpward = false,
  confirmingTls,
  onOpenConfig,
  onEditDetails,
  onConfirmTls,
  onRenew,
  onSuspend,
  onTerminate,
  onReinstate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleAction = (fn: () => void) => {
    setIsOpen(false);
    fn();
  };

  return (
    <div
      className="inline-flex items-center justify-end gap-2 relative"
      ref={containerRef}
    >
      {!gym.tls_confirmed_at && (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onConfirmTls(gym.id)}
          isLoading={confirmingTls}
          className="text-xs"
        >
          Confirm TLS
        </Button>
      )}

      <button
        type="button"
        aria-label={`Actions for ${gym.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition min-h-[36px] ${
          isOpen
            ? "bg-primary text-[var(--on-primary,#FFFFFF)] border-primary"
            : "bg-surface-2 text-text border-border hover:bg-border/50"
        }`}
      >
        <MoreHorizontal className="w-4 h-4" />
        <span className="hidden sm:inline">Manage</span>
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label={`Actions menu for ${gym.name}`}
          className={`absolute right-0 w-52 bg-surface border border-border rounded-2xl shadow-xl py-1.5 z-50 text-left ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Configuration
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => onOpenConfig(gym))}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text hover:bg-surface-2 transition"
          >
            <Sliders className="w-3.5 h-3.5 text-text-muted shrink-0" />
            <span>Config</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(() => onEditDetails(gym))}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text hover:bg-surface-2 transition"
          >
            <Pencil className="w-3.5 h-3.5 text-text-muted shrink-0" />
            <span>Edit details</span>
          </button>

          {!gym.tls_confirmed_at && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(() => onConfirmTls(gym.id))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-primary hover:bg-surface-2 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Confirm TLS</span>
            </button>
          )}

          <div className="my-1 border-t border-border" />
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Lifecycle &amp; Billing
          </div>

          {gym.status !== "terminated" && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(() => onRenew(gym))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text hover:bg-surface-2 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-text-muted shrink-0" />
              <span>Renew</span>
            </button>
          )}

          {gym.status === "active" && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(() => onSuspend(gym))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 transition"
            >
              <PauseCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Suspend</span>
            </button>
          )}

          {gym.status === "suspended" && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(() => onTerminate(gym))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 transition"
            >
              <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
              <span>Terminate</span>
            </button>
          )}

          {gym.status === "terminated" && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(() => onReinstate(gym))}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-emerald-500 hover:bg-emerald-500/10 transition"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reinstate</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
