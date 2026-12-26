import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-leaf-sm border border-transparent font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-300 ease-leaf outline-none select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em] [&_[data-arrow]]:transition-transform [&_[data-arrow]]:duration-300 [&_[data-arrow]]:ease-leaf hover:[&_[data-arrow]]:translate-x-1",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-leaf hover:shadow-[0_10px_24px_-10px_rgb(31_86_49/0.7)]",
        sprout: "bg-sprout text-forest-deep hover:bg-white",
        outline: "border-forest/30 bg-white text-forest hover:border-forest hover:bg-mist",
        secondary: "bg-secondary text-secondary-foreground hover:bg-sage",
        ghost: "text-forest hover:bg-accent",
        glass: "border-white/35 bg-white/12 text-white backdrop-blur-md hover:bg-white hover:text-forest-deep",
        destructive: "bg-rust-soft text-[#8c3413] hover:bg-rust hover:text-white",
        link: "text-forest underline decoration-olive decoration-2 underline-offset-6 hover:decoration-forest",
      },
      size: {
        default: "h-12 px-6 text-base",
        xs: "h-9 px-3 text-sm",
        sm: "h-10 px-4 text-[0.95rem]",
        lg: "h-14 px-8 text-lg",
        icon: "size-11",
        "icon-xs": "size-8 rounded-leaf-xs",
        "icon-sm": "size-10",
        "icon-lg": "size-14",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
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
