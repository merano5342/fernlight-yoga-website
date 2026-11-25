import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * Every content block on the site. Square, borderless; the variant sets the surface.
 * Hover variants fade a gradient layer (::before) in behind the children.
 */
const cardVariants = cva(
  "relative overflow-hidden rounded-none text-card-foreground *:relative before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:content-['']",
  {
    variants: {
      variant: {
        /** Transparent until hovered, then sand. Values, steps, class types. */
        wash: "before:bg-[linear-gradient(160deg,var(--sand),oklch(0.92_0.045_110))] before:duration-700 hover:before:opacity-100",
        /** Sunk tile that warms to green on hover. Schedule classes. */
        slot: "bg-paper-sunk before:bg-[linear-gradient(150deg,oklch(0.93_0.04_90),oklch(0.9_0.05_130))] before:duration-600 hover:before:opacity-100",
        /** Pale brick price card. */
        price: "bg-[linear-gradient(160deg,oklch(0.968_0.016_62),oklch(0.935_0.03_50))]",
        /** Highlighted (brick) price card. */
        featured: "bg-linear-160 from-brick-fill-a to-brick-fill-b text-forest-ink",
        /** Warm side panel on /book. */
        panel: "bg-[linear-gradient(170deg,oklch(0.93_0.04_90),oklch(0.965_0.025_95)_70%,oklch(0.985_0.01_88))]",
        /** Solid raised card, e.g. over the map. */
        raised: "bg-paper-raised",
        /** Pale green summary of a linked class on /book. */
        linked: "bg-[linear-gradient(150deg,oklch(0.95_0.03_100),oklch(0.92_0.04_135))]",
      },
    },
    defaultVariants: {
      variant: "wash",
    },
  }
)

function Card({
  className,
  variant = "wash",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    /** Render as the child element instead (e.g. a link or an aside). */
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "div"
  return <Comp data-slot="card" data-variant={variant} className={cn(cardVariants({ variant, className }))} {...props} />
}

export { Card, cardVariants }
