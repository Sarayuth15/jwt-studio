import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EncoderView } from "@/features/encoder/encoder-view";

export const metadata: Metadata = {
  title: "JWT Encoder",
  description:
    "Edit the header and payload as JSON and sign with HMAC, RSA, RSA-PSS, ECDSA or EdDSA using your own test key.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={PenLine}
        title="JWT Encoder"
        description="Edit the header and payload as JSON and sign with HMAC, RSA, RSA-PSS, ECDSA or EdDSA using your own test key."
      />
      <EncoderView />
    </>
  );
}
