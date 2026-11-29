import { ThemeStudio } from "@/components/theme-studio/ThemeStudio";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("theme-studio");

export default function Page() {
  return (
    <ToolPage slug="theme-studio" wide>
      <ThemeStudio />
    </ToolPage>
  );
}
