import { ImageToPdf } from "@/components/tool/ImageToPdf";
import { ToolPage } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("image-to-pdf");

export default function Page() {
  return (
    <ToolPage slug="image-to-pdf">
      <ImageToPdf />
    </ToolPage>
  );
}
