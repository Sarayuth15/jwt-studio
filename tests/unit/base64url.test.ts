import { describe, expect, it } from "vitest";
import {
  Base64UrlError,
  base64UrlToBytes,
  bytesToBase64Url,
  decodeBase64UrlUtf8,
  encodeBase64UrlUtf8,
  isBase64Url,
} from "@/lib/jwt/base64url";

describe("base64url", () => {
  it("round-trips UTF-8 text including non-ASCII characters", () => {
    const text = '{"name":"សួស្តី 👋","ok":true}';
    const encoded = encodeBase64UrlUtf8(text);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeBase64UrlUtf8(encoded)).toBe(text);
  });

  it("matches Node's base64url encoding", () => {
    const bytes = new Uint8Array(Array.from({ length: 256 }, (_, i) => i));
    expect(bytesToBase64Url(bytes)).toBe(Buffer.from(bytes).toString("base64url"));
    expect(Array.from(base64UrlToBytes(bytesToBase64Url(bytes)))).toEqual(Array.from(bytes));
  });

  it("decodes the RFC 7515 example header", () => {
    expect(decodeBase64UrlUtf8("eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9")).toBe(
      '{"typ":"JWT",\r\n "alg":"HS256"}',
    );
  });

  it("rejects standard Base64 characters and padding", () => {
    expect(() => base64UrlToBytes("ab+c")).toThrow(Base64UrlError);
    expect(() => base64UrlToBytes("ab/c")).toThrow(/alphabet/);
    expect(() => base64UrlToBytes("YQ==")).toThrow(/padding/);
  });

  it("rejects impossible lengths", () => {
    expect(() => base64UrlToBytes("abcde")).toThrow(/length/);
    expect(isBase64Url("abcde")).toBe(false);
    expect(isBase64Url("abcd")).toBe(true);
  });

  it("rejects invalid UTF-8", () => {
    const invalid = bytesToBase64Url(new Uint8Array([0xff, 0xfe, 0xfd]));
    expect(() => decodeBase64UrlUtf8(invalid)).toThrow(/UTF-8/);
  });

  it("handles empty input", () => {
    expect(base64UrlToBytes("")).toHaveLength(0);
    expect(bytesToBase64Url(new Uint8Array())).toBe("");
  });
});
