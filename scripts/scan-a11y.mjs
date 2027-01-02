#!/usr/bin/env node
/**
 * Batch WCAG 2.1/2.2 AA automated scanner for college homepages and DSO pages.
 *
 * Uses Playwright + @axe-core/playwright (already installed in frontend/).
 *
 * Usage:
 *   node scripts/scan-a11y.mjs <targets.json> <results.json> [--concurrency=4]
 */

import fs from "node:fs";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const [, , targetsPath, resultsPath, ...flags] = process.argv;
if (!targetsPath || !resultsPath) {
  console.error(
    "Usage: node scripts/scan-a11y.mjs <targets.json> <results.json> [--concurrency=4]",
  );
  process.exit(1);
}

const concurrencyFlag = flags.find((f) => f.startsWith("--concurrency="));
const concurrency = concurrencyFlag
  ? Math.max(1, Number(concurrencyFlag.split("=")[1]) || 4)
  : 4;

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function scanUrl(browser, url) {
  const context = await browser.newContext({
    userAgent: "CollegeScoreA11yCheck/1.0 (+https://collegescore.org)",
  });
  const page = await context.newPage();
  try {
    const response = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 20000,
    });
    const status = response ? response.status() : null;
    const finalUrl = page.url();
    const ok = status !== null && status >= 200 && status < 400;
    if (!ok) {
      return { url, final_url: finalUrl, status, ok };
    }
    const axe = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    for (const v of axe.violations) {
      if (v.impact && v.impact in counts) {
        counts[v.impact] += 1;
      }
    }
    const topIssues = axe.violations
      .slice()
      .sort((a, b) => (b.nodes?.length || 0) - (a.nodes?.length || 0))
      .slice(0, 5)
      .map((v) => v.id);

    return {
      url,
      final_url: finalUrl,
      status,
      ok: true,
      violations_total: axe.violations.length,
      ...counts,
      top_issues: topIssues,
    };
  } catch (err) {
    return {
      url,
      final_url: null,
      status: null,
      ok: false,
      error: err?.name || "Error",
    };
  } finally {
    await context.close();
  }
}

const targets = JSON.parse(fs.readFileSync(targetsPath, "utf-8"));
const browser = await chromium.launch({ headless: true });
const results = [];
let index = 0;

async function worker() {
  while (index < targets.length) {
    const current = targets[index++];
    const entry = {
      slug: current.slug,
      checked_at: new Date().toISOString(),
    };
    if (current.homepage_url) {
      entry.homepage = await scanUrl(browser, current.homepage_url);
    }
    if (current.dso_url) {
      entry.dso = await scanUrl(browser, current.dso_url);
    }
    results.push(entry);
    console.log(
      `[${results.length}/${targets.length}] ${current.slug} ` +
        `hp=${entry.homepage?.violations_total ?? "-"} ` +
        `dso=${entry.dso?.violations_total ?? "-"}`,
    );
  }
}

await Promise.all(
  Array.from({ length: Math.min(concurrency, targets.length) }, () => worker()),
);
await browser.close();

fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
console.log(`Wrote ${results.length} results to ${resultsPath}`);
