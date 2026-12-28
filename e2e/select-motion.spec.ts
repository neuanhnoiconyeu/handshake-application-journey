import { expect, test } from "@playwright/test";

test("select keyboard navigation commits deliberately and restores the selected option", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.getByRole("combobox", { name: "Recruitment stage" });
  const listbox = page.getByRole("listbox", { name: "Recruitment stage" });
  await stage.focus();
  await page.keyboard.press("ArrowDown");
  await expect(listbox).toBeVisible();
  await expect(stage).toBeFocused();
  await page.keyboard.press("End");
  await expect(stage).toHaveAttribute(
    "aria-activedescendant",
    (await listbox
      .getByRole("option", { name: "Closed" })
      .getAttribute("id")) ?? "",
  );
  await page.keyboard.press("Escape");
  await expect(stage).toHaveText("All stages");
  await expect(stage).toBeFocused();
  await page.keyboard.press("i");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveText("Interview");
  await expect(page.getByRole("rowheader")).toHaveCount(1);
  await stage.click();
  await expect(
    listbox.getByRole("option", { name: "Interview" }),
  ).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await page.keyboard.press("Tab");
  await expect(stage).toHaveText("All stages");
  await expect(
    page.getByRole("button", { name: "Action needed" }),
  ).toBeFocused();
  await expect(page.getByRole("rowheader")).toHaveCount(8);
});

test("rapid sorting preserves row identity and settles at the last choice", async ({
  page,
}) => {
  await page.goto("/");
  const sort = page.getByRole("combobox", { name: "Sort by last updated" });
  const handle = await page
    .getByRole("row", { name: /Lumen Grove/ })
    .elementHandle();
  await sort.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("columnheader", { name: "Last updated" }),
  ).toHaveAttribute("aria-sort", "ascending");
  await expect(page.getByRole("rowheader").first()).toContainText(
    "Cedar Circuit",
  );
  expect(await handle?.evaluate((element) => element.isConnected)).toBe(true);
  await expect
    .poll(() =>
      handle?.evaluate((element) => getComputedStyle(element).transform),
    )
    .toBe("none");
  await expect(page.getByRole("listbox")).toHaveCount(0);
});

test("a mobile drawer select is viewport-bound and closes before the dialog on Escape", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#application/A1");
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Record a stage update" }).click();
  const stage = drawer.getByRole("combobox", { name: "Recruitment stage" });
  await drawer.getByRole("button", { name: "Record update" }).click();
  await expect(drawer.getByRole("alert")).toHaveText(
    "Choose a recruitment stage.",
  );
  await expect(stage).toBeFocused();
  await expect(stage).toHaveAttribute("aria-invalid", "true");
  await stage.click();
  const menu = drawer.getByRole("listbox");
  const rect = await menu.boundingBox();
  expect(rect).not.toBeNull();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(320);
  expect(rect!.y + rect!.height).toBeLessThanOrEqual(740);
  await expect(menu).toHaveCSS("transform", "none");
  await page.keyboard.press("Escape");
  await expect(stage).toHaveAttribute("aria-expanded", "false");
  await expect(drawer).toBeVisible();
  await expect(stage).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
});
