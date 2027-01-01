import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import DataCollectionPopup from "./DataCollectionPopup";

vi.mock("./AddReviewButton", () => ({
  default: ({ text, onClick }: { text: string; onClick?: () => void }) => (
    <button type="button" onClick={onClick}>
      {text}
    </button>
  ),
}));

vi.mock("@/components/common/EmailSubscription", () => ({
  default: () => <div>EmailSubscription</div>,
}));

describe("DataCollectionPopup", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders and closes gracefully when localStorage throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });

    render(<DataCollectionPopup />);

    expect(screen.getByText("College Score Needs Your Help!")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Add a Review Now" }));

    await waitFor(() => {
      expect(screen.queryByText("College Score Needs Your Help!")).toBeNull();
    });
  });
});
