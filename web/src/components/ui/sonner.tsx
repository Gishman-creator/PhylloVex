"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon } from "lucide-react"

/** Toasts in the PhylloVex style: dark leaf, one pointed corner. */
const Toaster = (props: ToasterProps) => (
  <Sonner
    theme="light"
    icons={{ success: <CircleCheckIcon className="size-5 text-sprout" />, info: <InfoIcon className="size-5 text-sprout" /> }}
    toastOptions={{
      unstyled: true,
      classNames: {
        toast: "flex w-(--width) items-center gap-3 rounded-leaf-sm bg-forest-deep px-5 py-4 font-sans text-base text-white shadow-[0_24px_50px_-18px_rgb(20_41_28/0.8)]",
        title: "font-semibold leading-snug",
        description: "text-sm text-white/80",
        content: "grow",
        actionButton: "min-h-9 shrink-0 cursor-pointer rounded-leaf-xs bg-sprout px-3 font-semibold text-forest-deep transition-colors hover:bg-white",
      },
    }}
    {...props}
  />
)

export { Toaster }
