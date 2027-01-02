import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Tab, Tabs } from "@mui/material";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import PageSections from "./PageSections";

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

function Page() {
  const [tab, setTab] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  return (
    <PageSections>
      <h2>Campus</h2>
      <h3>Degrees</h3>
      <h2 data-section="City">Seattle, WA</h2>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} aria-label="City">
        <Tab label="Transit" />
        <Tab label="Air Quality" />
      </Tabs>
      <div role="tabpanel" aria-label="Transit">
        <h3>A detail</h3>
      </div>
      {hasMore && <h2>Reviews</h2>}
      <button onClick={() => setHasMore(true)}>Load</button>
    </PageSections>
  );
}

const labels = () =>
  within(screen.getByRole("navigation", { name: "On this page" }))
    .getAllByRole("link", { hidden: true })
    .map((link) => link.textContent);

it("lists the sections there are, and ones that load later", async () => {
  const { container } = render(<Page />);
  const first = ["Campus", "Degrees", "City", "Transit", "Air Quality"];
  expect(labels()).toEqual(first);
  expect(await axeViolations(container)).toEqual([]);

  fireEvent.click(screen.getByRole("button", { name: "Load" }));
  await vi.waitFor(() => expect(labels()).toEqual([...first, "Reviews"]));
});

it("moves focus to a section, and opens a tab", () => {
  render(<Page />);
  fireEvent.click(screen.getByText("Show sections"));
  fireEvent.click(screen.getByRole("link", { name: "City" }));
  expect(document.activeElement?.textContent).toBe("Seattle, WA");
  expect(screen.getByText("Show sections")).toBeTruthy(); // Closed again

  fireEvent.click(screen.getByText("Show sections"));
  fireEvent.click(screen.getByRole("link", { name: "Air Quality" }));
  const tab = screen.getByRole("tab", { name: "Air Quality" });
  expect(tab.getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(tab);
});
