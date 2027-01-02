import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Tab, Tabs } from "@mui/material";
import { beforeEach, expect, it, vi } from "vitest";
import { axeViolations } from "@/test/axe";
import { saveViewChoices } from "@/lib/viewChoices";
import PageSections from "./PageSections";

beforeEach(() => {
  // Not every version of Node has this in tests
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  });
  Element.prototype.scrollIntoView = vi.fn();
});

function Page() {
  const [tab, setTab] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  return (
    <PageSections>
      <section>
        <h2>Campus</h2>
        <h3>Degrees</h3>
      </section>
      <h2 data-section="City">Seattle, WA</h2>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} aria-label="City">
        <Tab label="Transit" />
        <Tab label="Air Quality" />
      </Tabs>
      <div role="tabpanel" aria-label="Transit">
        <h3>A detail</h3>
      </div>
      {hasMore && (
        <section>
          <h2>Reviews</h2>
        </section>
      )}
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
  fireEvent.click(screen.getByText("Show list"));
  fireEvent.click(screen.getByRole("link", { name: "City" }));
  expect(document.activeElement?.textContent).toBe("Seattle, WA");
  expect(screen.getByText("Show list")).toBeTruthy(); // Closed again

  fireEvent.click(screen.getByText("Show list"));
  fireEvent.click(screen.getByRole("link", { name: "Air Quality" }));
  const tab = screen.getByRole("tab", { name: "Air Quality" });
  expect(tab.getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(tab);
});

const isVisible = (name: string) =>
  screen.queryByRole("heading", { name }) !== null;

it("hides sections on every college page, and shows them again", async () => {
  const { container, unmount } = render(<Page />);
  fireEvent.click(screen.getByText("Show list"));
  fireEvent.click(screen.getByRole("button", { name: "Choose sections" }));
  expect(await axeViolations(container)).toEqual([]);
  fireEvent.click(screen.getByRole("checkbox", { name: "Campus" }));
  expect(screen.getByRole("status").textContent).toBe("1 section hidden");
  expect(isVisible("Campus")).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(labels()).toEqual(["City", "Transit", "Air Quality"]);

  unmount();
  render(<Page />);
  expect(isVisible("Campus")).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Show all sections" }));
  expect(isVisible("Campus")).toBe(true);
  expect(labels()).toContain("Degrees");
  expect(localStorage.getItem("viewChoices")).toBeNull();
});

it("hides a section that loads later", async () => {
  saveViewChoices({ hiddenSections: ["Reviews"] });
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Load" }));
  await screen.findByText("1 section hidden");
  expect(isVisible("Reviews")).toBe(false);
});

it.each(["not json", "{}", "null", '{"hiddenSections":[1]}'])(
  "ignores a bad saved value: %s",
  (value) => {
    localStorage.setItem("viewChoices", value);
    render(<Page />);
    expect(isVisible("Campus")).toBe(true);
  },
);
