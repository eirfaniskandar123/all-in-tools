import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-[22px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-medium",
  {
    variants: {
      variant: {
        popular: "bg-accent text-accent-foreground",
        new: "bg-primary text-primary-foreground",
        soon: "bg-muted text-muted-foreground",
        live: "bg-success-background text-success",
        outline: "border border-border text-foreground",
      },
    },
    defaultVariants: { variant: "popular" },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
