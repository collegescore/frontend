import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AccessibleProgressBar from "@/components/common/AccessibleProgressBar";
import GenericPopup from "@/components/common/GenericPopup";
import { axeViolations } from "@/test/axe";

describe("AccessibleProgressBar", () => {
  it("has no WCAG 2.2 AA axe violations with visible percentage", async () => {
    const { container } = render(
      <AccessibleProgressBar
        value={82}
        label="Campus Accessibility"
        description="Student-reported campus mobility and physical access."
      />,
    );
    expect(screen.getByText("82 out of 100")).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("exposes progressbar semantics when percentage text is hidden", async () => {
    const { container } = render(
      <AccessibleProgressBar
        value={45}
        label="Transit Access"
        description="Accessible public transit near campus."
        hidePercentage
      />,
    );
    const bar = screen.getByRole("progressbar", {
      name: /Transit Access: 45 out of 100, Fair/,
    });
    expect(bar.getAttribute("aria-valuenow")).toBe("45");
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("GenericPopup", () => {
  it("links dialog aria-labelledby and aria-describedby and has no axe violations", async () => {
    const onClose = vi.fn();
    render(
      <GenericPopup
        open
        onClose={onClose}
        id="welcome"
        title="Welcome to College Score"
      >
        <p>Help students find accessible campuses.</p>
      </GenericPopup>,
    );

    const dialog = screen.getByRole("dialog", {
      name: "Welcome to College Score",
    });
    expect(dialog.getAttribute("aria-describedby")).toBe("welcome-description");
    expect(await axeViolations(dialog)).toEqual([]);

    fireEvent.click(screen.getByRole("button", { name: "close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
