# AlertDialog

> A dialog that asks the user to confirm or cancel.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/alert-dialog

```tsx
import AlertDialog from '@radui/ui/AlertDialog'
```

Parts: `AlertDialog.Root`, `AlertDialog.Trigger`, `AlertDialog.Overlay`, `AlertDialog.Viewport`, `AlertDialog.Portal`, `AlertDialog.Content`, `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Footer`, `AlertDialog.Cancel`, `AlertDialog.Action`. Always use the parts: `<AlertDialog>` on its own is not a component.

## What it does

- Traps focus while open and returns it to the trigger on close
- Escape closes only the top dialog when dialogs are nested
- Nested dialogs expose data-nested, data-nested-dialog-open and --nested-dialogs for stacked styling
- Supports CSS enter and exit transitions with data-starting-style and data-ending-style

## Anatomy

```tsx
import AlertDialog from "@radui/ui/AlertDialog";

export default () => {
    return (
        <AlertDialog.Root>
            <AlertDialog.Trigger>Open alert</AlertDialog.Trigger>
            <AlertDialog.Portal>
                <AlertDialog.Overlay/>
                <AlertDialog.Content>
                    <AlertDialog.Title>Alert dialog title</AlertDialog.Title>
                    <AlertDialog.Description>Alert dialog description</AlertDialog.Description>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                        <AlertDialog.Action>Confirm</AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    )
}
```

## Example

```tsx
"use client"
import AlertDialog from "@radui/ui/AlertDialog";

const AlertDialogExample = () => {
  return (
    <div className="w-64 md:w-96 flex justify-center items-center">
      <AlertDialog.Root>
        <AlertDialog.Trigger>
          Open Dialog
        </AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay />
          <AlertDialog.Content>
            <AlertDialog.Title>
              Are you sure you want to delete this file?
            </AlertDialog.Title>
            <AlertDialog.Description>
              This action cannot be undone.
            </AlertDialog.Description>
            <AlertDialog.Footer>
              <AlertDialog.Cancel>
                Cancel
              </AlertDialog.Cancel>
              <AlertDialog.Action>
                Delete
              </AlertDialog.Action>
            </AlertDialog.Footer>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>)
}

export default AlertDialogExample;
```

## API

### AlertDialog.Root

The root component for the AlertDialog.

- `children` (required): `react__default.ReactNode | ((state: { payload: unknown }) => react__default.ReactNode)`. Content, or a function of the payload passed by the trigger that opened it (with `handle`).
- `handle`: `PopupHandle<any>`. Connects detached triggers made with `createHandle()`.
- `triggerId`: `string | null`. With `handle`: the DOM `id` of the detached trigger the popup belongs to while open. It is anchored to that trigger and gets its payload, also when opened from code.
- `defaultTriggerId`: `string | null`. Uncontrolled `triggerId`: the trigger used when the popup opens without one (e.g. `defaultOpen`).
- `defaultOpen`: `boolean`. Initial open state when the component is uncontrolled. Default: `false`.
- `onClickOutside`: `() => void`.
- `disablePointerDismissal`: `boolean`. When true, outside pointer events and escape key will not close the dialog.
- `dismissOnOutsidePress`: `boolean`. When false, pressing outside the content (including the overlay) does not close the dialog, while Escape still does. Used by AlertDialog. Default: `false`.
- `onOpenChangeComplete`: `(open: boolean) => void`. Called after the open or close animations finish (at once when there are none).
- `actionsRef`: `react__default.Ref<PopupActions>`. Ref with `close()`, to close the popup from code (reason `'imperative-action'`).
- `modal`: `boolean | 'trap-focus'`. `true` (default): focus is trapped, page scroll is locked and the overlay blocks the page. `'trap-focus'`: focus is trapped but the page still scrolls and takes pointer input. `false`: the rest of the page stays fully usable. Default: `true`.
- `open`: `boolean`. The boolean to control the open state of the AlertDialogRoot.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state. A handler with a second parameter also gets details: reason (trigger-press, outside-press, escape-key, focus-out, close-press…), event, and cancel() to keep the current state.

Data attributes: `data-closed`, `data-open`, `data-state` (`closed`, `open`).

### AlertDialog.Trigger

The trigger component for the AlertDialog. Supports `asChild`.

- `disabled`: `boolean`.
- `handle`: `PopupHandle<any>`. Open the dialog connected to this handle, even when rendered outside its Root.
- `payload`: `unknown`. Data for the dialog's content, such as the row this trigger belongs to.

Data attributes: `data-closed`, `data-disabled`, `data-open`, `data-state` (`closed`, `open`).

### AlertDialog.Overlay

The overlay component for the AlertDialog. Takes every `div` attribute. Supports `asChild`.

- `lockScroll`: `boolean`. Whether the overlay should lock scrolling on the document body.
- `forceMount`: `boolean`. Keep the overlay mounted when closed. Default: `false`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-open`, `data-starting-style`, `data-state` (`closed`, `open`).

### AlertDialog.Viewport

A container for the content, inside the Portal, that positions the alert dialog and scrolls when it is taller than the screen, so long content scrolls as a whole. Carries data-state, data-nested and transition attributes. A press on the viewport around the content closes the alert dialog like a press outside. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`, `data-open`, `data-slot` (`alert-dialog-viewport`), `data-starting-style`, `data-state` (`closed`, `open`).

### AlertDialog.Portal

The portal component for the AlertDialog.

- `container`: `Element | null`. Custom DOM node used as the portal mount point.
- `forceMount`: `boolean`. Keeps portal internals mounted even before opening. Default: `false`.
- `keepMounted`: `boolean`. Retains portal content in the DOM after close when supported by the primitive. Default: `false`.

### AlertDialog.Content

The content component for the AlertDialog. Takes every `div` attribute. Supports `asChild`.

- `forceMount`: `boolean`. Keep the content mounted when closed. Default: `false`.
- `initialFocus`: `boolean | RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null)`.
- `finalFocus`: `boolean | RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null)`.
- `trapFocus`: `boolean`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`, `data-open`, `data-starting-style`, `data-state` (`closed`, `open`).

### AlertDialog.Title

The title component for the AlertDialog. Takes every HTML attribute. Supports `asChild`.

### AlertDialog.Description

The description component for the AlertDialog. Takes every HTML attribute. Supports `asChild`.

### AlertDialog.Footer

A layout container for alert dialog actions. Takes every `div` attribute. Supports `asChild`.

### AlertDialog.Cancel

The cancel component for the AlertDialog. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

### AlertDialog.Action

The action component for the AlertDialog. Takes every `button` attribute. Supports `asChild`.

- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

### Functions

- `AlertDialog.createHandle`: `<P = unknown>() => PopupHandle<P>`.

## Keyboard

- `Escape`: Closes the alert dialog when cancel or dismiss behavior is available.
- `Tab`: Moves focus to the next focusable control inside the alert dialog.
- `Shift + Tab`: Moves focus to the previous focusable control inside the alert dialog.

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

type PopupActions = {
    /** Closes the popup, with reason `'imperative-action'`. Exit animations still play. */
    close: () => void;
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
```
