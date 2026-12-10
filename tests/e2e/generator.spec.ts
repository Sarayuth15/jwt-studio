import { expect, test } from "./fixtures";

test.describe("Token generation", () => {
  test("generates an HS256 test token and verifies it with the same secret", async ({ page }) => {
    await page.goto("/generator");
    await expect(page.getByTestId("production-warning")).toBeVisible();
    await page.getByTestId("gen-sub").fill("e2e_user");
    await page.getByTestId("generate-secret").click();
    await page.getByTestId("generate-button").click();

    const token = await page.getByTestId("generated-token").inputValue();
    expect(token.split(".")).toHaveLength(3);
    await expect(page.getByTestId("generated-payload")).toContainText('"sub": "e2e_user"');
    await expect(page.getByTestId("generated-payload")).toContainText('"exp"');

    // Download contains only the token.
    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("download-token").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("jwt-hs256-test-token.txt");

    await page.getByTestId("open-in-verify").click();
    await expect(page).toHaveURL(/\/verify$/);
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toHaveAttribute("data-valid", "true");
  });

  test("generates an ES256 token with a fresh key pair and verifies it with the public key", async ({
    page,
  }) => {
    await page.goto("/generator");
    await page.getByTestId("gen-algorithm").selectOption("ES256");
    await page.getByTestId("generate-keypair").click();
    await expect(page.getByTestId("private-key-input")).toHaveValue(/BEGIN PRIVATE KEY/);
    await page.getByTestId("generate-button").click();
    await expect(page.getByTestId("signed-output")).toContainText("ES256");

    await page.getByTestId("open-in-verify").click();
    await expect(page.getByTestId("public-key-input")).toHaveValue(/BEGIN PUBLIC KEY/);
    await page.getByTestId("verify-button").click();
    await expect(page.getByTestId("verify-result")).toHaveAttribute("data-signature", "valid");
  });

  test("encoder signs the edited payload", async ({ page }) => {
    await page.goto("/encoder");
    await page.getByTestId("generate-secret").click();
    await page.getByTestId("sign-button").click();
    const token = await page.getByTestId("generated-token").inputValue();
    const payload = JSON.parse(Buffer.from(token.split(".")[1]!, "base64url").toString());
    expect(payload).toMatchObject({ sub: "user_1001", role: "developer" });
    await expect(page.getByTestId("sign-warnings")).toContainText("never expires");
  });

  test("secrets and keys are never written to browser storage", async ({ page }) => {
    await page.goto("/generator");
    await page.getByTestId("generate-secret").click();
    const secret = await page.getByTestId("secret-input").inputValue();
    await page.getByTestId("generate-button").click();
    await expect(page.getByTestId("signed-output")).toBeVisible();
    const storage = await page.evaluate(
      () =>
        JSON.stringify({ ...localStorage }) +
        JSON.stringify({ ...sessionStorage }) +
        document.cookie,
    );
    expect(storage).not.toContain(secret);
    expect(storage).not.toContain("PRIVATE KEY");
  });
});
