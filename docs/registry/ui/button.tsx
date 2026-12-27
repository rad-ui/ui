"use client"

import * as React from "react"
import ButtonPrimitive from "@radui/ui/Button"

import { cn } from "@/lib/utils"

const base =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline:
    "border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  destructive: "bg-destructive text-white hover:bg-destructive/90",
  link: "text-primary underline-offset-4 hover:underline",
}

const sizes = {
  default: "h-9 px-4 py-2",
  sm: "h-8 px-3",
  lg: "h-10 px-6",
  icon: "size-9",
}

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes

/** The classes alone, for links and other elements that should look like a button. */
export function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className)
}

export type ButtonProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "variant" | "size" | "color"
> & { variant?: ButtonVariant; size?: ButtonSize }

/** An icon-only button (`size="icon"`) needs an `aria-label`. */
export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  )
}
