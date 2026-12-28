import { expect, test } from "@playwright/test";

for (const width of [1440, 768, 390, 320]) {
  test(`tracker fits ${width}px and preserves action information`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByText("Prototype with made-up data")).toBeVisible();
    const table = page.getByRole("table", { name: "Tracked applications" });
    await expect(table.getByRole("rowheader")).toHaveCount(8);
    const row = table.getByRole("row", { name: /Juniper Forge/ });
    await expect(
      row.getByText("Remote", { exact: true }).filter({ visible: true }),
    ).toBeVisible();
    await expect(row.getByText("Complete online assessment")).toBeVisible();
    await expect(row.getByText(/^Due Jan 7/)).toBeVisible();
    await expect(row.getByText("Assessment", { exact: true })).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    await expect(
      page.getByText("Prototype with made-up data"),
    ).toBeInViewport();
  });
}

test("tracker status, deadline text, and control outlines meet contrast thresholds", async ({
  page,
}) => {
  await page.goto("/");
  const ratios = await page.evaluate(() => {
    function luminosity(color: string) {
      const rgb =
        color
          .match(/[\d.]+/g)
          ?.slice(0, 3)
          .map(Number) ?? [];
      return rgb.reduce((total, value, index) => {
        const channel = value / 255;
        const linear =
          channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
        return total + linear * ([0.2126, 0.7152, 0.0722][index] ?? 0);
      }, 0);
    }

    function ratio(foreground: string, background: string) {
      const a = luminosity(foreground);
      const b = luminosity(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    }

    const status = [...document.querySelectorAll("tbody [data-tone]")].map(
      (chip) => {
        const style = getComputedStyle(chip);
        return ratio(style.color, style.backgroundColor);
      },
    );
    const due = [...document.querySelectorAll("tbody [data-overdue]")].map(
      (deadline) =>
        ratio(
          getComputedStyle(deadline).color,
          getComputedStyle(document.querySelector("main section")!)
            .backgroundColor,
        ),
    );
    const search =
      document.querySelector<HTMLInputElement>("input[type=search]")!;
    const control = getComputedStyle(search.parentElement!);
    search.focus({ preventScroll: true });
    const focus = getComputedStyle(search.parentElement!);
    return {
      text: [...status, ...due],
      border: ratio(control.borderTopColor, control.backgroundColor),
      focus: ratio(focus.outlineColor, control.backgroundColor),
    };
  });
  expect(ratios.text).toHaveLength(11);
  expect(Math.min(...ratios.text)).toBeGreaterThanOrEqual(4.5);
  expect(ratios.border).toBeGreaterThanOrEqual(3);
  expect(ratios.focus).toBeGreaterThanOrEqual(3);
});

test("keyboard users can enter the tracker, change filters, and recover from empty results", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to tracker" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await page.keyboard.press("Tab");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  const outline = await search.evaluate(
    (input) => getComputedStyle(input.parentElement!).outlineStyle,
  );
  expect(outline).toBe("solid");
  await page.keyboard.type("not in the fixture");
  await expect(
    page.getByRole("heading", { name: "No matching applications" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("combobox", { name: "Recruitment stage" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  const needsAction = page.getByRole("button", { name: "Action needed" });
  await expect(needsAction).toBeFocused();
  await page.keyboard.press("Space");
  await expect(needsAction).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const clear = page.getByRole("button", {
    name: "Clear filters",
    exact: true,
  });
  await expect(clear).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(page.getByRole("rowheader")).toHaveCount(8);
});
