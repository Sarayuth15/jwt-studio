/** Zod schemas for user-provided JWT headers, payloads and form values. */
import { z } from "zod";
import { msg, type Message } from "@/lib/i18n/message";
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
export const jsonObjectText = (section: "Header" | "Payload") =>
  z.string().transform((text, ctx) => {
    const name = msg(section);
    const addIssue = (detail: Message) =>
      ctx.addIssue({ code: "custom", message: detail.id, params: { detail } });
    if (!text.trim()) {
      addIssue(msg("{section} JSON is empty.", { section: name }));
      return z.NEVER;
    }
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (error) {
      addIssue(
        error instanceof SyntaxError
          ? msg("{section} is not valid JSON: {reason}", { section: name, reason: error.message })
          : msg("{section} is not valid JSON.", { section: name }),
      );
      return z.NEVER;
    }
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      addIssue(msg("{section} must be a JSON object.", { section: name }));
      return z.NEVER;
    }
    return value as Record<string, unknown>;
  });

/**
 * One message per problem, e.g. `Claim 'exp' must be a number`. The `error` texts
 * of the schemas above are translated as catalogue ids.
 */
export function zodIssueMessages(error: z.ZodError, subject: "Header" | "Claim"): Message[] {
  return error.issues.map((issue) => {
    if (issue.code === "custom" && issue.params?.detail) return issue.params.detail as Message;
    return msg("{subject} '{path}' {problem}.", {
      subject: msg(subject),
      path: issue.path.join("."),
      problem: { id: issue.message },
    });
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
