import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

describe("usePrivacyConfig", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not permanently cache fallback on non-OK response and retries later", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response("Service Unavailable", { status: 503 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            min_reviews_for_scores: 7,
            min_reviews_for_category: 7,
            min_reviews_for_identity_group: 20,
            min_reviews_for_role: 4,
            aggregate_batch_size: 3,
            aggregate_max_age_days: 7,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    const { usePrivacyConfig } = await import("./privacyConfig");

    function Probe() {
      const cfg = usePrivacyConfig();
      return <div data-testid="min-scores">{cfg.min_reviews_for_scores}</div>;
    }

    const first = render(<Probe />);
    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByTestId("min-scores").textContent).toBe("10");
    expect(warnSpy).toHaveBeenCalled();
    first.unmount();

    render(<Probe />);
    await waitFor(() => {
      expect(screen.getByTestId("min-scores").textContent).toBe("7");
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
