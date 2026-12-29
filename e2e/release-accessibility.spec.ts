import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { createSeed } from "../src/data/seed";
import { STORAGE_KEY } from "../src/data/storage";

async function tabTo(page: Page, target: Locator, key = "Tab") {
  for (let count = 0; count < 24; count++) {
    if (await target.evaluate((element) => element === document.activeElement))
      return;
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

test("a keyboard-only assessment, reminder, reload, replay, and reset", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const keyboard = page.keyboard;
  await keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to tracker" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveCSS("outline-style", "solid");
  await keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const simulate = page.getByRole("button", {
    name: "Simulate assessment update",
  });
  const notifications = page.getByRole("link", { name: /^Notifications/ });
  const notice = page.getByRole("button", {
    name: /Assessment invitation received/,
  });
  await tabTo(
    page,
    page.getByRole("link", { name: "Prototype controls" }),
    "Shift+Tab",
  );
  await keyboard.press("Enter");
  await keyboard.press("Tab");
  await expect(simulate).toBeFocused();
  await keyboard.press("Enter");
  await expect(notifications).toHaveAccessibleName("Notifications, 1 unread");
  await tabTo(page, notifications);
  await keyboard.press("Enter");
  await tabTo(page, notice);
  await keyboard.press("Enter");

  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await tabTo(page, drawer.getByRole("button", { name: /Mark complete/ }));
  await keyboard.press("Enter");
  await expect(
    drawer.getByRole("heading", { name: "Next actions" }),
  ).toBeFocused();
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Assessment");
  await tabTo(
    page,
    drawer.getByRole("button", { name: /^Follow-up reminder/ }),
  );
  await keyboard.press("Enter");
  await keyboard.press("Tab");
  const date = drawer.getByLabel("Reminder date (UTC)");
  await expect(date).toBeFocused();
  for (const digit of "01062027") await keyboard.press(digit);
  await expect(date).toHaveValue("2027-01-06");
  await tabTo(page, drawer.getByRole("button", { name: "Set reminder" }));
  await keyboard.press("Enter");
  await expect(drawer.getByText(/Reminder saved/)).toBeVisible();
  await keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Applications", exact: true }),
  ).toBeFocused();

  await page.reload();
  await tabTo(page, simulate, "Shift+Tab");
  await keyboard.press("Enter");
  await expect(
    page.getByText("This assessment update has already been applied."),
  ).toBeVisible();
  await tabTo(page, notifications);
  await keyboard.press("Enter");
  await tabTo(page, notice);
  await expect(notice).toContainText("Action completed");
  await keyboard.press("Enter");
  await tabTo(
    page,
    drawer.getByRole("button", { name: /^Follow-up reminder/ }),
  );
  await keyboard.press("Enter");
  await expect(date).toHaveValue("2027-01-06");
  await keyboard.press("Escape");
  await tabTo(
    page,
    page.getByRole("button", { name: "Reset demo", exact: true }),
  );
  await keyboard.press("Enter");
  await expect(page.getByRole("row", { name: /Northstar Labs/ })).toContainText(
    "Under Review",
  );
});

test("axe scans and accessibility tree agree across the tracker, inbox, and drawer", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  async function check(state: string) {
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      })),
      state,
    ).toEqual([]);
  }

  await check("desktop tracker");
  expect(await page.getByRole("table").ariaSnapshot()).toContain(
    'columnheader "Last updated"',
  );
  await page.setViewportSize({ width: 390, height: 844 });
  const stage = page.getByRole("combobox", { name: "Recruitment stage" });
  await stage.press("ArrowDown");
  const list = page.getByRole("listbox");
  expect(await list.ariaSnapshot()).toContain('option "All stages" [selected]');
  await check("open mobile stage filter");
  await page.keyboard.press("Escape");

  await page
    .getByRole("button", { name: "Simulate assessment update" })
    .click();
  await page.getByRole("link", { name: /^Notifications/ }).click();
  await check("unread mobile inbox");
  expect(await page.getByRole("main").ariaSnapshot()).toContain(
    "1 unread update",
  );
  await page
    .getByRole("button", { name: /Assessment invitation received/ })
    .click();
  const drawer = page.getByRole("dialog");
  expect(await drawer.ariaSnapshot()).toContain(
    'heading "Recruitment progress"',
  );
  await check("assessment drawer");
  await drawer.getByRole("button", { name: /^Follow-up reminder/ }).click();
  await drawer.getByLabel("Reminder date (UTC)").fill("2027-01-05");
  await drawer.getByRole("button", { name: "Set reminder" }).click();
  await expect(drawer.getByRole("alert")).toContainText("Choose a date after");
  await check("reminder validation");
  await drawer.getByRole("button", { name: "Record a stage update" }).click();
  await drawer.getByRole("combobox").press("ArrowDown");
  await check("stage report dropdown");
});

test("a long drawer header leaves the focused reminder field visible at 320 by 256", async ({
  page,
}) => {
  const seed = createSeed();
  const first = seed.applications[0];
  const employer = seed.employers[0];
  if (!first || !employer) throw new Error("Missing fixture");
  first.role =
    "InterdisciplinaryInfrastructureAndDistributedSystems Developer Intern";
  employer.displayName =
    "Northstar Laboratory for Sustainable Computing Research and Extended Infrastructure Programs";
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    {
      key: STORAGE_KEY,
      value: JSON.stringify(seed),
    },
  );
  await page.setViewportSize({ width: 320, height: 256 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#application/A1");
  const drawer = page.getByRole("dialog");
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await tabTo(
    page,
    drawer.getByRole("button", { name: /^Follow-up reminder/ }),
  );
  await page.keyboard.press("Enter");
  const date = drawer.getByLabel("Reminder date (UTC)");
  for (const control of [
    date,
    drawer.getByRole("button", { name: "Set reminder" }),
  ]) {
    await tabTo(page, control);
    expect(
      await control.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        );
      }),
    ).toBe(true);
  }
  expect(await drawer.evaluate((element) => element.scrollWidth)).toBe(320);
});

test("an invalid terminal report keeps focus on the form and a valid report moves focus to history", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#application/A4");
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: "Record a stage update" }).click();
  await drawer
    .getByRole("combobox", { name: "Recruitment stage" })
    .press("End");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  const date = drawer.getByLabel("Update date and time (UTC)");
  const submit = drawer.getByRole("button", { name: "Record update" });
  await date.fill("2027-01-01T15:00:00");
  await submit.press("Enter");
  await expect(drawer.getByRole("alert")).toContainText(
    "conflicts with the current application history",
  );
  await expect(submit).toBeFocused();
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Offer");

  await date.fill("2027-01-05T15:00:00");
  await submit.press("Enter");
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Offer Declined");
  await expect(
    drawer.getByRole("heading", { name: "Application history" }),
  ).toBeFocused();
  await expect(
    drawer.getByRole("region", { name: "Application history" }),
  ).toContainText("Self-reported student update");
  await expect(
    drawer.getByRole("button", { name: "Record a stage update" }),
  ).toHaveCount(0);
});
