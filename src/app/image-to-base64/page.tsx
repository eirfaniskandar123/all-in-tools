import { Base64Tool } from "@/components/tool/Base64Tool";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("image-to-base64");

export default function Page() {
  return (
    <ToolPage slug="image-to-base64">
      <Base64Tool />
    </ToolPage>
  );
}
