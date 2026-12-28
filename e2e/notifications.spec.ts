import { expect, test } from "@playwright/test";
import { chooseOption } from "./select";
import { createSeed } from "../src/data/seed";
import { STORAGE_KEY } from "../src/data/storage";

test("simulated assessment opens the right drawer, persists and resets", async ({
  page,
}) => {
  await page.goto("/");
  const northstar = page.getByRole("row", { name: /Northstar Labs/ });
  await expect(northstar.getByText("Under Review")).toBeVisible();
  await page.getByRole("link", { name: "Prototype controls" }).click();
  const simulate = page.getByRole("button", {
    name: "Simulate assessment update",
  });
  await simulate.click();
  await expect(
    page.getByText("Simulated assessment update added."),
  ).toBeVisible();
  await expect(
    northstar.getByText("Assessment", { exact: true }),
  ).toBeVisible();
  await expect(
    northstar.locator('time[datetime="2027-01-08T17:00:00Z"]'),
  ).toBeVisible();
  const notifications = page.getByRole("link", { name: /^Notifications/ });
  await expect(notifications).toHaveAccessibleName("Notifications, 1 unread");

  const search = page.getByRole("searchbox");
  await search.fill("Juniper");
  await chooseOption(
    page,
    page.getByRole("combobox", { name: "Sort by last updated" }),
    "Oldest first",
  );
  await notifications.click();
  const heading = page.getByRole("heading", {
    name: "Notifications",
    exact: true,
  });
  await expect(heading).toBeFocused();
  const notice = page.getByRole("button", {
    name: /Assessment invitation received/,
  });
  await expect(notice).toHaveCount(1);
  await expect(notice).toContainText("Simulated employer update");
  await expect(notice).toContainText("Unread");
  await notice.press("Enter");

  const drawer = page.getByRole("dialog");
  await expect(
    drawer.getByRole("heading", { name: "Software Intern" }),
  ).toBeVisible();
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(
    drawer
      .getByRole("region", { name: "Application history" })
      .getByText("Moved to assessment"),
  ).toBeVisible();
  await expect(
    drawer
      .getByRole("region", { name: "Recruitment progress" })
      .getByRole("listitem"),
  ).toHaveCount(3);
  await expect(
    drawer.locator('time[datetime="2027-01-08T17:00:00Z"]'),
  ).toBeVisible();
  await drawer.getByRole("button", { name: /Mark complete/ }).click();
  await expect(drawer.getByText(/^Completed/)).toBeVisible();
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Assessment");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Applications", exact: true }),
  ).toBeFocused();
  await expect(search).toHaveValue("Juniper");
  await expect(
    page.getByRole("combobox", { name: "Sort by last updated" }),
  ).toHaveText("Oldest first");
  await expect(notifications).toHaveAccessibleName("Notifications");

  await page.reload();
  await simulate.click();
  await expect(
    page.getByText("This assessment update has already been applied."),
  ).toBeVisible();
  await notifications.click();
  await expect(notice).toHaveCount(1);
  await expect(notice).toContainText("Read");
  await expect(notice).toContainText("Action completed");
  await notice.click();
  await expect(
    drawer
      .getByRole("region", { name: "Application history" })
      .getByRole("listitem"),
  ).toHaveCount(3);
  await expect(
    drawer.getByRole("region", { name: "Next actions" }).getByRole("listitem"),
  ).toHaveCount(1);
  await drawer.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await expect(northstar.getByText("Under Review")).toBeVisible();
  await notifications.click();
  await expect(
    page.getByRole("heading", { name: "You’re caught up" }),
  ).toBeVisible();
  await expect(notifications).toHaveAccessibleName("Notifications");
});

test("opening one notice preserves the other unread, and mark all leaves actions intact", async ({
  page,
}) => {
  const seed = createSeed();
  const application = seed.applications.find(({ id }) => id === "A2");
  const event = application?.events.at(-1);
  if (!application || !event) throw new Error("Missing seeded assessment");
  seed.notifications.push({
    id: "test-existing-assessment",
    applicationId: application.id,
    eventId: event.id,
    category: "application",
    title: "Assessment ready for Juniper Forge",
    detail: "Review the assessment.",
    createdAt: event.occurredAt,
  });
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key: STORAGE_KEY, value: JSON.stringify(seed) },
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Simulate assessment update" })
    .click();
  const notifications = page.getByRole("link", { name: /^Notifications/ });
  await expect(notifications).toHaveAccessibleName("Notifications, 2 unread");
  await notifications.click();
  await page
    .getByRole("button", { name: /Assessment invitation received/ })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(notifications).toHaveAccessibleName("Notifications, 1 unread");
  await notifications.click();
  const old = page.getByRole("button", {
    name: /Assessment ready for Juniper Forge/,
  });
  await expect(old).toContainText("Unread");
  await page.getByRole("button", { name: "Mark all as read" }).click();
  await expect(notifications).toHaveAccessibleName("Notifications");
  await expect(old).toContainText("Read");
  await expect(
    page.getByRole("button", { name: "Mark all as read" }),
  ).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Unread", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No unread notifications" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "View all notifications" }).click();
  await old.click();
  const drawer = page.getByRole("dialog");
  await expect(
    drawer.getByRole("heading", { name: "Platform Intern" }),
  ).toBeVisible();
  await expect(
    drawer.getByRole("button", { name: /Mark complete/ }),
  ).toBeVisible();
});

test("invalid application links recover without modifying the notification", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Simulate assessment update" })
    .click();
  await page.goto("/#application/missing");
  await expect(page.getByRole("alert")).toContainText(
    "application link is unavailable",
  );
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /^Notifications/ }),
  ).toHaveAccessibleName("Notifications, 1 unread");
  await page.goto("/#application/A1");
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Software Intern" }),
  ).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(
    page.getByRole("link", { name: /^Notifications/ }),
  ).toHaveAccessibleName("Notifications, 1 unread");
});

test("mobile category switching and interrupted drawer navigation respect reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Simulate assessment update" })
    .click();
  await page.getByRole("link", { name: /^Notifications/ }).click();
  const filters = page.getByRole("group", { name: "Filter notifications" });
  await filters.getByRole("button", { name: "Unread" }).press("Enter");
  await filters
    .getByRole("button", { name: "All", exact: true })
    .press("Enter");
  await filters.getByRole("button", { name: "Applications" }).press("Enter");
  await expect(
    filters.getByRole("button", { name: "Applications" }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page
    .getByRole("button", { name: /Assessment invitation received/ })
    .click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toHaveCSS("width", "390px");
  await expect(drawer).toHaveCSS("transition-duration", "0s");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Notifications" }).click();
  await page
    .getByRole("button", { name: /Assessment invitation received/ })
    .click();
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
});

test("local reminder editing, due state and cancellation remain separate from notices", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/");
  await page
    .getByRole("button", { name: /View application.*Northstar Labs/ })
    .click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("button", { name: /^Follow-up reminder/ }).click();
  const date = drawer.getByLabel("Reminder date (UTC)");
  await date.fill("2027-01-05");
  await drawer.getByRole("button", { name: "Set reminder" }).click();
  await expect(drawer.getByRole("alert")).toContainText("Choose a date after");
  await date.fill("2027-01-07");
  await drawer.getByRole("button", { name: "Set reminder" }).click();
  await expect(drawer.getByText(/Reminder saved/)).toBeVisible();
  await date.fill("2027-01-06");
  await drawer.getByRole("button", { name: "Save new date" }).click();
  await expect(
    drawer.locator('time[datetime="2027-01-06T00:00:00Z"]'),
  ).toBeVisible();
  await drawer.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Advance demo one day" }).click();
  await page.getByRole("link", { name: "Notifications" }).click();
  await expect(page.getByText(/Due Jan 6/)).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Follow-up reminders" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "View application", exact: true })
    .click();
  await drawer.getByRole("button", { name: /^Follow-up reminder/ }).click();
  await drawer.getByRole("button", { name: "Cancel reminder" }).click();
  await expect(
    drawer.getByText("Reminder cancelled", { exact: true }),
  ).toBeVisible();
  await expect(
    drawer.getByRole("region", { name: "Current stage" }),
  ).toContainText("Under Review");
  await drawer.getByRole("button", { name: "Close" }).click();
  await page.getByRole("link", { name: "Notifications" }).click();
  await expect(
    page.getByRole("heading", { name: "You’re caught up" }),
  ).toBeVisible();
});
