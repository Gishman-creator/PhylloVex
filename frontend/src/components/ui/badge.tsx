import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex h-7 w-fit shrink-0 items-center justify-center gap-1.5 rounded-leaf-xs border border-transparent px-2.5 text-sm font-semibold whitespace-nowrap transition-colors [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        waiting: "bg-amber-soft text-[#6b4600]",
        confirmed: "bg-rust-soft text-[#8c3413]",
        pest: "bg-pest-soft text-pest",
        disease: "rounded-full bg-disease-soft text-disease",
        good: "bg-[#dcecd9] text-forest",
        quiet: "bg-[#e9edea] text-[#435147]",
        sprout: "bg-sprout text-forest-deep",
        glass: "bg-white/92 text-forest-deep",
        outline: "border-border text-foreground",
        destructive: "bg-rust-soft text-[#8c3413]",
        ghost: "text-muted-foreground",
        link: "text-forest underline-offset-4 hover:underline",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
