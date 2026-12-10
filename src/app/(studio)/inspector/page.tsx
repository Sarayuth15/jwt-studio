import type { Metadata } from "next";
import { FileSearch } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { InspectorView } from "@/features/inspector/inspector-view";

export const metadata: Metadata = {
  title: "JWT Inspector",
  description:
    "Algorithm, key id, registered claims and timestamps in Unix, UTC and local time – plus whether the token is currently within its validity window.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={FileSearch}
        title="JWT Inspector"
        description="Algorithm, key id, registered claims and timestamps in Unix, UTC and local time – plus whether the token is currently within its validity window."
      />
      <InspectorView />
    </>
  );
}
