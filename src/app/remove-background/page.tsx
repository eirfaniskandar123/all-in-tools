import { RemoveBgTool } from "@/components/tool/RemoveBgTool";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("remove-background");

export default function Page() {
  return (
    <ToolPage slug="remove-background">
      <RemoveBgTool />
    </ToolPage>
  );
}
