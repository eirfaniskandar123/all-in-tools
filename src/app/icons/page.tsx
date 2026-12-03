import { IconsApp } from "@/components/icons/IconsApp";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("icons");

export default function Page() {
  return (
    <ToolPage slug="icons" wide>
      <IconsApp />
    </ToolPage>
  );
}
