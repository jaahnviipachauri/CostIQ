import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

let problems: string[];

test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => {
    // The not-found test loads a missing report on purpose; the browser logs that document's 404 status.
    if (message.type() === "error" && !message.text().includes("404")) problems.push(message.text());
  });
});

test.afterEach(() => {
  expect(problems).toEqual([]);
});

const SECRET_NAME = "Project Nightjar for Acme";

/** A report made straight through the API: Claude Opus 5.5, 50,000 requests of 1,500 in and 400 out ($700 a month). */
async function createReport(request: APIRequestContext, includeNames = false) {
  const response = await request.post("/api/reports", {
    data: {
      lines: [
        {
          id: "e2e-line",
          label: SECRET_NAME,
          modelId: "claude-opus-5-5",
          requestsPerMonth: 50_000,
          inputTokens: 1_500,
          outputTokens: 400,
          task: "chat",
          quality: "good-enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0.2,
          usesCaching: false,
          usesBatch: false,
        },
      ],
      scenario: "balanced",
      assumptions: { switchTo: "quality-setting", routedShare: 0.2, inputTrim: 0.1, outputTrim: 0 },
      names: { "e2e-line": SECRET_NAME },
      includeNames,
    },
  });
  expect(response.status()).toBe(201);
  return (await response.json()) as { id: string; path: string; reference: string; url: string };
}

async function fillSupportBot(page: Page) {
  await page.goto("/workload");
  const line = page.getByRole("group", { name: "Workload 1", exact: true });
  await line.getByLabel("Requests per month").fill("50000");
  await line.getByLabel("Average input per request").fill("1500");
  await line.getByLabel("Average output per request").fill("400");
  await line.getByLabel("Input that repeats every time").fill("60");
  await line.getByLabel("Requests that can wait 24 hours").fill("20");
  await line.getByLabel("Name this workload (optional)").fill(SECRET_NAME);
  await page.getByRole("button", { name: "Calculate costs" }).last().click();
  await expect(page.getByRole("heading", { name: "Where you could spend less" })).toBeVisible();
}

test("a visitor goes from workload to a shared, read-only report with the same figures", async ({ page, context }) => {
  await fillSupportBot(page);
  const overview = page.locator('section[aria-labelledby="overview-title"]');
  // The saving counts up when it comes into view; read the figures once they have settled.
  await overview.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      overview.locator("[data-value]").evaluateAll((figures) => figures.every((figure) => figure.textContent === figure.getAttribute("data-value"))),
    )
    .toBe(true);
  const optimised = await overview.locator("div", { hasText: "Optimised monthly spend" }).locator("dd").first().textContent();
  // The saving carries a hidden copy for screen readers, so read its settled figure.
  const saving = await overview.locator("div", { hasText: "Potential annual savings" }).locator("dd [data-value]").first().getAttribute("data-value");

  await page.getByRole("button", { name: "Generate shareable report" }).click();
  const saved = page.getByText(/Report CIQ-[A-Z0-9]{4}-[A-Z0-9]{4} saved\./);
  await expect(saved).toBeVisible();
  const link = page.getByRole("textbox", { name: "Public link" });
  await expect(link).toHaveValue(/\/report\/[2-9a-km-np-z]{14}$/);
  const url = await link.inputValue();

  // Changing the workload afterwards marks the saved report as out of date, and never changes it.
  await page.getByRole("group", { name: SECRET_NAME, exact: true }).getByLabel("Requests per month").fill("90000");
  await page.getByRole("button", { name: "Calculate costs" }).last().click();
  await expect(page.getByText("Your results have changed since this report was made.")).toBeVisible();

  // A fresh visitor, with no browser storage, opens the link.
  const visitor = await context.browser()!.newContext();
  const reader = await visitor.newPage();
  await reader.goto(url);
  await expect(reader.getByRole("heading", { level: 1, name: "Cost report for Workload 1" })).toBeVisible();
  const summary = reader.locator("#summary");
  await expect(summary.getByText("$700", { exact: true })).toBeVisible();
  await expect(summary.getByText(optimised!, { exact: true })).toBeVisible();
  await expect(summary.getByText(saving!, { exact: true })).toBeVisible();
  for (const heading of [
    "What was analysed",
    "Where the money goes today",
    "Your model against cheaper alternatives",
    "What each strategy is worth here",
    "Three levels of ambition",
    "How these figures were made",
    "Where to start",
  ]) {
    await expect(reader.getByRole("heading", { name: heading })).toBeVisible();
  }
  await expect(reader.getByRole("link", { name: /list prices/ }).first()).toBeVisible();

  // Names were left out (the default), so the private name appears nowhere in the page or its metadata.
  expect(await reader.content()).not.toContain("Nightjar");
  await visitor.close();
});

test("public report data and metadata hold no private details", async ({ request }) => {
  const report = await createReport(request);
  const api = await request.get(`/api/reports/${report.id}`);
  expect(api.status()).toBe(200);
  const text = await api.text();
  // No private value: the line's name or browser ID, an address, a hashed IP or a key.
  expect(text).not.toMatch(/Nightjar|e2e-line|@|"email"|ip_?hash|api_?key|sk-ant/i);
  expect(Object.keys(JSON.parse(text).report)).not.toContain("description");

  const page = await request.get(report.path);
  const html = await page.text();
  expect(html).toContain(`<meta name="robots" content="noindex, nofollow"`);
  expect(html).toMatch(/<meta property="og:title" content="LLM cost report CIQ-/);
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/report\//);
  expect(html).not.toContain("Nightjar");

  const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  expect(image).toBeTruthy();
  const preview = await request.get(new URL(image!).pathname + new URL(image!).search);
  expect(preview.status()).toBe(200);
  expect(preview.headers()["content-type"]).toContain("image/png");
});

test("workload names appear only when the visitor opts in", async ({ page, request }) => {
  const report = await createReport(request, true);
  await page.goto(report.path);
  await expect(page.getByRole("heading", { level: 1, name: `Cost report for ${SECRET_NAME}` })).toBeVisible();
  // Even then, the preview text is built from figures only.
  expect(await page.locator('meta[property="og:description"]').getAttribute("content")).not.toContain("Nightjar");
});

test("reports cannot be changed or deleted, and bad requests are refused", async ({ request }) => {
  const report = await createReport(request);
  expect((await request.delete(`/api/reports/${report.id}`)).status()).toBe(405);
  expect((await request.put(`/api/reports/${report.id}`, { data: {} })).status()).toBe(405);
  expect((await request.get("/api/reports/not-a-real-id")).status()).toBe(400);
  expect((await request.get("/api/reports/abcdefghijkmnp")).status()).toBe(404);
  expect((await request.post("/api/reports", { data: { lines: [] } })).status()).toBe(400);
  expect((await request.post("/api/reports", { data: "not json", headers: { "Content-Type": "application/json" } })).status()).toBe(400);
});

test("a missing report shows a helpful page", async ({ page }) => {
  await page.goto("/report/abcdefghijkmnp");
  await expect(page.getByRole("heading", { name: "This report link does not open a report" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Run your own analysis" })).toBeVisible();
});

test("copy and native share work, with fallbacks when the browser blocks them", async ({ page, request }) => {
  const report = await createReport(request);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.resolve() }, configurable: true });
    Object.defineProperty(navigator, "share", { value: () => Promise.resolve(), configurable: true });
  });
  await page.goto(report.path);
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByText("Link copied.")).toBeVisible();
  await page.getByRole("button", { name: "Share…" }).click();
  await expect(page.getByText("Shared.", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in your email app" })).toHaveAttribute("href", /^mailto:\?subject=.*report%2F/);

  // A browser without the Web Share API and with a blocked clipboard.
  const blocked = await page.context().newPage();
  blocked.on("pageerror", (error) => problems.push(error.message));
  await blocked.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("denied")) }, configurable: true });
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
  });
  await blocked.goto(report.path);
  await expect(blocked.getByRole("button", { name: "Copy link" })).toBeVisible();
  await expect(blocked.getByRole("button", { name: "Share…" })).toHaveCount(0);
  await blocked.getByRole("button", { name: "Copy link" }).click();
  await expect(blocked.getByText(/Could not copy automatically/)).toBeVisible();
  await blocked.close();
});

test("email sharing says it is not set up instead of pretending to send", async ({ page, request }) => {
  const report = await createReport(request);
  await page.goto(report.path);
  await expect(page.getByText(/by email is not set up on this site/)).toBeVisible();
  const response = await request.post(`/api/reports/${report.id}/email`, { data: { to: "someone@example.com" } });
  expect(response.status()).toBe(503);
  expect(await response.json()).toEqual({ ok: false, reason: "not-configured" });
});

test("the Meterline form checks its fields, saves once, and reports a repeat", async ({ page, request }, testInfo) => {
  const report = await createReport(request);
  await page.goto(report.path);
  const form = page.locator("form", { has: page.getByRole("button", { name: "Request a consultation" }) });
  await form.getByRole("button", { name: "Request a consultation" }).click();
  await expect(form.getByText("Enter your name.")).toBeVisible();
  await expect(form.getByText("Tick the box so Meterline may contact you.")).toBeVisible();

  const email = `e2e-${testInfo.project.name}-${Date.now()}@example.com`;
  await form.getByLabel("Full name").fill("Test Person");
  await form.getByLabel("Work email").fill("not an email");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Request a consultation" }).click();
  await expect(form.getByText("Enter an email address like name@company.com.")).toBeVisible();

  await form.getByLabel("Work email").fill(email);
  await form.getByLabel("Main interest (optional)").selectOption("routing");
  await form.getByRole("button", { name: "Request a consultation" }).click();
  await expect(page.getByText("Request received.")).toBeVisible();

  const again = await request.post("/api/leads", { data: { name: "Test Person", email, consent: true, reportId: report.id } });
  expect(await again.json()).toEqual({ ok: true, duplicate: true });
});

test("the report fits a phone screen", async ({ page, request }) => {
  const report = await createReport(request);
  await page.goto(report.path);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
