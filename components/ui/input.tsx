import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        data-ui-slot="input"
        className={cn(
          "flex h-10 w-full rounded-none border-2 border-border bg-background px-3 py-2 text-base font-mono ring-offset-0 file:border-0 file:bg-transparent file:text-sm file:font-mono file:text-foreground placeholder:text-muted-foreground placeholder:font-mono focus-visible:outline-none focus-visible:border-primary focus-visible:shadow-[0_0_10px_hsl(var(--primary)/0.3)] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm transition-all",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
