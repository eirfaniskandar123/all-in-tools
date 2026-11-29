import { PixelMaker } from "@/components/tool/PixelMaker";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("pixel-profile-maker");

export default function Page() {
  return (
    <ToolPage slug="pixel-profile-maker" wide>
      <PixelMaker />
    </ToolPage>
  );
}
