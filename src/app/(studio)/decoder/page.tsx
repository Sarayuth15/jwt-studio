import type { Metadata } from "next";
import { Unlock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DecoderView } from "@/features/decoder/decoder-view";

export const metadata: Metadata = {
  title: "JWT Decoder",
  description:
    "Decode a JSON Web Token into its header, payload and signature. Decoding is instant and local – and it does not verify anything.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={Unlock}
        title="JWT Decoder"
        description="Decode a JSON Web Token into its header, payload and signature. Decoding is instant and local – and it does not verify anything."
      />
      <DecoderView />
    </>
  );
}
