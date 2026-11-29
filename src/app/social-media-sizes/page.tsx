import { SocialSizesTool } from "@/components/tool/SocialSizesTool";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("social-media-sizes");

export default function Page() {
  return (
    <ToolPage slug="social-media-sizes">
      <SocialSizesTool />
    </ToolPage>
  );
}
