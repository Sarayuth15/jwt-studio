"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NAV_GROUPS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { Brand } from "./brand";
import { LanguageToggle } from "./language-toggle";
import { ThemeToggle } from "./theme-toggle";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <nav aria-label={t("Main")} className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <p className="text-muted-foreground px-2 text-xs font-medium tracking-wide uppercase">
            {t(group.label)}
          </p>
          {group.items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "hover:bg-accent hover:text-accent-foreground flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                  active ? "bg-accent text-accent-foreground font-medium" : "text-foreground/80",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {t(item.label)}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function LocalOnlyBadge() {
  const { t } = useI18n();
  return (
    <div className="bg-background/60 text-muted-foreground flex items-start gap-2 rounded-md border p-2.5 text-xs">
      <ShieldCheck className="text-success mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{t("Processing happens locally in your browser. No server APIs.")}</span>
    </div>
  );
}

export function AppSidebar() {
  return (
    <aside className="bg-sidebar sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r p-4 lg:flex">
      <div className="flex items-center justify-between">
        <Brand href="/dashboard" />
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
      <NavLinks />
      <div className="mt-auto">
        <LocalOnlyBadge />
      </div>
    </aside>
  );
}

export function MobileHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <header className="bg-background/95 sticky top-0 z-40 flex h-14 items-center justify-between border-b px-4 backdrop-blur lg:hidden">
      <Brand href="/dashboard" />
      <div className="flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label={t("Open navigation menu")}>
              <Menu />
            </Button>
          </DialogTrigger>
          <DialogContent side="left" className="gap-6 overflow-y-auto p-4">
            <DialogTitle className="sr-only">{t("Navigation")}</DialogTitle>
            <DialogDescription className="sr-only">{t("JWT Studio tools")}</DialogDescription>
            <Brand href="/dashboard" />
            <NavLinks onNavigate={() => setOpen(false)} />
            <LocalOnlyBadge />
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
