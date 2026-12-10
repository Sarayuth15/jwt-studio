import { expect, fillToken, sample, test } from "./fixtures";

test.describe("Decoder", () => {
  test("decodes a valid JWT", async ({ page }) => {
    await page.goto("/decoder");
    await expect(page.getByTestId("empty-state")).toBeVisible();
    await expect(page.getByTestId("decode-not-verify")).toContainText("does NOT verify");

    await fillToken(page, `Bearer ${sample("valid")}`);
    await expect(page.getByTestId("decoded-header")).toContainText('"alg": "HS256"');
    await expect(page.getByTestId("decoded-payload")).toContainText('"sub": "user_1001"');
    await expect(page.getByTestId("decoded-payload")).toContainText('"name": "Ada Example"');
    await expect(page.getByTestId("decoded-signature")).not.toBeEmpty();
    await expect(page.getByTestId("decoded-alg")).toHaveText("HS256");
    await expect(page.getByText("Not verified")).toBeVisible();
    await expect(page.getByText("Removed the 'Bearer ' prefix before decoding.")).toBeVisible();
    await expect(page.getByTestId("structure-checks")).toContainText(
      "32 bytes, as expected for HS256",
    );
  });

  test("copies the decoded payload", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only");
    await page.goto("/decoder");
    await fillToken(page, sample("valid"));
    await page.getByRole("button", { name: "Copy payload" }).click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(JSON.parse(text)).toMatchObject({ sub: "user_1001" });
  });

  test("handles an invalid JWT gracefully", async ({ page }) => {
    await page.goto("/decoder");
    await fillToken(page, "this.is-not.a-valid+token");
    await expect(page.getByTestId("decode-error")).toBeVisible();
    await expect(page.getByTestId("decode-error")).toContainText("Could not decode this token");
    await expect(page.getByTestId("decode-result")).toHaveCount(0);

    await fillToken(page, "only-one-segment");
    await expect(page.getByTestId("decode-error")).toContainText("found 1");

    await fillToken(page, "a.b.c.d.e");
    await expect(page.getByTestId("decode-error")).toContainText("JWE");
  });

  test("flags alg:none tokens", async ({ page }) => {
    await page.goto("/decoder");
    await fillToken(page, sample("alg-none"));
    await expect(page.getByTestId("structure-checks")).toContainText("must never be accepted");
  });

  test("inspector shows registered claims and time window", async ({ page }) => {
    await page.goto("/inspector");
    await fillToken(page, sample("valid"));
    await expect(page.getByTestId("time-window")).toHaveAttribute("data-window", "active");
    await expect(page.getByTestId("time-exp")).toContainText("2100-01-01 00:00:00 UTC");
    await expect(page.getByTestId("time-exp")).toContainText("4102444800");
    await expect(page.locator('[data-field="kid"]')).toContainText("jwt-studio-sample-hs256");
    await expect(page.locator('[data-field="iss"]')).toContainText("https://auth.jwt-studio.test");

    await fillToken(page, sample("missing-claims"));
    await expect(page.getByTestId("time-window")).toHaveAttribute("data-window", "no-expiry");
    await expect(page.getByTestId("missing-claims")).toContainText("exp");
  });
});
