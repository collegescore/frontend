import axe from "axe-core";

const WCAG_22_AA_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

/** Accessibility problems axe finds against WCAG 2.2 AA, as readable text. An empty list means none. */
export const axeViolations = async (container: Element): Promise<string[]> => {
  const results = await axe.run(container, {
    runOnly: {
      type: "tag",
      values: WCAG_22_AA_TAGS,
    },
    rules: {
      // jsdom does not draw the page, so contrast cannot be measured here
      // (real-browser color contrast is checked in e2e/accessibility.spec.ts)
      "color-contrast": { enabled: false },
    },
  });
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html).join(", ")})`,
  );
};
