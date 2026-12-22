import { ShieldAlert, ShieldQuestion, TriangleAlert } from "lucide-react";
import { T } from "@/components/i18n/t";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function DecodeIsNotVerifyNotice() {
  return (
    <Alert variant="info" data-testid="decode-not-verify">
      <ShieldQuestion />
      <AlertTitle>
        <T id="Decoding does NOT verify the signature" />
      </AlertTitle>
      <AlertDescription>
        <p>
          <T id="Anyone can create a token with any header and payload. Decoding only reads the Base64URL-encoded JSON – it proves nothing about who issued the token. Use <link>Verify Signature</link> with the issuer's key before trusting any claim." />
        </p>
      </AlertDescription>
    </Alert>
  );
}

export function ProductionSecretWarning() {
  return (
    <Alert variant="warning" data-testid="production-warning">
      <TriangleAlert />
      <AlertTitle>
        <T id="Use test keys only" />
      </AlertTitle>
      <AlertDescription>
        <p>
          <T id="Do not paste real production secrets or private keys. Keys are kept in memory for this tab only and are never stored or sent anywhere, but a browser tab is not a key-management system. Generated tokens are for development and testing – never use them for production authentication without proper key management and a security review." />
        </p>
      </AlertDescription>
    </Alert>
  );
}

export function SignatureIsNotAuthorizationNotice() {
  return (
    <Alert variant="default">
      <ShieldAlert />
      <AlertTitle>
        <T id="A valid signature is not authorization" />
      </AlertTitle>
      <AlertDescription>
        <p>
          <T id="A valid signature only shows the token was issued by a holder of the key and has not been modified. Your application must still check the audience, issuer, expiry, scopes/roles and revocation before granting access." />
        </p>
      </AlertDescription>
    </Alert>
  );
}
