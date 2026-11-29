import type { Metadata } from "next";
import { Base64Tool } from "@/components/tool/Base64Tool";
import { ToolPage } from "@/components/tool/ToolPage";
import { getTool } from "@/tools/registry";

const tool = getTool("image-to-base64")!;

export const metadata: Metadata = {
  title: tool.title,
  description: tool.description,
  alternates: { canonical: "/image-to-base64" },
};

export default function Page() {
  return (
    <ToolPage slug="image-to-base64">
      <Base64Tool />
    </ToolPage>
  );
}
