import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { axeViolations } from "@/test/axe";
import MyReviewsPage from "./page";

const mockGetSession = vi.fn();
const mockOnAuthStateChange = vi.fn();
const mockGetMyReviews = vi.fn();
const mockUpdateMyReview = vi.fn();
const mockDeleteMyReview = vi.fn();

vi.mock("@/lib/supabaseClient", () => ({
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
      onAuthStateChange: (cb: unknown) => mockOnAuthStateChange(cb),
    },
  },
}));

vi.mock("@/lib/api", () => ({
  getMyReviews: () => mockGetMyReviews(),
  updateMyReview: (...args: unknown[]) => mockUpdateMyReview(...args),
  deleteMyReview: (...args: unknown[]) => mockDeleteMyReview(...args),
}));

vi.mock("@/components/auth/SignInPanel", () => ({
  default: ({ title }: { title: string }) => <div>{title}</div>,
}));

describe("MyReviewsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
  });

  it("prompts signed-out visitors to sign in", async () => {
    mockGetSession.mockResolvedValue({ data: { session: null } });

    render(<MyReviewsPage />);

    expect(
      await screen.findByText("Sign in to manage your reviews"),
    ).toBeTruthy();
  });

  it("lists reviews, lets users switch visibility, and has no axe violations", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "tok" } },
    });
    const sampleReview = {
      id: "11111111-1111-1111-1111-111111111111",
      college_slug: "uw-seattle",
      college_name: "University of Washington-Seattle Campus",
      review_date: "2026-04-15",
      visibility: "public" as const,
      share_identities: false,
      disability_visibility: "private" as const,
      other_identities_visibility: "private" as const,
      disability_categories: ["Visual Impairment"],
      rejected: false,
      reviewed_by_mod: false,
      show_experience: false,
      experience_text: "Helpful DRS office.",
      ratings: { a11y_overall: 4, safety_overall: 5, inclusivity_overall: 4 },
    };
    mockGetMyReviews.mockResolvedValue([sampleReview]);
    mockUpdateMyReview.mockResolvedValue({
      ...sampleReview,
      visibility: "aggregates_only",
    });

    const { container } = render(<MyReviewsPage />);

    expect(
      await screen.findByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    const aggRadio = screen.getByRole("radio", {
      name: /Aggregate scores only/i,
    });
    fireEvent.click(aggRadio);

    await waitFor(() => {
      expect(mockUpdateMyReview).toHaveBeenCalledWith(sampleReview.id, {
        visibility: "aggregates_only",
      });
    });

    expect(await axeViolations(container)).toEqual([]);
  });
});
