import { expect, test, type Page } from "@playwright/test";

async function fillLine(page: Page, position: number, values: [requests: string, input: string, output: string]) {
  const line = page.getByRole("group", { name: `Workload ${position}`, exact: true });
  await line.getByLabel("Requests per month").fill(values[0]);
  await line.getByLabel("Average input per request").fill(values[1]);
  await line.getByLabel("Average output per request").fill(values[2]);
}

const calculate = (page: Page) => page.getByRole("button", { name: "Calculate current spend" }).click();

let problems: string[];

test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
});

test.afterEach(() => {
  expect(problems).toEqual([]);
});

test("a visitor goes from the landing page to a saved, priced workload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Analyse My AI Spend" }).first().click();
  await expect(page).toHaveURL("/workload");

  await calculate(page);
  await expect(page.getByText("3 fields need a correction.")).toBeVisible();
  await expect(page.getByLabel("Requests per month")).toBeFocused();

  await fillLine(page, 1, ["50k", "2,000", "500"]);
  await calculate(page);
  const summary = page.getByRole("region", { name: "Your current spend" });
  // Claude Opus 5.5: 100M input tokens at $4 plus 25M output tokens at $20.
  await expect(summary.getByText("$900", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "Add another workload" }).click();
  await expect(page.getByRole("group", { name: "Workload 2", exact: true }).getByLabel("Provider")).toBeFocused();
  await fillLine(page, 2, ["1000", "10", "1"]);

  await page.reload();
  await expect(page.getByLabel("Requests per month")).toHaveCount(2);
  await expect(page.getByLabel("Requests per month").first()).toHaveValue("50k");
  await expect(page.getByLabel("Requests per month").last()).toHaveValue("1000");

  await page.getByRole("button", { name: "Remove Workload 2" }).click();
  await expect(page.getByLabel("Requests per month")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Remove Workload 1" })).toBeDisabled();
});

test("changing an input clears the old total", async ({ page }) => {
  await page.goto("/workload");
  await fillLine(page, 1, ["50k", "2000", "500"]);
  await calculate(page);
  await expect(page.getByText("$900", { exact: true }).first()).toBeVisible();
  await page.getByLabel("Requests per month").fill("60k");
  await expect(page.getByText("$900", { exact: true })).toHaveCount(0);
});

test("the plain-English box says it is not connected", async ({ page }) => {
  await page.goto("/workload");
  await page.getByLabel("Workload description").fill("We run a chatbot");
  await expect(page.getByText("16 / 2,000")).toBeVisible();
  await expect(page.getByRole("button", { name: "Fill in the form" })).toBeDisabled();
  await expect(page.getByText("Not connected yet.")).toBeVisible();
});

for (const path of ["/", "/workload"]) {
  test(`${path} fits its screen and its section links work`, async ({ page }) => {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const footer = page.getByRole("navigation", { name: "Footer" });
    for (const href of await footer.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) {
      const response = await page.goto(href);
      expect(response === null || response.ok()).toBe(true);
      const hash = new URL(href, page.url()).hash;
      if (hash) await expect(page.locator(hash)).toBeAttached();
    }
  });
}

test("the health check reports a missing database honestly", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(await response.json()).toEqual({ status: "ok", database: "not-configured" });
});
