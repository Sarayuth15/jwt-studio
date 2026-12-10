import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { GeneratorView } from "@/features/generator/generator-view";

export const metadata: Metadata = {
  title: "JWT Generator",
  description:
    "Generate test tokens from templates with custom claims, then copy or download them. Uses only keys you provide or generate here.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={Sparkles}
        title="JWT Generator"
        description="Generate test tokens from templates with custom claims, then copy or download them. Uses only keys you provide or generate here."
      />
      <GeneratorView />
    </>
  );
}
