import type { Metadata } from "next";
import { Info } from "lucide-react";
import { T } from "@/components/i18n/t";
import { PageHeader } from "@/components/layout/page-header";
import { PRIVACY_NOTICE } from "@/components/layout/privacy-notice";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About JWT Studio",
  description: "Privacy model, security design and known limitations of JWT Studio.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        icon={Info}
        title="About JWT Studio"
        description="A professional, privacy-first JWT toolkit for software engineers."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              <T id="Privacy model" />
            </CardTitle>
            <CardDescription>
              <T id={PRIVACY_NOTICE} />
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <T id="There is no backend, API route or database. Pages are static; all JWT work runs in your browser with the Web Crypto API via <code>jose</code>." />
              </li>
              <li>
                <T id="A Content-Security-Policy with <code>connect-src 'self'</code> makes the browser refuse network requests to any other origin." />
              </li>
              <li>
                <T id="No analytics, no third-party scripts, no CDN: even the Monaco editor is served from this site." />
              </li>
              <li>
                <T id="Secrets and private keys live in React state for the current tab only and are never written to storage, URLs or files." />
              </li>
              <li>
                <T id="Token history is opt-in, stores only JWT strings, and can be cleared or disabled at any time." />
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>
              <T id="Security design" />
            </CardTitle>
            <CardDescription>
              <T id="Guardrails built into verification and signing." />
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <T id="Verification requires an explicit allow-list; <code>alg: none</code> is always rejected." />
              </li>
              <li>
                <T id="Key type must match the algorithm family – a public key is never used as an HMAC secret." />
              </li>
              <li>
                <T id="Private keys are refused on the verification page; only public keys or JWKS are accepted." />
              </li>
              <li>
                <T id="Decoding, claim validation and signature verification are reported as separate steps." />
              </li>
              <li>
                <T id="Error messages never echo token contents or key material." />
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              <T id="Known limitations" />
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground text-sm">
            <ul className="list-disc space-y-1.5 pl-4">
              <li>
                <T id="Encrypted tokens (JWE) are detected but cannot be decrypted." />
              </li>
              <li>
                <T id="Remote JWKS URLs are intentionally not fetched; paste the JWKS JSON instead." />
              </li>
              <li>
                <T id="PKCS#1 (<code>BEGIN RSA PRIVATE KEY</code>) and SEC1 (<code>BEGIN EC PRIVATE KEY</code>) PEMs must be converted to PKCS#8/SPKI." />
              </li>
              <li>
                <T id="EdDSA supports Ed25519 and needs a browser with Web Crypto Ed25519 support (current Chrome, Edge, Firefox and Safari)." />
              </li>
              <li>
                <T id="Revocation and replay checks (<code>jti</code>) need server-side state and are out of scope." />
              </li>
              <li>
                <T id="A browser tab is not a key-management system: use test keys only." />
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
