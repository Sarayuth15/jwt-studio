import { expect, fillToken, sample, test } from "./fixtures";

test("compares two tokens", async ({ page }) => {
  await page.goto("/compare");
  await fillToken(page, sample("valid"), "token-a");
  await fillToken(page, sample("custom-claims"), "token-b");

  await expect(page.getByTestId("compare-result")).toBeVisible();
  await expect(page.getByTestId("compare-alg")).toContainText("Same");
  const payload = page.getByTestId("diff-payload");
  await expect(payload.locator('[data-key="sub"]')).toHaveAttribute("data-status", "changed");
  await expect(payload.locator('[data-key="roles"]')).toHaveAttribute("data-status", "added");
  await expect(payload.locator('[data-key="name"]')).toHaveAttribute("data-status", "removed");
  await expect(page.getByTestId("compare-signature")).toContainText("Different");

  // Same content, different signature: must not be called equivalent.
  const [h, p] = sample("valid").split(".");
  await fillToken(page, `${h}.${p}.${"A".repeat(43)}`, "token-b");
  await expect(page.getByTestId("signature-note")).toContainText(
    "does NOT mean the signatures are equivalent",
  );
});

test.describe("Token history", () => {
  test("is disabled by default, needs consent, and can delete, clear and disable", async ({
    page,
  }) => {
    await page.goto("/history");
    await expect(page.getByTestId("history-disabled")).toBeVisible();

    // Saving while disabled does not store anything.
    await page.goto("/decoder");
    await fillToken(page, sample("valid"));
    await page.getByTestId("save-to-history").click();
    await expect(page.getByText("Token history is off")).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("jwt-studio:history:v1"))).toBeNull();

    // Enable with explicit consent.
    await page.goto("/history");
    await page.getByTestId("enable-history").click();
    await expect(page.getByRole("alertdialog")).toContainText("Store JWTs in this browser?");
    await page.getByTestId("confirm-enable-history").click();
    await expect(page.getByTestId("history-enabled")).toBeVisible();

    // Save two tokens.
    for (const id of ["valid", "expired"]) {
      await page.goto("/decoder");
      await fillToken(page, sample(id));
      await page.getByTestId("save-to-history").click();
      await expect(page.getByText("Token saved to local history")).toBeVisible();
    }
    await page.goto("/history");
    await expect(page.getByTestId("history-entry")).toHaveCount(2);

    // Delete one.
    await page.getByTestId("delete-entry").first().click();
    await expect(page.getByTestId("history-entry")).toHaveCount(1);

    // Clear all.
    await page.getByTestId("clear-history").click();
    await page.getByTestId("clear-history-confirm").click();
    await expect(page.getByTestId("history-entry")).toHaveCount(0);
    await expect(page.getByTestId("history-enabled")).toBeVisible();

    // Disable: consent and data are removed.
    await page.getByTestId("disable-history").click();
    await page.getByTestId("disable-history-confirm").click();
    await expect(page.getByTestId("history-disabled")).toBeVisible();
    const keys = await page.evaluate(() =>
      Object.keys(localStorage).filter((k) => k.startsWith("jwt-studio:history")),
    );
    expect(keys).toEqual([]);
  });
});

test("security headers are served", async ({ request }) => {
  const response = await request.get("/decoder");
  const csp = response.headers()["content-security-policy"];
  expect(csp).toContain("connect-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});
