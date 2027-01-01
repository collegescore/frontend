import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { axeViolations } from "@/test/axe";
import type { MyReviewItem } from "@/types/review_entry";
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

const makeSampleReview = (
  overrides: Partial<MyReviewItem> = {},
): MyReviewItem => ({
  id: "11111111-1111-1111-1111-111111111111",
  college_slug: "uw-seattle",
  college_name: "University of Washington-Seattle Campus",
  review_date: "2026-04-15",
  visibility: "public",
  share_identities: false,
  disability_visibility: "private",
  other_identities_visibility: "private",
  disability_categories: ["Visual Impairment"],
  rejected: false,
  reviewed_by_mod: false,
  show_experience: false,
  experience_text: "Helpful DRS office.",
  ratings: { a11y_overall: 4, safety_overall: 5, inclusivity_overall: 4 },
  ...overrides,
});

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
    const sampleReview = makeSampleReview();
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

  it("withdraws a review and disables identity-sharing controls", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "tok" } },
    });
    const sampleReview = makeSampleReview();
    mockGetMyReviews.mockResolvedValue([sampleReview]);
    mockUpdateMyReview.mockResolvedValue({
      ...sampleReview,
      visibility: "withdrawn",
    });

    render(<MyReviewsPage />);
    expect(
      await screen.findByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    const withdrawnRadio = screen.getByRole("radio", {
      name: /Hidden \/ withdrawn/i,
    });
    fireEvent.click(withdrawnRadio);

    await waitFor(() => {
      expect(mockUpdateMyReview).toHaveBeenCalledWith(sampleReview.id, {
        visibility: "withdrawn",
      });
    });
    expect(await screen.findByText("Sharing preference updated.")).toBeTruthy();

    const disabilityFieldset = screen.getByRole("group", {
      name: /Disability answers sharing/i,
    });
    for (const radio of within(disabilityFieldset).getAllByRole("radio")) {
      expect((radio as HTMLInputElement).disabled).toBe(true);
    }
  });

  it("permanently deletes a review after confirmation", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "tok" } },
    });
    const sampleReview = makeSampleReview();
    mockGetMyReviews.mockResolvedValue([sampleReview]);
    mockDeleteMyReview.mockResolvedValue({ message: "Deleted" });

    render(<MyReviewsPage />);
    expect(
      await screen.findByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /Delete review permanently/i }),
    );
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Delete permanently/i }),
    );

    await waitFor(() => {
      expect(mockDeleteMyReview).toHaveBeenCalledWith(sampleReview.id);
    });
    expect(await screen.findByText("Review permanently deleted.")).toBeTruthy();
    expect(
      screen.queryByText("University of Washington-Seattle Campus"),
    ).toBeNull();
  });

  it("shows an error alert when an update or delete fails", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "tok" } },
    });
    const sampleReview = makeSampleReview();
    mockGetMyReviews.mockResolvedValue([sampleReview]);
    mockUpdateMyReview.mockRejectedValueOnce(new Error("Update failed"));
    mockDeleteMyReview.mockRejectedValueOnce(new Error("Delete failed"));

    render(<MyReviewsPage />);
    expect(
      await screen.findByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("radio", { name: /Aggregate scores only/i }),
    );
    expect(await screen.findByText("Update failed")).toBeTruthy();
    expect(
      screen.getByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: /Delete review permanently/i }),
    );
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: /Delete permanently/i }),
    );
    expect(await screen.findByText("Delete failed")).toBeTruthy();
    expect(
      screen.getByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();
  });

  it("disables controls while a mutation is in flight", async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { access_token: "tok" } },
    });
    const sampleReview = makeSampleReview();
    mockGetMyReviews.mockResolvedValue([sampleReview]);

    let resolveUpdate!: (value: MyReviewItem) => void;
    mockUpdateMyReview.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveUpdate = resolve;
        }),
    );

    render(<MyReviewsPage />);
    expect(
      await screen.findByText("University of Washington-Seattle Campus"),
    ).toBeTruthy();

    const aggRadio = screen.getByRole("radio", {
      name: /Aggregate scores only/i,
    });
    const deleteBtn = screen.getByRole("button", {
      name: /Delete review permanently/i,
    });

    fireEvent.click(aggRadio);

    await waitFor(() => {
      expect((deleteBtn as HTMLButtonElement).disabled).toBe(true);
      expect((aggRadio as HTMLInputElement).disabled).toBe(true);
    });

    resolveUpdate({ ...sampleReview, visibility: "aggregates_only" });

    await waitFor(() => {
      expect((deleteBtn as HTMLButtonElement).disabled).toBe(false);
    });
  });
});
