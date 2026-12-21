import { expect, test, type Page } from "@playwright/test";

async function fillLine(page: Page, position: number, values: [requests: string, input: string, output: string]) {
  const line = page.getByRole("group", { name: `Workload ${position}`, exact: true });
  await line.getByLabel("Requests per month").fill(values[0]);
  await line.getByLabel("Average input per request").fill(values[1]);
  await line.getByLabel("Average output per request").fill(values[2]);
}

const calculate = (page: Page) => page.getByRole("button", { name: "Calculate costs" }).last().click();

/** The brief's example as the server returns it, with the input tokens left out. */
const extracted = {
  ok: true,
  lines: [
    {
      name: "Support chatbot",
      summary: "Customer support chatbot for an e-commerce site",
      provider: "OpenAI",
      modelId: "gpt-6.1-terra",
      requestsPerMonth: 50_000,
      inputTokens: null,
      outputTokens: 400,
      task: "chat",
      quality: null,
      repeatedPrefixPercent: null,
      batchablePercent: null,
      inferred: ["task"],
    },
  ],
  notes: ["You did not say how many input tokens each request uses."],
};

async function mockIntake(page: Page, status: number, body: unknown, delayMs = 0) {
  await page.route("**/api/intake", async (route) => {
    if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs));
    await route.fulfill({ status, json: body });
  });
}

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
  // The hero's call to action; the same link closes the invoice further down.
  await page.getByRole("main").getByRole("link", { name: "Run your own audit" }).first().click();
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

test("editing an input updates the total straight away", async ({ page }) => {
  await page.goto("/workload");
  await fillLine(page, 1, ["50k", "2000", "500"]);
  await calculate(page);
  const summary = page.getByRole("region", { name: "Your current spend" });
  await expect(summary.getByText("$900", { exact: true })).toBeVisible();
  await page.getByLabel("Requests per month").fill("60k");
  // 120M input tokens at $4 plus 30M output tokens at $20.
  await expect(summary.getByText("$1,080", { exact: true })).toBeVisible();
  await page.getByLabel("Requests per month").fill("");
  await expect(summary.getByText("Fix the highlighted field")).toBeVisible();
});

test("a description becomes reviewed form fields before any cost is shown", async ({ page }) => {
  await mockIntake(page, 200, extracted, 400);
  await page.goto("/workload");
  await page.getByRole("button", { name: /^Support chatbot/ }).click();
  await expect(page.getByLabel("Workload description")).toHaveValue(/50,000 requests every month/);
  await page.getByRole("button", { name: "Analyse workload" }).click();
  await expect(page.getByRole("button", { name: "Analysing…" })).toBeDisabled();
  // The pulse shows only while the request is really open, and claims no steps it cannot see.
  const pulse = page.getByRole("status").filter({ hasText: "Reading your description and filling in the form." });
  await expect(pulse).toBeVisible();
  await expect(page.locator("form[aria-busy=true]")).toHaveCount(1);

  await expect(page.getByRole("heading", { name: "Check what we filled in" })).toBeFocused();
  await expect(pulse).toHaveCount(0);
  await expect(page.getByText("You did not say how many input tokens each request uses.")).toBeVisible();
  const line = page.getByRole("group", { name: "Support chatbot" });
  await expect(line.getByLabel("Model")).toHaveValue("gpt-6.1-terra");
  await expect(line.getByLabel("Requests per month")).toHaveValue("50,000");
  await expect(line.getByLabel("Average input per request")).toHaveValue("");
  await expect(line.getByLabel("Average input per request")).toHaveAccessibleName(/Missing/);
  await expect(line.getByLabel("Type of task")).toHaveAccessibleName(/Inferred/);
  await expect(page.getByRole("region", { name: "Your current spend" }).getByText("$")).toHaveCount(0);

  await page.getByRole("button", { name: "Calculate costs" }).first().click();
  await expect(page.getByText("1 field needs a correction.")).toBeVisible();
  await expect(line.getByLabel("Average input per request")).toBeFocused();

  await line.getByLabel("Average input per request").fill("1,500");
  await expect(line.getByLabel("Average input per request")).not.toHaveAccessibleName(/Missing/);
  await calculate(page);
  // GPT-6.1 Terra: 75M input tokens at $1 plus 20M output tokens at $5.
  const summary = page.getByRole("region", { name: "Your current spend" });
  await expect(summary.getByText("$175", { exact: true })).toBeVisible();
  await expect(summary.getByText("$2,100", { exact: true })).toBeVisible();
  const breakdown = page.getByRole("article", { name: "Support chatbot breakdown" });
  await expect(breakdown.getByText("75,000,000")).toBeVisible();
  await expect(breakdown.getByText("$0.0035")).toBeVisible();
});

test("undo puts back what was there before the description", async ({ page }) => {
  await mockIntake(page, 200, extracted);
  await page.goto("/workload");
  await fillLine(page, 1, ["123", "456", "789"]);
  await page.getByLabel("Workload description").fill("Our support bot gets 50k requests a month on GPT-6.1 Terra.");
  await page.getByRole("button", { name: "Analyse workload" }).click();
  await expect(page.getByLabel("Requests per month")).toHaveValue("50,000");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByLabel("Requests per month")).toHaveValue("123");
  await expect(page.getByLabel("Workload description")).toBeFocused();
});

test("an intake failure keeps the text and points to the form", async ({ page }) => {
  await mockIntake(page, 429, { ok: false, reason: "rate-limited" });
  await page.goto("/workload");
  await page.getByLabel("Workload description").fill("We run a chatbot with 1,000 requests a day.");
  await expect(page.getByText("43 / 2,000")).toBeVisible();
  await page.getByRole("button", { name: "Analyse workload" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "10 descriptions in the last hour" })).toBeVisible();
  // Chrome logs every 4xx response; this one is the point of the test.
  problems = problems.filter((problem) => !problem.includes("status of 429"));
  await expect(page.getByLabel("Workload description")).toHaveValue("We run a chatbot with 1,000 requests a day.");
  await expect(page.getByLabel("Requests per month")).toBeEditable();
});

test("the landing invoice prices a sample and follows the strategy toggles", async ({ page }) => {
  await page.goto("/");
  const diff = page.getByRole("group", { name: "Changes to the sample bill" });
  await expect(diff.getByText("$1,400.00 → $91.49")).toBeVisible();

  const toggle = page.getByRole("button", { name: /Switch model/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(diff.getByText("$1,400.00 → $346.37")).toBeVisible();

  await page.getByRole("button", { name: "Tear off unnecessary spend" }).click();
  await expect(page.getByRole("button", { name: "Restore waste" })).toHaveAttribute("aria-pressed", "true");
});

test("the hero states the promise and its pulse draws the same sample the subtotal shows", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your AI spending.Under control.");
  await expect(page.getByText("Understand your LLM API costs, compare models")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "How COSTIQ works" })).toHaveAttribute("href", "#how");

  // The pulse is drawn from the engine's sample audit, so its figures match the sample subtotal.
  const pulse = page.getByRole("figure", { name: /Intelligence pulse/ });
  await expect(pulse.getByRole("listitem")).toHaveCount(5);
  await expect(pulse.getByRole("listitem").nth(1)).toContainText("Model$350−$1,050");
  await expect(pulse.getByText("$1,400 → $91")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Sample subtotal" }).getByText("$91.49").first()).toBeAttached();
});

test("the desk's flickering grid runs only where the desk shows, hidden from screen readers", async ({ page }) => {
  await page.goto("/");
  const width = page.viewportSize()?.width ?? 0;
  const canvas = page.locator(".desk-mat canvas");
  if (width >= 1024) {
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute("aria-hidden", "true");
    await expect(canvas).toHaveCSS("pointer-events", "none");
  } else {
    // On phones the sheet covers the desk, so nothing is drawn behind it.
    await expect(canvas).toHaveCount(0);
  }
});

test("a description typed on the landing page is analysed on the workload page, never put in the URL", async ({ page }) => {
  await mockIntake(page, 200, extracted);
  const text = "We run a chatbot with 50,000 requests a month on GPT-6.1 Terra.";
  await page.goto("/");
  await page.getByLabel("Line 00 · Describe your workload").fill(text);
  await page.getByRole("button", { name: "Run cost audit →" }).click();

  await expect(page).toHaveURL("/workload");
  await expect(page.getByRole("heading", { name: "Check what we filled in" })).toBeVisible();
  await expect(page.getByLabel("Workload description")).toHaveValue(text);
  expect(page.url()).not.toContain("chatbot");
});

test("the intake endpoint refuses empty and over-long text before any AI call", async ({ request }) => {
  const empty = await request.post("/api/intake", { data: { description: "  " } });
  expect(empty.status()).toBe(422);
  expect(await empty.json()).toEqual({ ok: false, reason: "empty" });

  const long = await request.post("/api/intake", { data: { description: "x".repeat(2_001) } });
  expect(long.status()).toBe(413);
  expect(await long.json()).toEqual({ ok: false, reason: "too-long" });
});

test("the price page lists every provider with its source", async ({ page }) => {
  await page.goto("/models");
  for (const provider of ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Together AI", "Groq"]) {
    await expect(page.getByRole("heading", { name: provider, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("link", { name: /^Pricing page, checked/ })).toHaveCount(7);
  await expect(page.getByRole("rowheader", { name: /GPT-6.1 Terra/ })).toBeVisible();
});

test("the workflow step routes lead to the workbench, and /r/ is a short report link", async ({ request }) => {
  for (const path of ["/analyze", "/review", "/analysis", "/compare", "/report"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(new URL(response.headers().location, "http://x").pathname, path).toBe("/workload");
  }
  const short = await request.get("/r/abcdefghjkmnpq", { maxRedirects: 0 });
  expect(short.status()).toBe(307);
  expect(new URL(short.headers().location, "http://x").pathname).toBe("/report/abcdefghjkmnpq");
});

for (const path of ["/", "/workload", "/models"]) {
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

test("pages and API replies carry the basic security headers", async ({ request }) => {
  for (const path of ["/", "/workload", "/api/health"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["permissions-policy"], path).toBe("camera=(), microphone=(), geolocation=()");
  }
});

test("the health check reports a missing database honestly", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(await response.json()).toEqual({ status: "ok", database: "not-configured" });
});

test.describe("optimisation dashboard", () => {
  async function priceSupportBot(page: Page) {
    await page.goto("/workload");
    await expect(page.getByRole("heading", { name: "Where you could spend less" })).toHaveCount(0);
    await fillLine(page, 1, ["50000", "1500", "400"]);
    const line = page.getByRole("group", { name: "Workload 1", exact: true });
    await line.getByLabel("Input that repeats every time").fill("60");
    await line.getByLabel("Requests that can wait 24 hours").fill("20");
    await calculate(page);
    await expect(page.getByRole("heading", { name: "Where you could spend less" })).toBeVisible();
  }

  test("with reduced motion, figures and bars show their final values at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await priceSupportBot(page);
    const saving = page.locator('section[aria-labelledby="overview-title"] [data-value]').first();
    await saving.scrollIntoViewIfNeeded();
    expect(await saving.textContent()).toBe(await saving.getAttribute("data-value"));
    await expect(page.locator("[data-ticking]")).toHaveCount(0);
    await page.locator("#chart-title").scrollIntoViewIfNeeded();
    await expect(page.locator('[data-motion="bar"]').first()).toHaveCSS("transform", "none");
  });

  test("a screen reader gets the real saving before the figure has counted up", async ({ page }) => {
    await priceSupportBot(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    const overview = page.locator('section[aria-labelledby="overview-title"]');
    const settled = await overview.locator("[data-value]").first().getAttribute("data-value");
    expect(settled).toMatch(/^\$[1-9]/);
    const heard = await overview.ariaSnapshot();
    expect(heard).toContain(settled!);
    expect(heard).not.toMatch(/Potential annual savings[^$]*\$0\b/);
  });

  test("leads with the saving, names one change to start with, and links every results section", async ({ page }) => {
    await priceSupportBot(page);
    const overview = page.locator('section[aria-labelledby="overview-title"]');
    await expect(overview.getByText("Cost per request")).toBeVisible();
    const first = page.getByRole("complementary", { name: /a year$/ });
    await expect(first.getByText("Start here")).toBeVisible();
    await expect(first.getByRole("link", { name: "See what it involves" })).toHaveAttribute("href", /^#opportunity-/);
    const contents = page.getByRole("navigation", { name: "Results sections" });
    for (const href of await contents.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")!))) {
      await expect(page.locator(href)).toHaveCount(1);
    }
  });

  test("shows calculated savings that follow the chosen scenario", async ({ page }) => {
    await priceSupportBot(page);
    const overview = page.getByRole("region", { name: "Cost overview" }).or(page.locator('section[aria-labelledby="overview-title"]'));
    // Claude Opus 5.5: 75M input × $4 + 20M output × $20 = $700 a month.
    await expect(overview.getByText("$700", { exact: true })).toBeVisible();
    await expect(overview.getByText("$8,400", { exact: true })).toBeVisible();

    const optimised = overview.locator("div", { hasText: "Optimised monthly spend" }).locator("dd").first();
    await overview.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        overview.locator("[data-value]").evaluateAll((figures) => figures.every((figure) => figure.textContent === figure.getAttribute("data-value"))),
      )
      .toBe(true);
    const balanced = await optimised.textContent();
    await page.getByText("Conservative", { exact: true }).click();
    await expect(optimised).not.toHaveText(balanced!);
    await expect(page.getByText("Off in this scenario.").first()).toBeVisible();

    await page.getByLabel("One-off cost to make the changes").fill("1000");
    await expect(page.getByText(/pays back in about|never pays back/)).toBeVisible();
  });

  test("filters the model comparison and says when nothing matches", async ({ page }) => {
    await priceSupportBot(page);
    const table = page.getByRole("region", { name: /Monthly cost of/ });
    await expect(table.getByRole("row", { name: /Claude Opus 5.5/ })).toBeVisible();
    await page.getByLabel("Provider", { exact: true }).last().selectOption("OpenAI");
    await expect(table.getByRole("row", { name: /Claude Haiku/ })).toHaveCount(0);
    await expect(table.getByRole("row", { name: /GPT-6/ }).first()).toBeVisible();

    // No Mistral model reaches the frontier tier for chat, so this filter leaves only the current model.
    await page.getByRole("group", { name: "Workload 1", exact: true }).getByLabel("Must stay frontier").check();
    await page.getByLabel("Provider", { exact: true }).last().selectOption("Mistral");
    await expect(page.getByText("No other model matches these filters.")).toBeVisible();
    await page.getByRole("button", { name: "Show every model" }).click();
    await expect(table.getByRole("row", { name: /Mistral Large/ })).toBeVisible();
    await page.getByLabel("Provider", { exact: true }).last().selectOption("all");

    await expect(page.getByText(/Provisional|Benchmark match/).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "How these numbers were made" })).toBeVisible();
  });
});
