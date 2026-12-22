"use client";

import Editor, { loader } from "@monaco-editor/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { Textarea } from "@/components/ui/form-controls";
import type { JsonEditorProps } from "./json-editor";

// Load Monaco from this app's own origin (copied by scripts/copy-monaco.mjs),
// never from a CDN. The strict CSP would block a CDN anyway.
loader.config({ paths: { vs: "/monaco/vs" } });

export default function MonacoJsonEditor({
  value,
  onChange,
  label,
  height = 220,
  testId,
}: JsonEditorProps) {
  const { t } = useI18n();
  const { resolvedTheme } = useTheme();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    loader.init().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, []);

  if (failed) {
    return (
      <Textarea
        aria-label={label}
        data-testid={testId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        className="font-mono text-[13px]"
        style={{ minHeight: height }}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-md border" data-testid={testId} data-editor="monaco">
      <Editor
        height={height}
        language="json"
        value={value}
        theme={resolvedTheme === "dark" ? "vs-dark" : "light"}
        onChange={(next) => onChange(next ?? "")}
        loading={<div className="text-muted-foreground p-3 text-sm">{t("Loading editor…")}</div>}
        options={{
          ariaLabel: label,
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          automaticLayout: true,
          formatOnPaste: true,
          renderLineHighlight: "none",
          overviewRulerLanes: 0,
          scrollbar: { alwaysConsumeMouseWheel: false },
          padding: { top: 8, bottom: 8 },
          // Hovers render markdown; JSON editing does not need them.
          hover: { enabled: "off" },
          links: false,
        }}
      />
    </div>
  );
}
