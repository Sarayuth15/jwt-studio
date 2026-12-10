import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/features/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Theme, validation defaults and local data. Preferences are stored in this browser only.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        icon={Settings}
        title="Settings"
        description="Theme, validation defaults and local data. Preferences are stored in this browser only."
      />
      <SettingsView />
    </>
  );
}
