import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import AccountPage from "./page";

const { auth, router, query } = vi.hoisted(() => ({
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
    updateUser: vi.fn(),
  },
  router: { replace: vi.fn(), push: vi.fn() },
  query: { value: "" },
}));

vi.mock("@/lib/supabaseClient", () => ({ supabase: { auth } }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(query.value),
}));

const mockGetMyReviews = vi.fn();
vi.mock("@/lib/api", () => ({
  getMyReviews: () => mockGetMyReviews(),
  updateMyReview: vi.fn(),
  deleteMyReview: vi.fn(),
}));

describe("AccountPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage?.clear?.();
    query.value = "";
    auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
    auth.updateUser.mockResolvedValue({ data: { user: {} }, error: null });
    mockGetMyReviews.mockResolvedValue([]);
  });

  it("prompts signed-out visitors to sign in", async () => {
    auth.getSession.mockResolvedValue({ data: { session: null } });
    render(<AccountPage />);
    expect(await screen.findByText("Sign in to your account")).toBeTruthy();
  });

  it("shows reviews, lets users hide sections in Display Settings, and has no axe violations", async () => {
    auth.getSession.mockResolvedValue({
      data: {
        session: {
          user: { email: "student@example.edu", user_metadata: {} },
        },
      },
    });
    const { container } = render(<AccountPage />);
    expect(await screen.findByText("My Account")).toBeTruthy();
    expect(screen.getAllByText("student@example.edu").length).toBeGreaterThan(
      0,
    );

    // Switch to Display Settings tab
    fireEvent.click(screen.getByRole("tab", { name: "Display Settings" }));
    const campusInfoCheckbox = screen.getByRole<HTMLInputElement>("checkbox", {
      name: /General Campus Information/i,
    });
    expect(campusInfoCheckbox.checked).toBe(true);

    // Uncheck to hide General Campus Information
    fireEvent.click(campusInfoCheckbox);
    await waitFor(() => expect(auth.updateUser).toHaveBeenCalled());
    expect(campusInfoCheckbox.checked).toBe(false);
    expect(auth.updateUser).toHaveBeenCalledWith({
      data: {
        display_preferences: {
          hiddenSections: ["campus_info"],
          hiddenCardDetails: [],
          lookingFor: [],
          defaultSortBy: "a11y_high_low",
        },
      },
    });

    // Change default search ranking
    fireEvent.change(screen.getByLabelText("Default Rank By"), {
      target: { value: "flattest_campus" },
    });
    await waitFor(() =>
      expect(auth.updateUser).toHaveBeenLastCalledWith({
        data: {
          display_preferences: {
            hiddenSections: ["campus_info"],
            hiddenCardDetails: [],
            lookingFor: [],
            defaultSortBy: "flattest_campus",
          },
        },
      }),
    );

    expect(await axeViolations(container)).toEqual([]);
  });
});
