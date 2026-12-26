import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const cardVariants = cva(
  "group/card relative flex flex-col gap-(--card-spacing) overflow-hidden rounded-leaf py-(--card-spacing) text-base [--card-spacing:--spacing(6)] data-[size=sm]:[--card-spacing:--spacing(5)] data-[size=lg]:[--card-spacing:--spacing(6)] sm:data-[size=lg]:[--card-spacing:--spacing(9)]",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground shadow-[0_1px_2px_rgb(20_41_28/0.05),0_14px_34px_-22px_rgb(20_41_28/0.35)] ring-1 ring-forest/8",
        soft: "bg-mist text-foreground",
        sage: "bg-sage text-forest-deep",
        dark: "bg-forest-deep text-white [&_[data-slot=card-description]]:text-white/80",
        leaf: "bg-leaf text-white [&_[data-slot=card-description]]:text-white/90",
        sprout: "bg-sprout text-forest-deep [&_[data-slot=card-description]]:text-forest-deep/85",
        photo: "isolate bg-forest-deep text-white [&_[data-slot=card-description]]:text-white/90",
      },
      interactive: {
        true: "transition-[transform,box-shadow] duration-500 ease-leaf hover:-translate-y-1 hover:shadow-[0_26px_44px_-26px_rgb(20_41_28/0.55)]",
        false: "",
      },
    },
    defaultVariants: { variant: "default", interactive: false },
  }
)

function Card({
  className,
  size = "default",
  variant,
  interactive,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & { size?: "default" | "sm" | "lg" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(cardVariants({ variant, interactive }), className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1.5 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-2xl leading-tight font-bold group-data-[size=sm]/card:text-xl group-data-[size=lg]/card:text-[1.75rem]",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-base text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "mt-auto flex flex-wrap items-center gap-2 px-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
