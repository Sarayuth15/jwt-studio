import { expect, fillToken, sample, SAMPLE_SECRET, test } from "./fixtures";

test.describe("Signature verification", () => {
  test("verifies a valid signature", async ({ page }) => {
    await page.goto("/verify");
    await page.getByTestId("token-input-sample").selectOption("valid");
    await expect(page.getByTestId("detected-alg")).toHaveText("HS256");
    await expect(page.getByTestId("secret-input")).toHaveValue(SAMPLE_SECRET);
    await page.getByTestId("verify-button").click();
    const result = page.getByTestId("verify-result");
    await expect(result).toHaveAttribute("data-signature", "valid");
    await expect(result).toHaveAttribute("data-valid", "true");
    await expect(page.getByTestId("verify-verdict")).toHaveText(
      "Signature verified and claims valid",
    );
  });

  test("rejects an invalid (tampered) signature", async ({ page }) => {
    await page.goto("/verify");
    await page.getByTestId("token-input-sample").selectOption("invalid-signature");
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toHaveAttribute("data-signature", "invalid");
    await expect(page.getByTestId("verify-verdict")).toHaveText("Invalid signature");
    await expect(
      page.getByText("Skipped – claims from an unverified token cannot be trusted."),
    ).toBeVisible();
  });

  test("rejects a wrong secret", async ({ page }) => {
    await page.goto("/verify");
    await fillToken(page, sample("valid"));
    await page
      .getByTestId("secret-input")
      .fill("a-completely-different-secret-of-sufficient-length");
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toHaveAttribute("data-signature", "invalid");
  });

  test("never accepts alg:none", async ({ page }) => {
    await page.goto("/verify");
    await page.getByTestId("token-input-sample").selectOption("alg-none");
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toHaveAttribute("data-signature", "error");
    await expect(page.getByTestId("verify-result")).toContainText(
      "Unsigned tokens are always rejected",
    );
  });

  test("refuses a public key for an HMAC token (algorithm confusion)", async ({ page }) => {
    await page.goto("/verify");
    await fillToken(page, sample("valid"));
    await page.getByTestId("mode-public").click();
    await page
      .getByTestId("public-key-input")
      .fill("-----BEGIN PUBLIC KEY-----\nMFkw\n-----END PUBLIC KEY-----");
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toContainText(
      "A public key must never be used as an HMAC secret",
    );
  });

  test("enforces the allowed-algorithm list", async ({ page }) => {
    await page.goto("/verify");
    await page.getByTestId("token-input-sample").selectOption("valid");
    await page.getByRole("checkbox", { name: "Allow HS256" }).click();
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toContainText("not in your allowed algorithms");
  });

  test("validates an expired token: signature valid, claims invalid", async ({ page }) => {
    await page.goto("/verify");
    await page.getByTestId("token-input-sample").selectOption("expired");
    await page.getByTestId("verify-button").click();
    const result = page.getByTestId("verify-result");
    await expect(result).toHaveAttribute("data-signature", "valid");
    await expect(result).toHaveAttribute("data-valid", "false");
    await expect(page.locator('[data-claim="exp"]')).toHaveAttribute("data-status", "invalid");
    await expect(page.locator('[data-claim="exp"]')).toContainText("Expired");
  });

  test("claims validator flags expired tokens and checks issuer/audience", async ({ page }) => {
    await page.goto("/claims");
    await fillToken(page, sample("expired"));
    await expect(page.getByTestId("claims-summary")).toHaveAttribute("data-ok", "false");
    await expect(page.locator('[data-claim="exp"]')).toHaveAttribute("data-status", "invalid");
    await expect(page.getByText("Not performed on this page")).toBeVisible();

    await fillToken(page, sample("valid"));
    await page.getByTestId("expected-issuer").fill("https://auth.jwt-studio.test");
    await page.getByTestId("expected-audience").fill("someone-else");
    await expect(page.locator('[data-claim="iss"]')).toHaveAttribute("data-status", "valid");
    await expect(page.locator('[data-claim="aud"]')).toHaveAttribute("data-status", "invalid");
  });
});
