"use client"

import * as React from "react"
import DrawerPrimitive from "@radui/ui/Drawer"

import { cn } from "@/lib/utils"

type Side = "top" | "right" | "bottom" | "left"

const SideContext = React.createContext<Side>("bottom")

/** `side` is the edge it is docked on, and the direction you drag to close it. */
export function Drawer({
  side = "bottom",
  ...props
}: Omit<React.ComponentProps<typeof DrawerPrimitive.Root>, "swipeDirection"> & {
  side?: Side
}) {
  return (
    <SideContext.Provider value={side}>
      <DrawerPrimitive.Root swipeDirection={side} {...props} />
    </SideContext.Provider>
  )
}

export const DrawerTrigger = DrawerPrimitive.Trigger
export const DrawerClose = DrawerPrimitive.Close

const sides: Record<Side, string> = {
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] translate-y-[var(--rad-ui-drawer-swipe-movement-y,0px)] rounded-t-xl border-t data-[state=closed]:translate-y-full",
  top: "inset-x-0 top-0 max-h-[85dvh] translate-y-[var(--rad-ui-drawer-swipe-movement-y,0px)] rounded-b-xl border-b data-[state=closed]:-translate-y-full",
  right:
    "inset-y-0 right-0 w-3/4 max-w-sm translate-x-[var(--rad-ui-drawer-swipe-movement-x,0px)] border-l data-[state=closed]:translate-x-full",
  left: "inset-y-0 left-0 w-3/4 max-w-sm translate-x-[var(--rad-ui-drawer-swipe-movement-x,0px)] border-r data-[state=closed]:-translate-x-full",
}

/** Includes the portal, the overlay and, on a bottom sheet, a drag handle. Put a `DrawerTitle` inside. */
export function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  const side = React.useContext(SideContext)
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 data-[state=closed]:pointer-events-none data-[state=closed]:opacity-0 motion-reduce:transition-none" />
      <DrawerPrimitive.Content
        className={cn(
          "fixed z-50 flex flex-col gap-4 overflow-y-auto bg-background p-6 text-foreground shadow-lg outline-none transition-[translate,visibility] duration-200 data-[state=closed]:invisible data-[swiping=true]:duration-0 motion-reduce:transition-none",
          sides[side],
          className
        )}
        {...props}
      >
        {side === "bottom" && (
          <DrawerPrimitive.Handle className="-mt-4 flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center before:h-1.5 before:w-12 before:rounded-full before:bg-muted-foreground/40" />
        )}
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  )
}

export function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title className={cn("text-lg font-semibold", className)} {...props} />
  )
}

export function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}
