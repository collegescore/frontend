import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import LogoutPage from "./page";

const { auth } = vi.hoisted(() => ({
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    signOut: vi.fn(),
  },
}));

vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));

describe("LogoutPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    auth.signOut.mockResolvedValue({ error: null });
  });

  it("lets a signed-in user sign out and shows confirmation with no axe violations", async () => {
    auth.getSession.mockResolvedValue({
      data: { session: { user: { email: "student@example.edu" } } },
    });
    const { container } = render(<LogoutPage />);
    expect(await screen.findByText("Sign out of CollegeAlly")).toBeTruthy();
    expect(screen.getByText("student@example.edu")).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    await waitFor(() =>
      expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" }),
    );
    expect(
      await screen.findByText(
        "You have been signed out of CollegeAlly on this browser.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
    ).toBe("/login");
    expect(await axeViolations(container)).toEqual([]);
  });
});
