import { AppSidebar, MobileHeader } from "@/components/layout/app-sidebar";
import { PrivacyNotice } from "@/components/layout/privacy-notice";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
        </main>
        <footer className="border-t px-4 py-4 sm:px-6 lg:px-8">
          <PrivacyNotice className="mx-auto max-w-6xl" />
        </footer>
      </div>
    </div>
  );
}
