/** Zod schemas for user-provided JWT headers, payloads and form values. */
import { z } from "zod";
import { SUPPORTED_ALGORITHMS } from "./algorithms";

const numericDate = z
  .number({ error: "must be a number (seconds since epoch)" })
  .nonnegative({ error: "must not be negative" });

export const registeredClaimsSchema = z
  .object({
    iss: z.string({ error: "must be a string" }).optional(),
    sub: z.string({ error: "must be a string" }).optional(),
    aud: z
      .union([z.string(), z.array(z.string())], { error: "must be a string or array of strings" })
      .optional(),
    exp: numericDate.optional(),
    nbf: numericDate.optional(),
    iat: numericDate.optional(),
    jti: z.string({ error: "must be a string" }).optional(),
  })
  .loose();

export const signingHeaderSchema = z
  .object({
    alg: z.enum(SUPPORTED_ALGORITHMS, { error: "must be a supported signing algorithm" }),
    typ: z.string({ error: "must be a string" }).optional(),
    kid: z.string({ error: "must be a string" }).optional(),
    cty: z.string({ error: "must be a string" }).optional(),
    b64: z.never({ error: "is not supported (unencoded payloads are not JWTs)" }).optional(),
    crit: z.never({ error: "is not supported by JWT Studio's encoder" }).optional(),
    jku: z.never({ error: "should not be set on test tokens (remote key URL)" }).optional(),
    x5u: z.never({ error: "should not be set on test tokens (remote key URL)" }).optional(),
  })
  .loose();

/** Parse a JSON text into an object, with friendly errors. */
export const jsonObjectText = (section: string) =>
  z.string().transform((text, ctx) => {
    if (!text.trim()) {
      ctx.addIssue({ code: "custom", message: `${section} JSON is empty.` });
      return z.NEVER;
    }
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (error) {
      ctx.addIssue({
        code: "custom",
        message: `${section} is not valid JSON${error instanceof SyntaxError ? `: ${error.message}` : "."}`,
      });
      return z.NEVER;
    }
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      ctx.addIssue({ code: "custom", message: `${section} must be a JSON object.` });
      return z.NEVER;
    }
    return value as Record<string, unknown>;
  });

/** Format zod issues as one line per problem: `exp must be a number`. */
export function formatZodIssues(error: z.ZodError, prefix = ""): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.join(".");
    return `${prefix}${path ? `'${path}' ` : ""}${issue.message}`;
  });
}

export const settingsSchema = z.object({
  clockToleranceSec: z.number().int().min(0).max(3600).catch(0),
  defaultLifetimeMinutes: z.number().int().min(1).max(525_600).catch(60),
  defaultAllowedAlgorithms: z.array(z.enum(SUPPORTED_ALGORITHMS)).catch([]),
  showLocalTime: z.boolean().catch(true),
});

export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  clockToleranceSec: 0,
  defaultLifetimeMinutes: 60,
  defaultAllowedAlgorithms: [],
  showLocalTime: true,
};
