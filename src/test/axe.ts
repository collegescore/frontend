import axe from "axe-core";

/** Accessibility problems axe finds, as readable text. An empty list means none. */
export const axeViolations = async (container: Element): Promise<string[]> => {
  const results = await axe.run(container, {
    rules: {
      // jsdom does not draw the page, so contrast cannot be measured here
      "color-contrast": { enabled: false },
    },
  });
  return results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html).join(", ")})`,
  );
};
