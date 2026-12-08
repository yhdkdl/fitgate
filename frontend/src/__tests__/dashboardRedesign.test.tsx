import { describe, it, expect, beforeEach, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext, type AuthContextType } from "../context/AuthContext";
import { DashboardScreen } from "../screens/DashboardScreen";
import type {
  DashboardConfig,
  GymCapabilities,
  UserProfile,
} from "../api/auth";

const GROWTH_CAPS: GymCapabilities = {
  has_trainer_module: true,
  has_ai_plans: true,
  has_freeze: true,
  has_group_classes: true,
  has_analytics: true,
  has_notices: true,
  has_expenses: true,
};

function makeOwnerContext(): AuthContextType {
  const user = {
    id: "owner-1",
    email: "owner@fitgate.org",
    full_name: "Abebe Owner",
    role: "owner",
    phone: "+251911223344",
    gym_id: "gym-1",
    gym_name: "Bole Power",
    is_active: true,
    created_at: new Date().toISOString(),
  } as unknown as UserProfile;

  return {
    user,
    isAuthenticated: true,
    isLoading: false,
    mustChangePassword: false,
    capabilities: GROWTH_CAPS,
    sessionNotice: null,
    clearSessionNotice: () => {},
    dashboardConfig: {
      capabilities: GROWTH_CAPS,
      navigation: [],
      branding: {
        name: "Bole Power",
        logo: null,
        brand_color: "#2563EB",
      },
    } as unknown as DashboardConfig,
    login: async () => {},
    logout: async () => {},
    updateUser: async () => user,
    changeUserPassword: async () => {},
    refreshProfile: async () => {},
    syncSession: async () => {},
  };
}

describe("Dashboard Redesign, Collapsible Sidebar, Theme & Settings Split", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(global, "fetch").mockImplementation(async () => {
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
  });

  it("reveals settings sub-links on sidebar dropdown click and toggles theme & preferred color", async () => {
    const auth = makeOwnerContext();
    const { container } = render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <AuthContext.Provider value={auth}>
          <Routes>
            <Route path="/*" element={<DashboardScreen />} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Greeting shows real user name
    expect(screen.getByText(/Welcome Back, Abebe Owner/i)).toBeInTheDocument();

    // Settings group starts collapsed and expands on click
    const settingsToggle = screen.getByRole("button", { name: /^Settings$/i });
    expect(settingsToggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(settingsToggle);
    expect(settingsToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Branding & Color")).toBeInTheDocument();
    expect(screen.getByText("Payments & Banks")).toBeInTheDocument();

    // Theme mode toggles between light and dark
    const rootEl = container.firstChild as HTMLElement;
    expect(rootEl.className).not.toContain("theme-dark");
    fireEvent.click(
      screen.getByRole("button", { name: /Switch to dark mode/i })
    );
    expect(rootEl.className).toContain("theme-dark");

    // Preferred color picker updates CSS variable
    fireEvent.click(
      screen.getByRole("button", { name: /Choose preferred accent color/i })
    );
    fireEvent.click(screen.getByTitle("Emerald Green"));
    await waitFor(() => {
      expect(rootEl.style.getPropertyValue("--brand-accent")).toBe("#10B981");
    });
  });

  it("renders focused settings sub-view when visiting /settings/landing", async () => {
    const auth = makeOwnerContext();
    vi.spyOn(global, "fetch").mockImplementation(async (url) => {
      if (String(url).includes("/api/gym/settings/")) {
        return new Response(
          JSON.stringify({
            brand_color: "#2563EB",
            member_reminder_days: [7, 2],
            freeze_days_allowed: 10,
            freeze_days_cap: 30,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    render(
      <MemoryRouter initialEntries={["/settings/landing"]}>
        <AuthContext.Provider value={auth}>
          <Routes>
            <Route path="/*" element={<DashboardScreen />} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("Landing Page Content & Imagery")
      ).toBeInTheDocument();
    });
  });

  it("renders /profile inside the DashboardScreen shell preserving theme and accent state", async () => {
    localStorage.setItem("fitgate_theme_mode", "dark");
    localStorage.setItem("fitgate_accent_color", "#10B981");
    const auth = makeOwnerContext();

    const { container } = render(
      <MemoryRouter initialEntries={["/profile"]}>
        <AuthContext.Provider value={auth}>
          <Routes>
            <Route path="/*" element={<DashboardScreen />} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    const rootEl = container.firstChild as HTMLElement;
    expect(rootEl.className).toContain("theme-dark");
    expect(rootEl.style.getPropertyValue("--brand-accent")).toBe("#10B981");

    await waitFor(() => {
      expect(screen.getByText("Account Settings")).toBeInTheDocument();
    });
    expect(screen.getByText(/Welcome Back, Abebe Owner/i)).toBeInTheDocument();
    expect(screen.queryByText(/Back to Dashboard/i)).not.toBeInTheDocument();
  });
});
