import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { VerifyView } from "@/features/verify/verify-view";

export const metadata: Metadata = {
  title: "Verify Signature",
  description:
    "Cryptographically verify a token with an HMAC secret or a public key, against an explicit algorithm allow-list.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={ShieldCheck}
        title="Verify Signature"
        description="Cryptographically verify a token with an HMAC secret or a public key, against an explicit algorithm allow-list."
      />
      <VerifyView />
    </>
  );
}
