import { PaletteTool } from "@/components/tool/PaletteTool";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("color-palette");

export default function Page() {
  return (
    <ToolPage slug="color-palette">
      <PaletteTool />
    </ToolPage>
  );
}
