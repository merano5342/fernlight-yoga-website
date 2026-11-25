import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * Every button and button-like link on the site. Fernlight buttons are square and use
 * colour layers instead of borders: a ::before layer fades in on hover, and toggles show
 * an ::after layer while selected (aria-pressed / aria-selected).
 */
const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center overflow-hidden rounded-none border-0 font-sans font-medium whitespace-nowrap no-underline select-none disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 *:relative *:z-1 before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-500 before:content-[''] after:absolute after:inset-0 after:opacity-0 after:transition-opacity after:duration-500 after:content-['']",
  {
    variants: {
      variant: {
        /** Green gradient; deepens to forest on hover. */
        default:
          "bg-linear-90 from-fern to-[oklch(0.38_0.06_152)] text-paper-raised before:bg-forest hover:not-disabled:before:opacity-100 disabled:opacity-45",
        /** Light button on a dark (brick) card. */
        light:
          "bg-paper-raised text-[oklch(0.38_0.07_33)] before:bg-[oklch(0.93_0.03_55)] hover:not-disabled:before:opacity-100",
        /** Light secondary action on a tinted surface; warms to sand on hover. */
        soft: "bg-paper-raised text-ink before:bg-linear-90 before:from-paper-sunk before:to-sand hover:not-disabled:before:opacity-100",
        /** Plain sunk square, e.g. the mobile menu toggle. */
        secondary: "bg-paper-sunk text-ink",
        /** Tabs and toggles: sand on hover, forest while selected. */
        toggle:
          "bg-paper-sunk transition-colors duration-500 before:bg-[linear-gradient(90deg,var(--sand),oklch(0.9_0.04_100))] after:bg-[linear-gradient(160deg,oklch(0.42_0.06_150),oklch(0.34_0.05_160))] hover:not-disabled:before:opacity-100 aria-pressed:text-forest-ink aria-pressed:after:opacity-100 aria-selected:text-forest-ink aria-selected:after:opacity-100 disabled:cursor-default disabled:opacity-38",
        /** A row in a list of choices: sand on hover, pale green while selected. */
        choice:
          "bg-transparent before:bg-linear-90 before:from-paper-sunk before:to-sand after:bg-[linear-gradient(90deg,oklch(0.9_0.05_135),oklch(0.94_0.04_95))] hover:not-disabled:before:opacity-100 aria-pressed:after:opacity-100 disabled:opacity-50",
        /** Quiet button with a soft hover; used for the week arrows. */
        ghost:
          "bg-transparent text-ink-soft transition-colors duration-[400ms] before:bg-linear-90 before:from-paper-sunk before:to-sand hover:not-disabled:before:opacity-80 disabled:cursor-default disabled:opacity-30",
        /** Text link in fern green. */
        link: "bg-transparent text-fern transition-colors duration-500 hover:text-forest",
      },
      size: {
        default: "gap-3.5 px-[22px] py-[15px] text-sm/none",
        sm: "gap-3.5 px-4 py-3 text-[13px]/none",
        /** Full width with the label and arrow at either end. */
        block: "w-full justify-between gap-3.5 px-5 py-[15px] text-sm/none tracking-[.02em]",
        tab: "px-4 py-[11px] text-sm/none",
        icon: "size-[42px] justify-center",
        arrow: "px-3.5 py-2.5 text-base/none",
        link: "p-0 text-sm/none",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
