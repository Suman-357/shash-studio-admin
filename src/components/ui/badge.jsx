import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border bg-secondary text-muted-foreground",
        destructive: "border-red-200 bg-[#FEE8E7] text-[#B42318]",
        outline: "border-border text-foreground bg-card",
        success: "border-[#0E6848]/20 bg-[#E3F5EE] text-[#0E6848]",
        warning: "border-[#945B09]/20 bg-[#FEF3D6] text-[#945B09]",
        info: "border-[#0369A1]/20 bg-[#E0F2FE] text-[#0369A1]"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
