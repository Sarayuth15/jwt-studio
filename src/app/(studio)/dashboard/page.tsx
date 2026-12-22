import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  LayoutDashboard,
  type LucideIcon,
  ShieldCheck,
  ShieldQuestion,
  TriangleAlert,
} from "lucide-react";
import { T } from "@/components/i18n/t";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QuickStart } from "@/features/dashboard/quick-start";
import type { MessageId } from "@/lib/i18n/km";
import { NAV_GROUPS } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "All JWT Studio tools in one place.",
};

const tips: { icon: LucideIcon; text: MessageId }[] = [
  {
    icon: ShieldQuestion,
    text: "Decoding is not verification. Anyone can create a token with any claims.",
  },
  {
    icon: ShieldCheck,
    text: "Always verify with an explicit algorithm allow-list. Never accept alg: none.",
  },
  {
    icon: TriangleAlert,
    text: "A valid signature is not authorization: check aud, iss, exp and scopes too.",
  },
];

export default function DashboardPage() {
  const groups = NAV_GROUPS.filter((g) => g.label !== "Overview");
  return (
    <>
      <PageHeader
        icon={LayoutDashboard}
        title="JWT Studio Dashboard"
        description="Decode, inspect, sign, verify, validate and compare JSON Web Tokens – locally in your browser."
      />

      <QuickStart />

      <div className="grid gap-3 md:grid-cols-3">
        {tips.map(({ icon: Icon, text }) => (
          <div key={text} className="bg-card flex items-start gap-3 rounded-lg border p-3 text-sm">
            <Icon className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <T id={text} />
            </span>
          </div>
        ))}
      </div>

      {groups.map((group) => (
        <section
          key={group.label}
          className="flex flex-col gap-3"
          aria-labelledby={`group-${group.label}`}
        >
          <h2
            id={`group-${group.label}`}
            className="text-muted-foreground text-sm font-medium tracking-wide uppercase"
          >
            <T id={group.label} />
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group focus-visible:ring-ring/50 rounded-xl focus-visible:ring-[3px] focus-visible:outline-none"
                  data-testid={`tool-card-${item.href.slice(1)}`}
                >
                  <Card className="group-hover:border-primary/50 h-full transition-colors">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Icon className="text-primary size-4" aria-hidden />
                        <T id={item.label} />
                        <ArrowRight
                          className="text-muted-foreground ml-auto size-4 opacity-0 transition-opacity group-hover:opacity-100"
                          aria-hidden
                        />
                      </CardTitle>
                      <CardDescription>
                        <T id={item.description} />
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
