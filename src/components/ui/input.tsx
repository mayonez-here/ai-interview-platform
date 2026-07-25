import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-lg border border-[#d8d4c6] bg-white px-3 py-2 text-sm text-[#1b1a17] placeholder:text-[#a19d90] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b441] focus-visible:border-[#f2b441] disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
