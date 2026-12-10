import { expect, test } from "./fixtures";

/** [route, page heading, navigation label] */
const ROUTES: [string, string, string][] = [
  ["/dashboard", "JWT Studio Dashboard", "Dashboard"],
  ["/decoder", "JWT Decoder", "Decoder"],
  ["/inspector", "JWT Inspector", "Inspector"],
  ["/encoder", "JWT Encoder", "Encoder"],
  ["/verify", "Verify Signature", "Verify Signature"],
  ["/claims", "Claims Validator", "Claims Validator"],
  ["/generator", "JWT Generator", "Generator"],
  ["/compare", "JWT Compare", "Compare"],
  ["/history", "Token History", "History"],
  ["/learn", "JWT Learning Center", "Learning Center"],
  ["/settings", "Settings", "Settings"],
  ["/about", "About JWT Studio", "About"],
];

test("landing page links to the dashboard and shows the privacy notice", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("JSON Web Tokens");
  await expect(page.getByTestId("privacy-notice")).toContainText(
    "JWT Studio processes tokens locally in your browser.",
  );
  await page.getByTestId("cta-dashboard").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("JWT Studio Dashboard");
});

test("every route renders its page heading", async ({ page }) => {
  for (const [route, heading] of ROUTES) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("sidebar / mobile navigation reaches every tool", async ({ page, isMobile }) => {
  await page.goto("/dashboard");
  for (const [route, heading, label] of ROUTES.slice(1)) {
    if (isMobile) {
      await page.getByRole("button", { name: "Open navigation menu" }).click();
      await page.getByRole("dialog").getByRole("link", { name: label, exact: true }).click();
    } else {
      await page
        .getByRole("navigation", { name: "Main" })
        .getByRole("link", { name: label, exact: true })
        .click();
    }
    await expect(page).toHaveURL(new RegExp(`${route}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
});

test("dashboard quick start hands the token to the decoder in memory", async ({ page }) => {
  await page.goto("/dashboard");
  await page.getByTestId("quick-token-sample").selectOption("valid");
  await page.getByTestId("quick-decode").click();
  await expect(page).toHaveURL(/\/decoder$/);
  // The token is not placed in the URL.
  expect(page.url()).not.toContain("eyJ");
  await expect(page.getByTestId("decoded-payload")).toContainText("user_1001");
});

test("unknown routes show a 404 page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page could not be found");
});
