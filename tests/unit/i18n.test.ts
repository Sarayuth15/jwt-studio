import { afterEach, describe, expect, it, vi } from "vitest";
import { km, type MessageId } from "@/lib/i18n/km";
import { LOCALE_KEY, LOCALE_SCRIPT, resolveLocale } from "@/lib/i18n/locale";
import { duration, msg } from "@/lib/i18n/message";
import { parseRichText } from "@/lib/i18n/rich-text";
import { formatLocalTime, formatMessage, formatRelative, lookup } from "@/lib/i18n/translate";
import { validateClaims } from "@/lib/jwt/claims";
import { JwtStudioError } from "@/lib/jwt/errors";
import { decodeJwt } from "@/lib/jwt/parse";
import { validateForSigning } from "@/lib/jwt/encode";
import { SAMPLE_TOKENS } from "@/lib/jwt/samples";
import { jsonObjectText, zodIssueMessages } from "@/lib/jwt/schemas";
import { clearAllLocalData } from "@/lib/storage/settings";

const KHMER = /[\u1780-\u17FF]/;
const entries = Object.entries(km);
const markers = (text: string) => (text.match(/\{\w+\}|<\/?\w+>/g) ?? []).sort();

describe("Khmer catalogue", () => {
  it("keeps every placeholder and tag, with balanced markup", () => {
    for (const [source, translation] of entries) {
      expect(markers(translation), source).toEqual(markers(source));
      expect(() => parseRichText(translation), source).not.toThrow();
      expect(translation.trim(), source).not.toBe("");
    }
  });

  it("translates every sentence", () => {
    const untranslated = entries.filter(([id, text]) => /\w \w.*\.$/.test(id) && !KHMER.test(text));
    expect(untranslated).toEqual([]);
  });

  it("covers values that are only looked up at runtime", () => {
    for (const { title } of SAMPLE_TOKENS) expect(lookup("km", title)).toMatch(KHMER);
    const payload = { iss: 1, sub: 1, aud: 1, exp: "x", nbf: -1, iat: "x", jti: 1 };
    const header = { kid: 1, typ: 1, cty: 1, b64: 1, crit: 1, jku: 1, x5u: 1 };
    for (const run of [
      () => validateForSigning("HS256", {}, payload),
      () => validateForSigning("HS256", header, {}),
    ]) {
      try {
        run();
        expect.unreachable();
      } catch (error) {
        const detail = (error as JwtStudioError).detail;
        expect(formatMessage("km", detail)).not.toMatch(/must|is not|should/);
      }
    }
  });
});

describe("messages", () => {
  it("formats nested messages and durations per language", () => {
    const message = msg("Expired {duration} ago.", { duration: duration(3660) });
    expect(formatMessage("en", message)).toBe("Expired 1h 1m ago.");
    expect(formatMessage("km", message)).toBe("បានផុតកំណត់ 1 ម៉ោង 1 នាទី មុន។");
    expect(formatRelative(0, 30, "km")).toBe("30 វិនាទី មុន");
  });

  it("writes Khmer dates without relying on browser locale data", () => {
    expect(formatLocalTime("km", 1735689600, "UTC")).toBe("1 មករា 2025 00:00:00 UTC");
    expect(lookup("km", formatLocalTime("km", 1e20))).toBe("ក្រៅដែនកំណត់");
  });

  it("never expands placeholders that arrive inside a value", () => {
    const message = msg("typ is '{typ}'.", { typ: "{typ}{constructor}" });
    expect(formatMessage("en", message)).toBe("typ is '{typ}{constructor}'.");
  });

  it("falls back to the source text for unknown ids", () => {
    expect(lookup("km", "toString")).toBe("toString");
    expect(lookup("km", "Not in the catalogue" as MessageId)).toBe("Not in the catalogue");
  });

  it("translates service results without changing their meaning", () => {
    const decoded = decodeJwt("a.b");
    if (decoded.ok) throw new Error("expected an error");
    expect(formatMessage("en", decoded.error.message)).toContain("found 2");
    expect(formatMessage("km", decoded.error.message)).toMatch(/រកឃើញ 2/);

    const report = validateClaims({ exp: 1 }, { now: 100_000 });
    for (const r of report.results) expect(formatMessage("km", r.message)).toMatch(KHMER);

    const parsed = jsonObjectText("Payload").safeParse("[1]");
    if (parsed.success) throw new Error("expected an error");
    const [issue] = zodIssueMessages(parsed.error, "Claim");
    expect(formatMessage("en", issue!)).toBe("Payload must be a JSON object.");
    expect(formatMessage("km", issue!)).toMatch(KHMER);
  });
});

describe("rich text", () => {
  it("parses nested tags and leaves unknown markup as text", () => {
    expect(parseRichText("a <strong>b <code>c</code></strong> <img>")).toEqual([
      "a ",
      { tag: "strong", children: ["b ", { tag: "code", children: ["c"] }] },
      " <img>",
    ]);
    expect(() => parseRichText("<code>x")).toThrow();
  });
});

describe("language preference", () => {
  afterEach(() => vi.unstubAllGlobals());

  const cases: [string | null, string, "en" | "km"][] = [
    [null, "en-US", "en"],
    [null, "km-KH", "km"],
    [null, "kmr", "en"],
    ["en", "km-KH", "en"],
    ["km", "en-US", "km"],
    ["xx", "en-US", "en"],
  ];

  it.each(cases)("saved %j with browser %s gives %s, also before paint", (saved, browser, want) => {
    expect(resolveLocale(saved, browser)).toBe(want);

    const root = { lang: "en", setAttribute: vi.fn(), removeAttribute: vi.fn() };
    vi.stubGlobal("localStorage", { getItem: (k: string) => (k === LOCALE_KEY ? saved : null) });
    vi.stubGlobal("navigator", { language: browser });
    vi.stubGlobal("document", { documentElement: root });
    vi.stubGlobal("setTimeout", vi.fn());
    new Function(LOCALE_SCRIPT)();
    expect(root.lang).toBe(want);
    expect(root.setAttribute).toHaveBeenCalledTimes(want === "km" ? 1 : 0);
  });

  it("is removed by “Clear all local data”", () => {
    const data = new Map([
      [LOCALE_KEY, "km"],
      ["unrelated", "1"],
    ]);
    clearAllLocalData({
      get length() {
        return data.size;
      },
      key: (i: number) => [...data.keys()][i] ?? null,
      removeItem: (k: string) => void data.delete(k),
    } as Storage);
    expect([...data.keys()]).toEqual(["unrelated"]);
  });
});
