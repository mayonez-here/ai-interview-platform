import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#f2b441] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[#f2b441] text-[#1b1a17] hover:bg-[#ffcf6e] shadow-[0_6px_20px_-6px_rgba(242,180,65,0.6)] hover:-translate-y-0.5",
        dark:
          "bg-[#14171f] text-[#f7f4ec] border border-[#262b38] hover:bg-[#1b1f29] hover:-translate-y-0.5",
        secondary: "bg-[#f0ede3] text-[#1b1a17] hover:bg-[#e6e2d4]",
        outline:
          "border border-[#d8d4c6] bg-transparent hover:bg-[#f0ede3] text-[#1b1a17]",
        "outline-invert":
          "border border-white/20 bg-white/5 text-[#f7f4ec] hover:bg-white/10 backdrop-blur",
        ghost: "hover:bg-[#f0ede3] text-[#1b1a17]",
        destructive: "bg-[#ef7d5c] text-white hover:bg-[#e5673f]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
