"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useI18n } from "@/hooks/use-i18n";
import type { MessageId } from "@/lib/i18n/km";
import type { Message } from "@/lib/i18n/message";
import { parseRichText, type RichNode } from "@/lib/i18n/rich-text";

function renderNodes(nodes: RichNode[], href: string): React.ReactNode {
  return nodes.map((node, index) => {
    if (typeof node === "string") return <Fragment key={index}>{node}</Fragment>;
    const children = renderNodes(node.children, href);
    switch (node.tag) {
      case "code":
        return <code key={index}>{children}</code>;
      case "strong":
        return <strong key={index}>{children}</strong>;
      case "em":
        return <em key={index}>{children}</em>;
      case "accent":
        return (
          <span key={index} className="text-primary">
            {children}
          </span>
        );
      case "link":
        return (
          <Link
            key={index}
            href={href}
            className="text-primary font-medium underline underline-offset-2"
          >
            {children}
          </Link>
        );
    }
  });
}

/**
 * Translated text, optionally with inline markup (see `rich-text.ts`). Also
 * usable from Server Components. `href` is the target of a `<link>` tag.
 *
 * Do not pass user-controlled strings as params: they would be parsed for tags.
 */
export function T({
  id,
  params,
  href = "/verify",
}: {
  id: MessageId;
  params?: Message["params"];
  href?: string;
}) {
  const { t } = useI18n();
  return <>{renderNodes(parseRichText(t(id, params)), href)}</>;
}
