import { expect, test } from "@playwright/test";
import { createSeed } from "../src/data/seed";
import { STORAGE_KEY } from "../src/data/storage";

test("a corrupt snapshot and an empty tracker reset without clearing unrelated storage", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate((key) => {
    localStorage.setItem(key, "{");
    localStorage.setItem("unrelated", "keep");
  }, STORAGE_KEY);
  await page.reload();
  await expect(page.getByRole("status")).toContainText(
    "The saved demo could not be loaded.",
  );
  await expect(page.getByRole("rowheader")).toHaveCount(8);
  const reset = page.getByRole("button", { name: "Reset demo", exact: true });
  await reset.click();
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(
    await page.evaluate(
      (key) => [localStorage.getItem(key), localStorage.getItem("unrelated")],
      STORAGE_KEY,
    ),
  ).toEqual([null, "keep"]);

  await page.evaluate(
    ({ key, snapshot }) => localStorage.setItem(key, snapshot),
    {
      key: STORAGE_KEY,
      snapshot: JSON.stringify({ ...createSeed(), applications: [] }),
    },
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "No tracked applications" }),
  ).toBeVisible();
  await page
    .getByRole("region", { name: "Applications" })
    .getByRole("button", { name: "Reset demo" })
    .click();
  await expect(page.getByRole("rowheader")).toHaveCount(8);
  expect(await page.evaluate(() => localStorage.getItem("unrelated"))).toBe(
    "keep",
  );
});

test("after a quota error, updates remain usable in memory and reload starts from the saved state", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (item, value) {
      if (item === key)
        throw new DOMException("Quota exceeded", "QuotaExceededError");
      return write.call(this, item, value);
    };
    localStorage.setItem("unrelated", "keep");
  }, STORAGE_KEY);
  await page.goto("/");
  const northstar = page.getByRole("row", { name: /Northstar Labs/ });
  await page
    .getByRole("button", { name: "Simulate assessment update" })
    .click();
  await expect(page.getByRole("status")).toContainText(
    "Changes are kept in this tab until reload.",
  );
  await expect(northstar).toContainText("Assessment");
  await page.getByRole("link", { name: /^Notifications/ }).click();
  await page
    .getByRole("button", { name: /Assessment invitation received/ })
    .click();
  await page.getByRole("button", { name: /Mark complete/ }).click();
  await expect(page.getByRole("dialog").getByText(/^Completed/)).toBeVisible();
  await page.reload();
  await expect(northstar).toContainText("Under Review");
  expect(
    await page.evaluate(
      (key) => [localStorage.getItem(key), localStorage.getItem("unrelated")],
      STORAGE_KEY,
    ),
  ).toEqual([null, "keep"]);
});
