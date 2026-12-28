import { expect, test } from "@playwright/test";

test("the static build loads the foundation and discloses fictional data", async ({
  page,
}) => {
  const errors: string[] = [];
  const requestOrigins = new Set<string>();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    requestOrigins.add(new URL(request.url()).origin);
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Application Journey" }),
  ).toBeVisible();
  await expect(page.getByText("Prototype with made-up data")).toBeVisible();
  expect(errors).toEqual([]);
  expect([...requestOrigins]).toEqual([new URL(page.url()).origin]);
});
