import { expect, test } from "@playwright/test";
import { chooseOption } from "./select";

test("desktop controls, rows and the stage picker give reversible feedback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("link", { name: "Tracker", exact: true });
  const row = page.getByRole("row", { name: /Juniper Forge/ });
  const action = page.getByRole("button", { name: "Action needed" });
  const stage = page.getByRole("combobox", { name: "Recruitment stage" });
  const chevron = stage.locator("span").last();

  await nav.hover();
  await expect(nav).toHaveCSS("text-decoration-color", "rgb(32, 58, 53)");
  await row.hover();
  await expect(row).toHaveCSS("background-color", "rgb(243, 243, 243)");
  await action.hover();
  await expect(row).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await page.mouse.down();
  await expect(action).toHaveCSS(
    "transform",
    "matrix(0.985, 0, 0, 0.985, 0, 0)",
  );
  await page.mouse.up();
  await expect(action).toHaveAttribute("aria-pressed", "true");
  await expect(action).toHaveCSS("transform", "none");

  await stage.click();
  await expect(chevron).toHaveCSS("transform", "matrix(-1, 0, 0, -1, 0, 0)");
  await page.keyboard.press("Escape");
  await expect(chevron).toHaveCSS("transform", "none");
});

for (const { width, reduced } of [
  { width: 768, reduced: false },
  { width: 390, reduced: true },
] as const) {
  test(`results stay immediate at ${width}px with reduced motion ${reduced ? "on" : "off"}`, async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({
      ...(baseURL ? { baseURL } : {}),
      viewport: { width, height: 900 },
      hasTouch: true,
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    try {
      await page.goto("/");
      const action = page.getByRole("button", { name: "Action needed" });
      const stage = page.getByRole("combobox", { name: "Recruitment stage" });
      const search = page.getByRole("searchbox");
      await search.fill("no matching value");
      const emptyIcon = page
        .getByRole("heading", { name: "No matching applications" })
        .locator("xpath=preceding-sibling::span");
      await expect(emptyIcon).toHaveCSS(
        "animation-duration",
        reduced ? "0s" : "0.25s",
      );
      await search.fill("");
      await action.tap();
      await chooseOption(page, stage, "Interview");
      await expect(page.getByText("1 of 8 tracked")).toHaveCSS(
        "animation-duration",
        reduced ? "0s" : "0.12s",
      );
      await expect(page.getByRole("rowheader")).toHaveCount(1);
      await page
        .getByRole("button", { name: "Clear filters", exact: true })
        .tap();
      await expect(search).toBeFocused();
      await expect(page.getByRole("rowheader")).toHaveCount(8);
      if (reduced) {
        await expect(action).toHaveCSS("transition-duration", "0s, 0s, 0s, 0s");
        expect(await page.evaluate(() => document.getAnimations().length)).toBe(
          0,
        );
      }
    } finally {
      await page.close();
    }
  });
}
