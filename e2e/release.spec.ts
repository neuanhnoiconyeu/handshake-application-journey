import { expect, test } from "@playwright/test";

test("the production assessment journey stays local and survives reload", async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("request", (request) => {
    if (new URL(request.url()).origin !== origin) problems.push(request.url());
  });
  page.on("requestfailed", (request) => problems.push(request.url()));
  page.on("response", (response) => {
    if (response.status() >= 400)
      problems.push(`${response.status()} ${response.url()}`);
  });

  await page.goto("/");
  const northstar = page.getByRole("row", { name: /Northstar Labs/ });
  const notifications = page.getByRole("link", { name: /^Notifications/ });
  const simulate = page.getByRole("button", {
    name: "Simulate assessment update",
  });
  const notice = page.getByRole("button", {
    name: /Assessment invitation received/,
  });
  const drawer = page.getByRole("dialog");
  const current = drawer.getByRole("region", { name: "Current stage" });
  const progress = drawer.getByRole("region", { name: "Recruitment progress" });
  const history = drawer.getByRole("region", { name: "Application history" });
  const reminder = drawer.getByRole("button", { name: /^Follow-up reminder/ });
  const reminderDate = drawer.getByLabel("Reminder date (UTC)");

  await expect(northstar).toContainText("Under Review");
  await simulate.click();
  await expect(northstar).toContainText("Assessment");
  await expect(notifications).toHaveAccessibleName("Notifications, 1 unread");
  await notifications.click();
  await expect(notice).toHaveCount(1);
  await expect(notice).toContainText("Unread");
  await notice.press("Enter");
  await expect(drawer).toHaveAccessibleName("Software Intern");
  await expect(
    drawer.getByText("Northstar Labs", { exact: true }),
  ).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(progress.getByRole("listitem")).toHaveCount(3);
  await expect(history.getByText("Moved to assessment")).toBeVisible();
  await expect(history.getByText(/Simulated employer update/)).toHaveCount(2);
  await expect(
    drawer.locator('time[datetime="2027-01-08T17:00:00Z"]'),
  ).toBeVisible();
  await drawer.getByRole("button", { name: /Mark complete/ }).click();
  await expect(current).toContainText("Assessment");
  await expect(drawer.getByText(/^Completed/)).toBeVisible();
  await reminder.click();
  await reminderDate.fill("2027-01-07");
  await drawer.getByRole("button", { name: "Set reminder" }).click();
  await expect(drawer.getByText(/Reminder saved/)).toBeVisible();
  await reminderDate.fill("2027-01-06");
  await drawer.getByRole("button", { name: "Save new date" }).click();
  await expect(
    drawer.locator('time[datetime="2027-01-06T00:00:00Z"]'),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Applications", exact: true }),
  ).toBeFocused();

  await page.reload();
  await simulate.click();
  await expect(
    page.getByText("This assessment update has already been applied."),
  ).toBeVisible();
  await expect(notifications).toHaveAccessibleName("Notifications");
  await notifications.click();
  await expect(notice).toHaveCount(1);
  await expect(notice).toContainText("Read");
  await expect(notice).toContainText("Action completed");
  await notice.click();
  await expect(history.getByRole("listitem")).toHaveCount(3);
  await expect(
    drawer.getByRole("region", { name: "Next actions" }).getByRole("listitem"),
  ).toHaveCount(1);
  await reminder.click();
  await expect(reminderDate).toHaveValue("2027-01-06");
  await drawer.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await expect(northstar).toContainText("Under Review");
  await notifications.click();
  await expect(
    page.getByRole("heading", { name: "You’re caught up" }),
  ).toBeVisible();
  expect(problems).toEqual([]);
});

test("dropdown, modal, and disclosure stay keyboard operable after enabling reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/");
  const stage = page.getByRole("combobox", { name: "Recruitment stage" });
  await stage.press("End");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveText("Closed");
  await stage.press("Home");
  await page.keyboard.press("Escape");
  await expect(stage).toHaveText("Closed");
  await expect(stage).toBeFocused();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await stage.press("Home");
  await expect(page.getByRole("listbox")).toHaveCSS("transform", "none");
  await page.keyboard.press("Enter");
  await expect(stage).toHaveText("All stages");
  const opener = page.getByRole("button", {
    name: /View application.*Northstar Labs/,
  });
  await opener.press("Enter");
  const drawer = page.getByRole("dialog");
  const close = drawer.getByRole("button", { name: "Close" });
  await expect(close).toBeFocused();
  await expect(drawer).toHaveCSS("transition-duration", "0s");
  const report = drawer.getByRole("button", { name: "Record a stage update" });
  await page.keyboard.press("Shift+Tab");
  await expect(report).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  const picker = drawer.getByRole("combobox", { name: "Recruitment stage" });
  await expect(picker).toBeFocused();
  await page.keyboard.press("ArrowDown");
  const list = drawer.getByRole("listbox");
  await expect(list).toHaveCSS("transform", "none");
  const box = await list.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(640);
  await page.keyboard.press("i");
  await page.keyboard.press("Enter");
  await expect(picker).toHaveText("Interview");
  await expect(drawer.getByRole("spinbutton")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).not.toBeVisible();
  await expect(opener).toBeFocused();
});
