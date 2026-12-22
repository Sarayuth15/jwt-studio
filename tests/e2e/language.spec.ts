import type { Page } from "@playwright/test";
import { km } from "../../src/lib/i18n/km";
import { expect, fillToken, sample, test } from "./fixtures";

const LOCALE_KEY = "jwt-studio:locale:v1";
const useKhmer = (page: Page) =>
  page.addInitScript((key) => localStorage.setItem(key, "km"), LOCALE_KEY);

const HEADINGS = {
  "/dashboard": "JWT Studio Dashboard",
  "/decoder": "JWT Decoder",
  "/inspector": "JWT Inspector",
  "/encoder": "JWT Encoder",
  "/verify": "Verify Signature",
  "/claims": "Claims Validator",
  "/generator": "JWT Generator",
  "/compare": "JWT Compare",
  "/history": "Token History",
  "/learn": "JWT Learning Center",
  "/settings": "Settings",
  "/about": "About JWT Studio",
} as const;

test("switching language keeps the token and survives navigation and reload", async ({ page }) => {
  await page.goto("/decoder");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await fillToken(page, sample("valid"));

  await page.getByTestId("language-toggle").filter({ visible: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "km");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(km["JWT Decoder"]);
  await expect(page.getByTestId("token-input")).toHaveValue(sample("valid"));
  await expect(page.getByTestId("decoded-payload")).toContainText('"sub": "user_1001"');
  await expect(page).toHaveTitle(`${km["JWT Decoder"]} · JWT Studio`);

  await page
    .getByRole("navigation", { name: km["Main"] })
    .getByRole("link", { name: km["Settings"], exact: true })
    .click();
  await expect(page).toHaveTitle(`${km["Settings"]} · JWT Studio`);

  await page.reload();
  await expect(page.getByTestId("locale-km")).toHaveAttribute("aria-checked", "true");
  await page.getByTestId("locale-en").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Settings");
  await expect(page).toHaveTitle("Settings · JWT Studio");
});

test("every page is shown in Khmer", async ({ page }) => {
  await useKhmer(page);
  for (const [route, heading] of Object.entries(HEADINGS)) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      km[heading as (typeof HEADINGS)[keyof typeof HEADINGS]],
    );
    await expect(page.locator("html"), route).not.toHaveAttribute("data-locale-pending");
    // No visible English sentence is left behind (4+ consecutive Latin words).
    const text = await page.locator("body").innerText();
    const english = text.match(/(?:\b[a-z]{2,}\b[ ,]+){3,}\b[a-z]{2,}\b/gi) ?? [];
    expect(
      english.filter((s) => !/^exp, nbf|^exp, iat|^RS, PS, ES|^BEGIN [A-Z ]+ KEY$/.test(s)),
      route,
    ).toEqual([]);
  }
});

test("results already on screen follow a language switch", async ({ page }) => {
  await page.goto("/verify");
  await page.getByTestId("token-input-sample").selectOption("expired");
  await page.getByTestId("verify-button").click();
  await expect(page.locator('[data-claim="exp"]')).toContainText("Expired");

  await page.getByTestId("language-toggle").filter({ visible: true }).click();
  await expect(page.getByTestId("verify-verdict")).toHaveText(
    km["Signature verified, but claim validation failed"],
  );
  await expect(page.locator('[data-claim="exp"]')).toContainText("បានផុតកំណត់");
  await expect(page.locator('[data-claim="exp"]')).toContainText("2025-01-01 01:00:00 UTC");
});

test("the prerendered English text is never visible to Khmer users", async ({ page }) => {
  await useKhmer(page);
  await page.addInitScript(() => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    const sample = () => {
      const h1 = document.querySelector("h1");
      if (h1?.checkVisibility({ visibilityProperty: true })) seen.push(h1.textContent ?? "");
      if (seen.length < 20) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto("/decoder");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(km["JWT Decoder"]);
  const seen = () => page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  await expect.poll(async () => (await seen()).length).toBeGreaterThanOrEqual(20);
  expect(new Set(await seen())).toEqual(new Set([km["JWT Decoder"]]));
});

test.describe("with a Khmer browser", () => {
  test.use({ locale: "km-KH" });

  test("defaults to Khmer until the user picks English", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "km");
    await page.getByTestId("language-toggle").click();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("JSON Web Tokens");
  });
});
