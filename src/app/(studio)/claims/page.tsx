import type { Metadata } from "next";
import { ListChecks } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ClaimsView } from "@/features/claims/claims-view";

export const metadata: Metadata = {
  title: "Claims Validator",
  description:
    "Validate exp, nbf, iat, iss, aud, sub and jti – clearly separated from structural checks and signature verification.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={ListChecks}
        title="Claims Validator"
        description="Validate exp, nbf, iat, iss, aud, sub and jti – clearly separated from structural checks and signature verification."
      />
      <ClaimsView />
    </>
  );
}
