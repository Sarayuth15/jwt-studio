import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { LearnView } from "@/features/learn/learn-view";

export const metadata: Metadata = {
  title: "JWT Learning Center",
  description:
    "Beginner-friendly explanations of JSON Web Tokens, signing, claims and common security mistakes.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={BookOpen}
        title="JWT Learning Center"
        description="Everything you need to read, issue and verify JSON Web Tokens safely – with practical examples."
      />
      <LearnView />
    </>
  );
}
