import IconRefactorApp from "@/components/icon-refactor/IconRefactorApp";
import { RecentTracker } from "@/components/tool/RecentTracker";
import { ToolInfo } from "@/components/tool/ToolPage";
import { toolMetadata } from "@/lib/seo";

export const metadata = toolMetadata("icon-refactor");

export default function Page() {
  return (
    <>
      <IconRefactorApp />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 pb-16 sm:px-6">
        <ToolInfo slug="icon-refactor" />
      </div>
      <RecentTracker slug="icon-refactor" />
    </>
  );
}
