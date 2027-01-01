import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Header from "@/components/layout/header";
import { axeViolations } from "@/test/axe";

const nav = vi.hoisted(() => ({ path: "/about" }));
vi.mock("next/navigation", () => ({
  usePathname: () => nav.path,
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/config/flag", () => ({ FEATURE_FLAGS: { isSearchEnabled: true } }));
vi.mock("@/lib/api", () => ({ searchColleges: vi.fn() }));
vi.mock("@/lib/useSignOut", () => ({
  useSignOut: () => ({
    signedIn: false,
    signOut: vi.fn(),
    message: null,
    clearMessage: vi.fn(),
  }),
}));

describe("Header", () => {
  beforeEach(() => {
    nav.path = "/about";
  });

  it("opens the small search box and moves to it", async () => {
    const { container } = render(<Header />);
    const toggle = screen.getByRole("button", { name: "Search for a college" });
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(screen.getAllByRole("combobox")[1]);
    expect(await axeViolations(container)).toEqual([]);
    fireEvent.click(toggle);
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
  });

  it("has no search box on the home page", () => {
    nav.path = "/";
    render(<Header />);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByRole("button", { name: /Search/ })).toBeNull();
  });

  it("renders a labeled primary navigation landmark with no axe violations", async () => {
    const { container } = render(<Header />);
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy();
    // The logo is the one link to the home page
    const home = screen.getByRole("link", { name: "College Score home" });
    expect(home.getAttribute("href")).toBe("/");
    expect(screen.queryByRole("link", { name: "Home" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("opens and closes the mobile navigation drawer with accessible buttons", async () => {
    const { container } = render(<Header />);
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    expect(
      screen.getByRole("button", { name: "Close navigation menu" }),
    ).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);
  });
});
