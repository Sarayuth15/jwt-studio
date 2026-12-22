"use client";

import dynamic from "next/dynamic";
import { AlignLeft } from "lucide-react";
import { T } from "@/components/i18n/t";
import { Button } from "@/components/ui/button";

export interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  height?: number;
  testId?: string;
}

const MonacoJsonEditor = dynamic(() => import("./json-editor-monaco"), {
  ssr: false,
  loading: () => (
    <div className="bg-muted/30 text-muted-foreground flex h-[220px] items-center rounded-md border p-3 text-sm">
      <T id="Loading editor…" />
    </div>
  ),
});

/** Monaco-based JSON editor (self-hosted), with a textarea fallback. */
export function JsonEditor(props: JsonEditorProps) {
  return <MonacoJsonEditor {...props} />;
}

/** Pretty-print JSON text, or return it unchanged when it does not parse. */
export function formatJsonText(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

export function FormatJsonButton({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <Button variant="ghost" size="sm" onClick={() => onChange(formatJsonText(value))}>
      <AlignLeft />
      <T id="Format" />
    </Button>
  );
}
