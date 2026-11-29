import type { Metadata } from "next";
import IconRefactorApp from "@/components/icon-refactor/IconRefactorApp";
import { getTool } from "@/tools/registry";

const tool = getTool("icon-refactor")!;

export const metadata: Metadata = {
  title: tool.title,
  description: tool.description,
  alternates: { canonical: "/icon-refactor" },
};

export default function Page() {
  return <IconRefactorApp />;
}
