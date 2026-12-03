"use client";

import { Check, Code2, Copy } from "lucide-react";
import { useState } from "react";
import type { Snippets } from "@/lib/icon-refactor/export";
import { Card, cx } from "../ui";

type Tab = { id: string; label: string; code: string; where: string };

export function SnippetsCard({ snippets }: { snippets: Snippets }) {
  const tabs: Tab[] = [
    snippets.html && { id: "html", label: "HTML", code: snippets.html, where: "Paste inside the <head> of your site. Copy web/ to your public root." },
    snippets.android && {
      id: "android",
      label: "Android XML",
      code: snippets.android,
      where: "Add to AndroidManifest.xml. Copy android/res/ into app/src/main/res/.",
    },
    snippets.ios && {
      id: "ios",
      label: "iOS Contents.json",
      code: snippets.ios,
      where: "Already in the ZIP. Drag the .appiconset / .imageset folders into Assets.xcassets in Xcode.",
    },
  ].filter((t): t is Tab => !!t);
  const [tabId, setTabId] = useState("html");
  const [copied, setCopied] = useState(false);
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <h3 className="flex items-center gap-2 font-semibold text-foreground">
          <Code2 className="h-4 w-4 text-muted-foreground" /> Code snippets
        </h3>
        {tab && (
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(tab.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-surface"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>
      {tabs.length === 0 ? (
        <p className="px-5 py-6 text-sm text-muted-foreground">
          Select <b>Favicon</b>, an <b>Android</b> or an <b>iOS</b> placement to get ready-to-paste code.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1 px-5 pt-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTabId(t.id)}
                className={cx(
                  "rounded-lg px-3 py-1.5 text-sm font-semibold transition",
                  t.id === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="px-5 pb-3 pt-2 text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Where: </span>
            {tab.where}
          </p>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] border-t border-border bg-surface p-4 text-[13px] leading-relaxed text-foreground">
            <code>{tab.code}</code>
          </pre>
        </>
      )}
    </Card>
  );
}
