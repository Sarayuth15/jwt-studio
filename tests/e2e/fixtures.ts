import { expect, test as base, type Page } from "@playwright/test";
import samples from "../../src/lib/jwt/samples.data.json" with { type: "json" };

export const SAMPLE_SECRET = samples.secret;
export const sample = (id: string) => {
  const s = samples.samples.find((x) => x.id === id);
  if (!s) throw new Error(`unknown sample ${id}`);
  return s.token;
};

/**
 * Every test fails if the page sends any request to a non-local origin, or if
 * an uncaught page error occurs. This continuously verifies the privacy claim.
 */
export const test = base.extend<{ externalRequests: string[] }>({
  externalRequests: [
    async ({ page }, use) => {
      const external: string[] = [];
      const errors: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (["data:", "blob:"].includes(url.protocol)) return;
        if (!["127.0.0.1", "localhost"].includes(url.hostname)) external.push(url.origin);
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use(external);
      expect(external, "no requests may leave the local origin").toEqual([]);
      expect(errors, "no uncaught page errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export async function fillToken(page: Page, value: string, testId = "token-input") {
  await page.getByTestId(testId).fill(value);
}
