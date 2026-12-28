import { expect, test } from "@playwright/test";
import { chooseOption } from "./select";

test("the drawer settles monotonically and can reopen during a dismissal", async ({
  page,
}) => {
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: /View application.*Juniper Forge/,
  });
  await trigger.click();
  const drawer = page.getByRole("dialog");
  const positions = await drawer.evaluate((element) => {
    const motion = element
      .getAnimations()
      .find(
        (animation) =>
          animation instanceof CSSTransition &&
          animation.transitionProperty === "transform",
      );
    if (!motion) throw new Error("Drawer entry transition did not start.");
    motion.pause();
    return [0, 50, 125, 200, 249].map((milliseconds) => {
      motion.currentTime = milliseconds;
      const transform = getComputedStyle(element).transform;
      return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;
    });
  });
  expect(positions[0]).toBeGreaterThan(0);
  expect(
    positions.every(
      (position, index) =>
        position >= 0 &&
        (index === 0 || position < (positions[index - 1] ?? 0)),
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(drawer).toHaveCSS("transform", "none");
  await expect
    .poll(() =>
      drawer.evaluate(
        (element) => getComputedStyle(element, "::backdrop").opacity,
      ),
    )
    .toBe("1");
});

test("drawer preserves the scrolled tracker and its saved application", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 620 });
  await page.goto("/");
  const trigger = page.getByRole("button", {
    name: /View application.*Cloudberry Studio/,
  });
  await trigger.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(0);
  await trigger.click();
  const drawer = page.getByRole("dialog");
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Saved");
  await drawer.getByRole("button", { name: "Close" }).click();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
});

test("drawer traps focus and preserves tracker context through all dismissal methods", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const search = page.getByRole("searchbox");
  const stage = page.getByRole("combobox", { name: "Recruitment stage" });
  const sort = page.getByRole("combobox", { name: "Sort by last updated" });
  await search.fill("Juniper");
  await chooseOption(page, stage, "Assessment");
  await chooseOption(page, sort, "Oldest first");
  const trigger = page.getByRole("button", {
    name: /View application.*Juniper Forge/,
  });
  const drawer = page.getByRole("dialog");
  const close = drawer.getByRole("button", { name: "Close" });
  await trigger.click();
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    drawer.getByRole("button", { name: "Record a stage update" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(search).toHaveValue("Juniper");
  await expect(stage).toHaveText("Assessment");
  await expect(sort).toHaveText("Oldest first");
  await trigger.click();
  await page.mouse.click(12, 200);
  await expect(drawer).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await close.click();
  await expect(drawer).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("assessment completion and self-reported progress stay synchronized across reload", async ({
  page,
}) => {
  await page.goto("/");
  const open = page.getByRole("button", {
    name: /View application.*Juniper Forge/,
  });
  await open.click();
  const drawer = page.getByRole("dialog");
  const current = drawer.getByRole("region", { name: "Current stage" });
  const progress = drawer.getByRole("region", { name: "Recruitment progress" });
  const history = drawer.getByRole("region", { name: "Application history" });
  await expect(progress.getByRole("listitem")).toHaveText([
    /^Applied/,
    /^Assessment/,
  ]);
  await expect(progress.locator('[aria-current="step"]')).toContainText(
    "Assessment",
  );
  await expect(history.getByText(/System/)).toBeVisible();
  await expect(history.getByText(/Simulated employer update/)).toBeVisible();
  await expect(
    drawer.locator('time[datetime="2027-01-07T17:00:00Z"]'),
  ).toBeVisible();
  await drawer.getByRole("button", { name: /Mark complete/ }).click();
  await expect(drawer.getByText(/^Completed/)).toBeVisible();
  await expect(current.getByText("Assessment", { exact: true })).toBeVisible();

  await drawer.getByRole("button", { name: "Record a stage update" }).click();
  const stage = drawer.getByRole("combobox", { name: "Recruitment stage" });
  await chooseOption(page, stage, "Interview");
  await drawer
    .getByLabel("Update date and time (UTC)")
    .fill("2027-01-01T15:00:00");
  await drawer.getByRole("button", { name: "Record update" }).click();
  await expect(drawer.getByRole("alert")).toContainText("conflicts");
  await drawer
    .getByLabel("Update date and time (UTC)")
    .fill("2027-01-05T15:00:00");
  await drawer.getByRole("button", { name: "Record update" }).click();
  await expect(drawer.getByRole("status")).toHaveText("Stage update recorded.");
  await expect(current.getByText("Interview", { exact: true })).toBeVisible();
  await expect(history.getByText(/Self-reported student update/)).toBeVisible();
  await expect(progress.getByText("Interview · Round 1")).toBeVisible();

  await drawer.getByRole("button", { name: "Record update" }).click();
  await expect(drawer.getByRole("alert")).toContainText("round must advance");
  await drawer.getByRole("button", { name: "Close" }).click();
  const row = page.getByRole("row", { name: /Juniper Forge/ });
  await expect(row.getByText("Interview", { exact: true })).toBeVisible();
  await page.reload();
  await open.click();
  await expect(drawer.getByText(/^Completed/)).toBeVisible();
  await expect(history.getByText(/Self-reported student update/)).toBeVisible();
});

test("tablet and mobile display repeated rounds, offers and distinct closed outcomes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  const drawer = page.getByRole("dialog");
  const close = drawer.getByRole("button", { name: "Close" });
  const progress = drawer.getByRole("region", { name: "Recruitment progress" });
  await page
    .getByRole("button", { name: /View application.*Lumen Grove/ })
    .click();
  await expect(progress.getByRole("listitem")).toHaveText([
    /^Applied/,
    /^Interview · Round 1/,
    /^Interview · Round 2/,
  ]);
  await expect(
    drawer.getByText("Advanced to interview round 2", { exact: true }),
  ).toBeVisible();
  await close.click();
  await page
    .getByRole("button", { name: /View application.*Parcel Finch/ })
    .click();
  await expect(
    drawer.getByText("Respond to offer", { exact: true }),
  ).toBeVisible();
  await close.click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page
    .getByRole("button", { name: /View application.*Meadow Signal/ })
    .click();
  await expect(drawer).toHaveCSS("width", "390px");
  await expect(drawer).toHaveCSS("transition-duration", "0s");
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Rejected");
  await expect(
    drawer.getByRole("button", { name: "Record update" }),
  ).toHaveCount(0);
  await close.click();
  await page
    .getByRole("button", { name: /View application.*Cedar Circuit/ })
    .click();
  await drawer.getByRole("button", { name: "Record a stage update" }).click();
  await chooseOption(
    page,
    drawer.getByRole("combobox", { name: "Recruitment stage" }),
    "Withdrawn",
  );
  await drawer.getByRole("button", { name: "Record update" }).click();
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Withdrawn");
  await expect(
    drawer.getByRole("button", { name: "Record update" }),
  ).toHaveCount(0);
});

test("the reporting disclosure reverses immediately and preserves a draft", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /View application.*Juniper Forge/ })
    .click();
  const drawer = page.getByRole("dialog");
  const toggle = drawer.getByRole("button", { name: "Record a stage update" });
  const stage = drawer.getByRole("combobox", { name: "Recruitment stage" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(stage).toHaveCount(0);
  await toggle.click();
  await chooseOption(page, stage, "Interview");
  await toggle.press("Space");
  await expect(stage).toHaveCount(0);
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(stage).toHaveText("Interview");
  await expect(
    drawer.getByRole("spinbutton", { name: "Interview round" }),
  ).toHaveValue("1");
});
