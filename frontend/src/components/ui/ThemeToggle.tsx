import React from "react";
import { Moon, Sun } from "lucide-react";
import { useOptionalTheme } from "../../context/ThemeContext";

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  compact = false,
  className = "",
}) => {
  const { theme, setTheme } = useOptionalTheme();
  const isDark = theme === "dark";

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        data-testid="theme-mode-toggle"
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        title={isDark ? "Switch to light theme" : "Switch to dark theme"}
        className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border border-border bg-surface text-text hover:bg-surface-2 transition-colors min-h-[36px] ${className}`}
      >
        {isDark ? (
          <>
            <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Light</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>Dark</span>
          </>
        )}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      data-testid="theme-mode-toggle"
      className={`inline-flex items-center p-0.5 rounded-full border border-border bg-surface-2 dark:bg-[#141820] dark:border-white/10 ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        aria-label="Light theme"
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all min-h-[28px] ${
          !isDark
            ? "bg-white text-slate-900 shadow-sm border border-slate-200/80"
            : "text-slate-400 hover:text-white"
        }`}
      >
        <Sun className="w-3 h-3 text-amber-500 shrink-0" />
        <span className="hidden sm:inline">Light</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        aria-label="Dark theme"
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all min-h-[28px] ${
          isDark
            ? "bg-[#222834] text-white shadow-sm border border-white/10"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <Moon className="w-3 h-3 text-indigo-500 dark:text-indigo-400 shrink-0" />
        <span className="hidden sm:inline">Dark</span>
      </button>
    </div>
  );
};
