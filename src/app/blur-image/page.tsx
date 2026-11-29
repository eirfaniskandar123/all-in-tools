import { BlurTool } from "@/components/tool/BlurTool";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("blur-image");

export default function Page() {
  return (
    <ToolPage slug="blur-image">
      <BlurTool />
    </ToolPage>
  );
}
