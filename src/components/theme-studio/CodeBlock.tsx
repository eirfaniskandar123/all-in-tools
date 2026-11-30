"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/image/process";
import { cn } from "@/lib/utils";

/** What gets copied from a diff: the new version (lines starting "- " removed, "+ " markers dropped). */
export const diffResult = (code: string) =>
  code
    .split("\n")
    .filter((l) => !l.startsWith("- "))
    .map((l) => l.replace(/^\+ /, ""))
    .join("\n");

export function useCopy() {
  const [copied, setCopied] = useState("");
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? "" : c)), 1500);
    } catch {
      setCopied("");
    }
  };
  return { copied, copy };
}

export function CodeBlock({
  title,
  code,
  diff,
  download,
  maxHeight,
  className,
}: {
  title: string;
  code: string;
  /** Lines starting "+ " are added, "- " removed. */
  diff?: boolean;
  /** File name for a Download button. */
  download?: string;
  maxHeight?: string;
  className?: string;
}) {
  const { copied, copy } = useCopy();
  const text = diff ? diffResult(code) : code;
  return (
    <div className={cn("min-w-0 overflow-hidden rounded-xl border border-border bg-surface", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-card py-1.5 pl-3.5 pr-1.5">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">{title}</span>
        {download && (
          <Button variant="ghost" size="sm" onClick={() => downloadBlob(new Blob([text], { type: "text/plain" }), download)}>
            <Download /> Download
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => copy("code", text)} aria-label={`Copy ${title}`}>
          {copied ? <Check className="text-success" /> : <Copy />} {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-auto p-4 font-mono text-[12.5px] leading-relaxed" style={{ maxHeight }}>
        <code>
          {diff
            ? code.split("\n").map((l, i) => (
                <span
                  key={i}
                  className={cn(
                    "block",
                    l.startsWith("+ ") && "bg-success-background text-success",
                    l.startsWith("- ") && "bg-red-500/10 text-red-600 line-through decoration-red-500/50 dark:text-red-300",
                  )}
                >
                  {l || " "}
                </span>
              ))
            : code}
        </code>
      </pre>
    </div>
  );
}

/** Step text with `code` spans and **bold**. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") ? (
          <code key={i} className="rounded border border-border bg-muted px-1 py-px font-mono text-[0.85em] text-foreground">
            {p.slice(1, -1)}
          </code>
        ) : p.startsWith("**") ? (
          <strong key={i} className="font-semibold text-foreground">
            {p.slice(2, -2)}
          </strong>
        ) : (
          p
        ),
      )}
    </>
  );
}
