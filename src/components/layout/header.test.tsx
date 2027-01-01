import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Header from "@/components/layout/header";
import { axeViolations } from "@/test/axe";

vi.mock("@/lib/useSignOut", () => ({
  useSignOut: () => ({
    signedIn: false,
    signOut: vi.fn(),
    message: null,
    clearMessage: vi.fn(),
  }),
}));

describe("Header", () => {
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
