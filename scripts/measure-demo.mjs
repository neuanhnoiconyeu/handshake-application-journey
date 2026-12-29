/* global window, PerformanceObserver, requestAnimationFrame, performance */

import { argv } from "node:process";
import console from "node:console";
import { chromium } from "playwright";

const preview = argv[2] ?? "http://localhost:5173/";
const browser = await chromium.launch();
const round = (value) => Math.round(value * 10) / 10;

console.log(
  JSON.stringify({
    browser: browser.version(),
    preview,
    viewport: "1440x900",
    runs: 5,
  }),
);

try {
  for (let run = 1; run <= 5; run++) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.measurements = {
          frames: [],
          longTasks: [],
          layoutShifts: [],
          interactions: [],
          measuring: false,
        };
        const observerOptions = {
          longtask: "longTasks",
          "layout-shift": "layoutShifts",
          event: "interactions",
        };
        for (const [type, target] of Object.entries(observerOptions)) {
          if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (type === "layout-shift" && entry.hadRecentInput) continue;
              if (type === "event" && !entry.interactionId) continue;
              window.measurements[target].push(
                type === "layout-shift" ? entry.value : entry.duration,
              );
            }
          }).observe({ type, buffered: true, durationThreshold: 16 });
        }
      });
      await page.goto(preview);
      await page.getByRole("table", { name: "Tracked applications" }).waitFor();
      await page.evaluate(() => {
        window.measurements.measuring = true;
        let last;
        requestAnimationFrame(function sample(timestamp) {
          if (!window.measurements.measuring) return;
          if (last !== undefined)
            window.measurements.frames.push(timestamp - last);
          last = timestamp;
          requestAnimationFrame(sample);
        });
      });

      const stage = page.getByRole("combobox", { name: "Recruitment stage" });
      const sort = page.getByRole("combobox", { name: "Sort by last updated" });
      await stage.press("End");
      await page.keyboard.press("Enter");
      await stage.press("Home");
      await page.keyboard.press("Enter");
      await sort.press("End");
      await page.keyboard.press("Enter");
      await sort.press("Home");
      await page.keyboard.press("Enter");

      await page.getByRole("link", { name: /^Notifications/ }).click();
      await page
        .getByRole("button", { name: "Simulate assessment update" })
        .click();
      await page
        .getByRole("button", { name: "Unread", exact: true })
        .press("Enter");
      await page
        .getByRole("button", { name: "Applications", exact: true })
        .press("Enter");
      await page
        .getByRole("button", { name: /Assessment invitation received/ })
        .press("Enter");
      const drawer = page.getByRole("dialog");
      await drawer.getByRole("button", { name: /Mark complete/ }).click();
      await drawer
        .getByRole("button", { name: "Record a stage update" })
        .click();
      await drawer
        .getByRole("combobox", { name: "Recruitment stage" })
        .press("i");
      await page.keyboard.press("Enter");
      await drawer.getByRole("button", { name: "Record update" }).click();
      await drawer.getByRole("button", { name: /^Follow-up reminder/ }).click();
      await drawer.getByLabel("Reminder date (UTC)").fill("2027-01-06");
      await drawer.getByRole("button", { name: "Set reminder" }).click();
      await drawer.getByRole("button", { name: "Close" }).click();
      await drawer.waitFor({ state: "hidden" });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );

      const { navigation, paint, samples } = await page.evaluate(() => {
        window.measurements.measuring = false;
        return {
          navigation: performance.getEntriesByType("navigation")[0].toJSON(),
          paint: performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime,
          samples: window.measurements,
        };
      });
      const frames = samples.frames.toSorted((first, second) => first - second);
      console.log(
        JSON.stringify({
          run,
          loadMs: round(navigation.loadEventEnd),
          firstContentfulPaintMs: paint === undefined ? null : round(paint),
          sampledFrameGaps: frames.length,
          p95FrameGapMs: round(frames[Math.ceil(frames.length * 0.95) - 1]),
          maxFrameGapMs: round(frames.at(-1)),
          frameGapsOver25Ms: frames.filter((gap) => gap > 25).length,
          longTasksMs: samples.longTasks.map(round),
          layoutShiftSumWithoutRecentInput: samples.layoutShifts.reduce(
            (sum, score) => sum + score,
            0,
          ),
          maxReportedEventDurationMs: samples.interactions.length
            ? Math.max(...samples.interactions)
            : null,
        }),
      );
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
