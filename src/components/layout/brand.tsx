import Link from "next/link";
import { KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";

export function Brand({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}
    >
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
        <KeyRound className="size-4" aria-hidden />
      </span>
      <span>
        JWT <span className="text-primary">Studio</span>
      </span>
    </Link>
  );
}
