import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { JsonView } from "@/components/jwt/json-view";

export const metadata: Metadata = {
  title: "JWT Learning Center",
  description:
    "Beginner-friendly explanations of JSON Web Tokens, signing, claims and common security mistakes.",
};

const SECTIONS = [
  ["what", "What is a JWT?"],
  ["structure", "JWT structure"],
  ["header", "Header"],
  ["payload", "Payload"],
  ["signature", "Signature"],
  ["base64url", "Base64URL encoding"],
  ["signing-vs-encryption", "Signing vs encryption"],
  ["access-vs-refresh", "Access vs refresh tokens"],
  ["claims", "Registered claims"],
  ["algorithms", "Symmetric vs asymmetric"],
  ["mistakes", "Common security mistakes"],
] as const;

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20">
      <Card>
        <CardContent className="[&_code]:bg-muted flex flex-col gap-3 text-sm leading-relaxed [&_code]:rounded [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[12px]">
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            {title}
          </h2>
          {children}
        </CardContent>
      </Card>
    </section>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre className="bg-muted/40 overflow-x-auto rounded-md border p-3 font-mono text-[12px] leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

export default function LearnPage() {
  return (
    <>
      <PageHeader
        icon={BookOpen}
        title="JWT Learning Center"
        description="Everything you need to read, issue and verify JSON Web Tokens safely – with practical examples."
      />
      <div className="grid gap-6 lg:grid-cols-[13rem_1fr]">
        <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start">
          <ol className="flex flex-wrap gap-x-4 gap-y-1 text-sm lg:flex-col">
            {SECTIONS.map(([id, title], i) => (
              <li key={id}>
                <a href={`#${id}`} className="text-muted-foreground hover:text-foreground">
                  {i + 1}. {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex min-w-0 flex-col gap-6">
          <Section id="what" title="1. What is a JWT?">
            <p>
              A <strong>JSON Web Token</strong> (RFC 7519) is a compact, URL-safe string that
              carries a set of statements – called <em>claims</em> – about a subject, usually a
              user. A server signs the token so that anyone holding the right key can later check
              that it was issued by that server and has not been changed.
            </p>
            <p>
              JWTs are commonly used as <strong>bearer tokens</strong>: whoever presents the token
              gets the access it grants, a bit like a concert ticket. That is why tokens must be
              kept secret in transit (HTTPS) and at rest.
            </p>
            <Code>
              {"Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyXzEwMDEifQ.Kx2…"}
            </Code>
          </Section>

          <Section id="structure" title="2. JWT structure">
            <p>A signed JWT (a JWS in compact form) has three Base64URL parts joined by dots:</p>
            <p className="bg-muted/40 rounded-md border p-3 font-mono text-[13px]">
              <span className="text-jwt-header">header</span>.
              <span className="text-jwt-payload">payload</span>.
              <span className="text-jwt-signature">signature</span>
            </p>
            <p>
              The signature is computed over the exact bytes{" "}
              <code>base64url(header) + &quot;.&quot; + base64url(payload)</code>. Change a single
              character in the header or payload and the signature no longer matches.
            </p>
          </Section>

          <Section id="header" title="3. Header">
            <p>The header (JOSE header) describes how the token is secured.</p>
            <JsonView
              value={{ alg: "RS256", typ: "JWT", kid: "2025-key-1" }}
              label="Example header"
            />
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <code>alg</code> – the signing algorithm. Verifiers must not blindly trust it (see
                mistakes below).
              </li>
              <li>
                <code>typ</code> – media type, usually <code>JWT</code> (or <code>at+jwt</code> for
                OAuth access tokens).
              </li>
              <li>
                <code>kid</code> – key id, a hint for which key to use from the issuer&apos;s key
                set (JWKS).
              </li>
            </ul>
          </Section>

          <Section id="payload" title="4. Payload">
            <p>
              The payload is a JSON object of claims. It is <strong>encoded, not encrypted</strong>{" "}
              – anyone can read it.
            </p>
            <JsonView
              value={{
                iss: "https://auth.example.test",
                sub: "user_1001",
                aud: "orders-api",
                iat: 1735689600,
                exp: 1735690500,
                scope: "orders:read",
              }}
              label="Example payload"
            />
            <p>Never put passwords, secrets or sensitive personal data in a JWT payload.</p>
          </Section>

          <Section id="signature" title="5. Signature">
            <p>
              The signature proves <strong>integrity and origin</strong>: the token was produced by
              someone holding the signing key and has not been modified. For HS256 it is an HMAC;
              for RS256/ES256/EdDSA it is a digital signature made with a private key and checked
              with the matching public key.
            </p>
            <Code>
              {'signature = HMAC-SHA256(secret, base64url(header) + "." + base64url(payload))'}
            </Code>
            <p>
              Without the key, the signature is just random-looking bytes. That is why a decoder can
              show you the payload but can never tell you whether the token is genuine – use{" "}
              <Link href="/verify" className="text-primary underline underline-offset-2">
                Verify Signature
              </Link>{" "}
              for that.
            </p>
          </Section>

          <Section id="base64url" title="6. Base64URL encoding">
            <p>
              Base64URL is Base64 with a URL-safe alphabet: <code>+</code> becomes <code>-</code>,{" "}
              <code>/</code> becomes <code>_</code>, and the <code>=</code> padding is removed. It
              makes binary data safe to put in URLs and HTTP headers. It is <strong>not</strong>{" "}
              encryption: it can be reversed by anyone.
            </p>
            <Code>{'{"alg":"HS256"}  →  eyJhbGciOiJIUzI1NiJ9'}</Code>
          </Section>

          <Section id="signing-vs-encryption" title="7. Signing vs encryption">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-3">
                <p className="font-medium">Signed JWT (JWS) – 3 parts</p>
                <p className="text-muted-foreground">
                  Anyone can read it; only the key holder can create a valid one. Protects
                  integrity, not confidentiality.
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="font-medium">Encrypted JWT (JWE) – 5 parts</p>
                <p className="text-muted-foreground">
                  Only the holder of the decryption key can read it. Use when the payload itself is
                  confidential.
                </p>
              </div>
            </div>
            <p>
              Most access tokens are signed, not encrypted. JWT Studio works with signed tokens
              (JWS).
            </p>
          </Section>

          <Section id="access-vs-refresh" title="8. Access token vs refresh token">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Access token</strong> – short-lived (minutes), sent with every API request,
                checked by the API. Often a JWT.
              </li>
              <li>
                <strong>Refresh token</strong> – long-lived, sent only to the authorization server
                to obtain new access tokens. Should be revocable, rotated on use and stored more
                carefully (e.g. an HttpOnly cookie). Often opaque rather than a JWT.
              </li>
            </ul>
            <p>
              Keeping access tokens short-lived limits the damage if one leaks, because JWTs are
              hard to revoke before they expire.
            </p>
          </Section>

          <Section id="claims" title="9. Registered claims">
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs">
                  <tr>
                    <th className="px-3 py-2">Claim</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[
                    ["iss", "Issuer", "Who created and signed the token."],
                    ["sub", "Subject", "Who the token is about (usually a user id)."],
                    [
                      "aud",
                      "Audience",
                      "Who the token is meant for. An API must reject tokens for other audiences.",
                    ],
                    ["exp", "Expiration", "NumericDate after which the token must be rejected."],
                    ["nbf", "Not Before", "NumericDate before which the token must be rejected."],
                    ["iat", "Issued At", "When the token was issued."],
                    [
                      "jti",
                      "JWT ID",
                      "Unique id; lets servers detect replays or revoke single tokens.",
                    ],
                  ].map(([c, n, m]) => (
                    <tr key={c}>
                      <td className="px-3 py-2 font-mono">{c}</td>
                      <td className="px-3 py-2">{n}</td>
                      <td className="text-muted-foreground px-3 py-2">{m}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              A NumericDate is the number of <strong>seconds</strong> (not milliseconds) since
              1970-01-01 UTC.
            </p>
          </Section>

          <Section id="algorithms" title="10. Symmetric vs asymmetric algorithms">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border p-3">
                <p className="font-medium">Symmetric – HS256/384/512</p>
                <p className="text-muted-foreground">
                  One shared secret both signs and verifies. Every verifier can also mint tokens.
                  Use long random secrets (≥ 256 bits for HS256).
                </p>
              </div>
              <div className="rounded-md border p-3">
                <p className="font-medium">Asymmetric – RS, PS, ES, EdDSA</p>
                <p className="text-muted-foreground">
                  A private key signs; the public key only verifies. Ideal when many services verify
                  tokens from one issuer, typically via a JWKS endpoint.
                </p>
              </div>
            </div>
          </Section>

          <Section id="mistakes" title="11. Common JWT security mistakes">
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                <strong>Treating decoding as verification.</strong> <code>jwt.decode()</code> trusts
                nothing. Always verify.
              </li>
              <li>
                <strong>
                  Accepting <code>alg: none</code>.
                </strong>{" "}
                Unsigned tokens must always be rejected.
              </li>
              <li>
                <strong>
                  Trusting the token&apos;s <code>alg</code>.
                </strong>{" "}
                Pin the expected algorithms on the server. Otherwise an attacker can switch RS256 to
                HS256 and &quot;sign&quot; with your <em>public</em> key as the HMAC secret
                (algorithm confusion).
              </li>
              <li>
                <strong>Weak HMAC secrets.</strong> Short or guessable secrets can be brute-forced
                offline from a single token.
              </li>
              <li>
                <strong>
                  Not checking <code>aud</code> and <code>iss</code>.
                </strong>{" "}
                A token for service A must not work on service B.
              </li>
              <li>
                <strong>
                  Missing or very long <code>exp</code>.
                </strong>{" "}
                Leaked tokens stay usable until they expire.
              </li>
              <li>
                <strong>Sensitive data in the payload.</strong> The payload is readable by anyone
                holding the token.
              </li>
              <li>
                <strong>
                  Trusting <code>jku</code>, <code>x5u</code> or embedded <code>jwk</code> headers.
                </strong>{" "}
                Fetch keys only from locations you configured.
              </li>
              <li>
                <strong>Storing tokens carelessly.</strong> localStorage is readable by any script
                on the page (XSS). Prefer short lifetimes and HttpOnly cookies where possible.
              </li>
              <li>
                <strong>Confusing signature validity with authorization.</strong> A valid token
                still needs scope/role checks.
              </li>
            </ol>
          </Section>
        </div>
      </div>
    </>
  );
}
