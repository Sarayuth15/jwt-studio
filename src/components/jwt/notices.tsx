import Link from "next/link";
import { ShieldAlert, ShieldQuestion, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function DecodeIsNotVerifyNotice() {
  return (
    <Alert variant="info" data-testid="decode-not-verify">
      <ShieldQuestion />
      <AlertTitle>Decoding does NOT verify the signature</AlertTitle>
      <AlertDescription>
        <p>
          Anyone can create a token with any header and payload. Decoding only reads the
          Base64URL-encoded JSON – it proves nothing about who issued the token. Use{" "}
          <Link href="/verify" className="text-primary font-medium underline underline-offset-2">
            Verify Signature
          </Link>{" "}
          with the issuer&apos;s key before trusting any claim.
        </p>
      </AlertDescription>
    </Alert>
  );
}

export function ProductionSecretWarning() {
  return (
    <Alert variant="warning" data-testid="production-warning">
      <TriangleAlert />
      <AlertTitle>Use test keys only</AlertTitle>
      <AlertDescription>
        <p>
          Do not paste real production secrets or private keys. Keys are kept in memory for this tab
          only and are never stored or sent anywhere, but a browser tab is not a key-management
          system. Generated tokens are for development and testing – never use them for production
          authentication without proper key management and a security review.
        </p>
      </AlertDescription>
    </Alert>
  );
}

export function SignatureIsNotAuthorizationNotice() {
  return (
    <Alert variant="default">
      <ShieldAlert />
      <AlertTitle>A valid signature is not authorization</AlertTitle>
      <AlertDescription>
        <p>
          A valid signature only shows the token was issued by a holder of the key and has not been
          modified. Your application must still check the audience, issuer, expiry, scopes/roles and
          revocation before granting access.
        </p>
      </AlertDescription>
    </Alert>
  );
}
