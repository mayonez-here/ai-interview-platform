import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
  {
    variants: {
      variant: {
        default: "bg-[#fbe8bf] text-[#7a5c22]",
        secondary: "bg-[#f0ede3] text-[#4a4740]",
        success: "bg-[#e1f0e4] text-[#3f6b49]",
        warning: "bg-[#fbe8bf] text-[#7a5c22]",
        destructive: "bg-[#fbe0d7] text-[#a24a2c]",
        azure: "bg-[#e7ecff] text-[#3f52b3]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
