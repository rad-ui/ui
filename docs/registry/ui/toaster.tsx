"use client"

import * as React from "react"
import { X } from "lucide-react"
import ToastPrimitive, { type ToastData } from "@radui/ui/Toast"

import { cn } from "@/lib/utils"

// @radui/ui 1.3.0 starts a swipe on any press inside a toast, and the browser
// then sends the click to the toast instead of the button. Keeping the press
// from the toast gives the buttons their click.
const keepPress = (event: React.PointerEvent) => event.stopPropagation()

function Toasts() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item: ToastData) => (
    <ToastPrimitive.Root
      key={item.id}
      toast={item}
      className={cn(
        "absolute inset-x-0 bottom-0 origin-bottom touch-none list-none rounded-md opacity-0 outline-none select-none",
        "[transform:translateY(100%)] transition-[transform,opacity] duration-300 motion-reduce:transition-none",
        "data-[mounted]:opacity-100 data-[mounted]:[transform:translateY(var(--y,0px))_translate(var(--swipe-x,0px),var(--swipe-y,0px))_scale(var(--scale,1))]",
        "data-[swiping]:transition-none data-[leaving]:pointer-events-none data-[leaving]:opacity-0",
        // Keeps the stack open while the pointer crosses the gap between two toasts.
        "after:absolute after:top-full after:left-0 after:h-4 after:w-full"
      )}
    >
      <ToastPrimitive.Content className="relative flex flex-col gap-1 rounded-md border bg-popover p-4 pr-10 text-sm text-popover-foreground shadow-lg">
        <ToastPrimitive.Title className="font-medium">{item.title}</ToastPrimitive.Title>
        {item.description && (
          <ToastPrimitive.Description className="text-muted-foreground">
            {item.description}
          </ToastPrimitive.Description>
        )}
        {item.actionProps && (
          <ToastPrimitive.Action
            onPointerDown={keepPress}
            className="mt-2 inline-flex h-8 w-fit cursor-pointer items-center rounded-md border border-input px-3 font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        )}
        <ToastPrimitive.Close
          aria-label="Dismiss"
          onPointerDown={keepPress}
          className="absolute top-2 right-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <X aria-hidden="true" className="size-4" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ))
}

/** Render once, near the root of the app. Then call `toast()` from anywhere: `toast.success("Saved")`. */
export function Toaster(props: Omit<React.ComponentProps<typeof ToastPrimitive.Provider>, "children" | "position">) {
  return (
    <ToastPrimitive.Provider position="bottom-right" {...props}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport className="fixed right-4 bottom-4 z-50 h-[var(--viewport-height,0px)] w-[356px] max-w-[calc(100vw-2rem)]">
          <Toasts />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { toast } from "@radui/ui/Toast"
