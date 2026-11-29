import type { Metadata } from "next";
import { ThemeStudio } from "@/components/theme-studio/ThemeStudio";
import { ToolPage } from "@/components/tool/ToolPage";
import { getTool } from "@/tools/registry";

const tool = getTool("theme-studio")!;

export const metadata: Metadata = {
  title: tool.title,
  description: tool.description,
  alternates: { canonical: "/theme-studio" },
};

export default function Page() {
  return (
    <ToolPage slug="theme-studio" wide>
      <ThemeStudio />
    </ToolPage>
  );
}
