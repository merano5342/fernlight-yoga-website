import * as React from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-none border-0 bg-paper-raised px-3.5 py-[13px] font-sans text-[15px] leading-tight text-ink transition-colors duration-[400ms] outline-none placeholder:text-ink-soft/70 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:bg-[oklch(0.97_0.02_40)]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
