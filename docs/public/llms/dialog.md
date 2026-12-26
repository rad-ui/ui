# Dialog

> A modal window that traps focus until it closes.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/dialog

```tsx
import Dialog from '@radui/ui/Dialog'
```

Parts: `Dialog.Root`, `Dialog.Trigger`, `Dialog.Portal`, `Dialog.Overlay`, `Dialog.Viewport`, `Dialog.Content`, `Dialog.Title`, `Dialog.Description`, `Dialog.Footer`, `Dialog.Close`. Always use the parts: `<Dialog>` on its own is not a component.

## What it does

- Traps focus while open and returns it to the trigger on close
- Escape closes only the top dialog when dialogs are nested
- Nested dialogs expose data-nested, data-nested-dialog-open and --nested-dialogs for stacked styling
- Supports CSS enter and exit transitions with data-starting-style and data-ending-style

## Anatomy

```tsx
import Dialog from "@radui/ui/Dialog";

export default () => {
    return (
        <Dialog.Root>
            <Dialog.Trigger>Open dialog</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay/>
                <Dialog.Content>
                    <Dialog.Title>Dialog title</Dialog.Title>
                    <Dialog.Description>Dialog description</Dialog.Description>
                    <Dialog.Footer>
                        <Dialog.Close>Close</Dialog.Close>
                    </Dialog.Footer>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}
```

## Example

```tsx
"use client"

import Dialog from "@radui/ui/Dialog";
import { X } from "lucide-react";

const DialogExample = () => {
  return (
    <div className="w-64 md:w-96 flex justify-center items-center">
      <Dialog.Root>
        <Dialog.Trigger>
          Open Dialog
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content>
            <Dialog.Title>
              This message will self destruct in 10 seconds
            </Dialog.Title>
            <Dialog.Description>
              Just kidding, it will not self destruct.
            </Dialog.Description>
            <Dialog.Close aria-label="Close">
              <CloseIcon />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>)
}

const CloseIcon = ()=> <X size={15} strokeWidth={2} aria-hidden="true" />

export default DialogExample;
```

## API

### Dialog.Root

The root component for the Dialog.

- `children` (required): `ReactNode | ((state: { payload: unknown }) => ReactNode)`. Content, or a function of the payload passed by the trigger that opened it (with `handle`).
- `handle`: `PopupHandle<any>`. Connects detached triggers made with `createHandle()`.
- `triggerId`: `string | null`. With `handle`: the DOM `id` of the detached trigger the popup belongs to while open. It is anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled `triggerId`: the trigger used when the popup opens without one (e.g. `defaultOpen`).
- `open`: `boolean`. The boolean to control the open state of the DialogRoot.
- `defaultOpen`: `boolean`. The initial open state for uncontrolled usage. Default: `false`.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state and details: `reason` (such as `trigger-press`, `outside-press`, `escape-key`, `close-press`), the `event`, and `cancel()` to keep it as it is.
- `onClickOutside`: `() => void`. The function to handle the click outside of the DialogRoot.
- `disablePointerDismissal`: `boolean`. When true, outside pointer events and escape key will not close the dialog.
- `dismissOnOutsidePress`: `boolean`. When false, pressing outside the content (including the overlay) does not close the dialog, while Escape still does. Used by AlertDialog.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).
- `modal`: `boolean | 'trap-focus'`. `true` (default): focus is trapped, page scroll is locked and the overlay blocks the page. `'trap-focus'`: focus is trapped but the page still scrolls and takes pointer input. `false`: the rest of the page stays fully usable. Default: `true`.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### Dialog.Trigger

The trigger component for the Dialog. Supports `asChild`.

- `disabled`: `boolean`.
- `handle`: `PopupHandle<any>`. Open the dialog connected to this handle, even when rendered outside its Root.
- `payload`: `unknown`. Data for the dialog's content, such as the row this trigger belongs to.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-state` (`closed`, `open`).

### Dialog.Portal

The portal component for the Dialog.

- `container`: `Element | null`. Custom DOM node used as the portal mount point.
- `forceMount`: `boolean`. Keeps portal internals mounted even before opening. Default: `false`.
- `keepMounted`: `boolean`. Retains portal content in the DOM after close when supported by the primitive. Default: `false`.

### Dialog.Overlay

The overlay component for the Dialog. Takes every `div` attribute. Supports `asChild`.

- `lockScroll`: `boolean`. Whether the overlay should lock scrolling on the document body.
- `forceMount`: `boolean`. Keep the overlay mounted when closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-open`, `data-starting-style`, `data-state` (`closed`, `open`).

### Dialog.Viewport

A container for the content, inside the Portal, that positions the dialog and scrolls when it is taller than the screen, so long content scrolls as a whole. Carries data-state, data-nested and transition attributes. A press on the viewport around the content closes the dialog like a press outside. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`, `data-open`, `data-slot` (`dialog-viewport`), `data-starting-style`, `data-state` (`closed`, `open`).

### Dialog.Content

The content component for the Dialog. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the content mounted when closed. Default: `false`.
- `initialFocus`: `boolean | RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null)`. Where focus goes when the dialog opens: true for the first focusable element, false for none, a ref to an element, or a function returning an element (or true/false). Default: `true`.
- `finalFocus`: `boolean | RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null)`. Where focus goes after the dialog closes: true for the trigger (or whatever was focused before opening), false to leave it, a ref, or a function returning an element. Default: `true`.
- `trapFocus`: `boolean`. Keep Tab and Shift+Tab inside the dialog while it's open. Default: `true`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`, `data-open`, `data-starting-style`, `data-state` (`closed`, `open`).

### Dialog.Title

The title component for the Dialog. Takes every HTML attribute. Supports `asChild`.

### Dialog.Description

The description component for the Dialog. Takes every HTML attribute. Supports `asChild`.

### Dialog.Footer

A layout container for dialog actions. Takes every `div` attribute. Supports `asChild`.

### Dialog.Close

The close component for the Dialog. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

### Functions

- `Dialog.createHandle`: `typeof createPopupHandle`. Creates a handle that connects triggers rendered outside Dialog.Root.

## Keyboard

- `Escape`: Closes the dialog when the close interaction is enabled.
- `Tab`: Moves focus to the next focusable element inside the dialog.
- `Shift + Tab`: Moves focus to the previous focusable element inside the dialog.

## Types

```ts
type PopupHandle<P = unknown> = {
    open: (payload?: P, trigger?: HTMLElement | null) => void;
    close: () => void;
    getState: () => PopupHandleState<P>;
    subscribe: (listener: () => void) => () => void;
    /** Opens as if the trigger with this DOM `id` was used: its payload, anchored to it. Returns false if no such trigger is connected. */
    openTrigger: (id: string) => boolean;
    /** Internal: triggers register so `openTrigger` can find them. */
    registerTrigger: (trigger: RegisteredTrigger<P>) => () => void;
    /** Internal: whether the node is inside one of the connected triggers. */
    ownsTarget?: (target: EventTarget | null) => boolean;
    /** Internal: the hover options of the connected trigger with this element. */
    getTriggerHover?: (element: Element | null) => HandleTriggerHover | undefined;
};

type PopupHandleState<P> = {
    open: boolean;
    payload: P | undefined;
    /** The trigger that opened it, so focus can return there. */
    trigger: HTMLElement | null;
};

type RegisteredTrigger<P> = {
    element: HTMLElement | null;
    payload: P | undefined;
    hover?: HandleTriggerHover;
};

type HandleTriggerHover = {
    openOnHover?: boolean;
    delay?: number;
    closeDelay?: number;
};

type OpenChangeDetails = {
    reason: OpenChangeReason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current open state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

type OpenChangeReason = 'trigger-press' | 'trigger-hover' | 'trigger-focus' | 'outside-press' | 'escape-key' | 'focus-out' | 'close-press' | 'item-press' | 'list-navigation' | 'imperative-action' | 'none';

type PopupActions = {
    /** Closes the popup, with reason `'imperative-action'`. Exit animations still play. */
    close: () => void;
};
```
