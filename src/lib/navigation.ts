import {
  BookOpen,
  FileSearch,
  GitCompareArrows,
  History,
  Info,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  type LucideIcon,
  PenLine,
  Settings,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        href: "/dashboard",
        label: "Dashboard",
        description: "All tools at a glance.",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Read",
    items: [
      {
        href: "/decoder",
        label: "Decoder",
        description: "Decode header, payload and signature.",
        icon: Unlock,
      },
      {
        href: "/inspector",
        label: "Inspector",
        description: "Algorithm, registered claims and time window.",
        icon: FileSearch,
      },
      {
        href: "/compare",
        label: "Compare",
        description: "Diff two tokens side by side.",
        icon: GitCompareArrows,
      },
    ],
  },
  {
    label: "Validate",
    items: [
      {
        href: "/verify",
        label: "Verify Signature",
        description: "Cryptographic verification with an allow-list.",
        icon: ShieldCheck,
      },
      {
        href: "/claims",
        label: "Claims Validator",
        description: "exp, nbf, iat, iss, aud, sub, jti.",
        icon: ListChecks,
      },
    ],
  },
  {
    label: "Create",
    items: [
      {
        href: "/encoder",
        label: "Encoder",
        description: "Edit header & payload JSON and sign.",
        icon: PenLine,
      },
      {
        href: "/generator",
        label: "Generator",
        description: "Form-based test token generator.",
        icon: Sparkles,
      },
    ],
  },
  {
    label: "More",
    items: [
      {
        href: "/history",
        label: "History",
        description: "Optional local token history (off by default).",
        icon: History,
      },
      {
        href: "/learn",
        label: "Learning Center",
        description: "How JWTs work and common mistakes.",
        icon: BookOpen,
      },
      {
        href: "/settings",
        label: "Settings",
        description: "Theme, clock tolerance, defaults.",
        icon: Settings,
      },
      { href: "/about", label: "About", description: "Privacy model and limitations.", icon: Info },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
export const TOOL_ITEMS = ALL_NAV_ITEMS.filter(
  (i) => !["/dashboard", "/about", "/settings"].includes(i.href),
);
export const BRAND_ICON = KeyRound;
