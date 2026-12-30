# Toast

> Stacked notifications with swipe to dismiss.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/toast

```tsx
import Toast from '@radui/ui/Toast'
```

Parts: `Toast.Provider`, `Toast.Portal`, `Toast.Viewport`, `Toast.Root`, `Toast.Content`, `Toast.Title`, `Toast.Description`, `Toast.Action`, `Toast.Close`, `Toast.Anchored`, `Toast.AnchoredToasts`, `Toast.Toaster`. Always use the parts: `<Toast>` on its own is not a component.

## What it does

- Stacked notifications with a limit, expand on hover and swipe to dismiss
- An imperative API: toast(), toast.success(), toast.error(), toast.promise() and dismiss
- Timers pause while hovered or while the window is hidden
- Announced politely through a live region; a hotkey moves focus to the stack
- Anchored toasts attach to an element instead of the viewport corner

## Known issues in 1.3.0

- `Toast.Close` and `Toast.Action` don't get mouse clicks in Chromium, because a press starts a swipe. Pass them `onPointerDown={(event) => event.stopPropagation()}`; that needs your own `Toast.Root` markup, not `Toast.Toaster`.

## Anatomy

```tsx
import Toast from '@radui/ui/Toast'

export default () => {
    return (
        <Toast.Provider>
            <Toast.Portal>
                <Toast.Viewport>
                    <Toast.Root toast={{ id: 'example' }}>
                        <Toast.Content>
                            <Toast.Title />
                            <Toast.Description />
                            <Toast.Action />
                            <Toast.Close />
                        </Toast.Content>
                    </Toast.Root>
                </Toast.Viewport>
            </Toast.Portal>
        </Toast.Provider>
    )
}
```

## Example

```tsx
'use client'

import { useEffect, useMemo } from 'react'
import Toast, { createToastManager } from '@radui/ui/Toast'
import type { ToastData } from '@radui/ui/Toast'
import Button from '@radui/ui/Button'

function Toaster() {
    const { toasts } = Toast.useToastManager()

    return (
        <Toast.Portal>
            <Toast.Viewport>
                {toasts.map((t: ToastData) => (
                    <Toast.Root key={t.id} toast={t}>
                        <Toast.Content>
                            <Toast.Title>{t.title}</Toast.Title>
                            {t.description ? (
                                <Toast.Description>{t.description}</Toast.Description>
                            ) : null}
                            {t.actionProps != null ? <Toast.Action /> : null}
                            <Toast.Close />
                        </Toast.Content>
                    </Toast.Root>
                ))}
            </Toast.Viewport>
        </Toast.Portal>
    )
}

function StackingInner() {
    const manager = Toast.useToastManager()

    return (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
            <Toaster />
            <p className="text-sm text-gray-950">
                Click repeatedly to stack. Hover the stack to expand every toast.
            </p>
            <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => manager.add({ title: 'Changes saved.' })}>
                    Default
                </Button>
                <Button
                    type="button"
                    onClick={() => manager.add({ title: 'File uploaded.', variant: 'success' })}>
                    Success
                </Button>
                <Button
                    type="button"
                    onClick={() => manager.add({ title: 'Something went wrong.', variant: 'error' })}>
                    Error
                </Button>
            </div>
        </div>
    )
}

export default function ToastStackingExample() {
    // Each example owns its queue; the default singleton would show every toast in every example on the page.
    const toastManager = useMemo(() => createToastManager(), [])
    // Clear this example's toasts when it unmounts. Key the effect on the
    // stable manager instance, not on the useToastManager() return value,
    // which changes every time the toast list does.
    useEffect(() => () => toastManager.dismissAll(), [toastManager])
    return (
        <Toast.Provider toastManager={toastManager} position="bottom-right" gap={14} limit={3}>
            <StackingInner />
        </Toast.Provider>
    )
}
```

## API

### Toast.Provider

Wraps your app (or a subtree) and owns toast state, stacking, and the active toast manager.

- `position`: `ToastPosition`. Viewport corner or edge (e.g. bottom-right, top-center). Default: `bottom-right`.
- `expand`: `boolean`. When true, all toasts stay fully expanded instead of stacked peek. Default: `false`.
- `gap`: `number`. Pixel gap between toasts in the expanded stack measurement. Default: `14`.
- `maxToasts`: `number`. Deprecated alias for limit.
- `limit`: `number`. Max visible stack size (default `3`). Default: `3`.
- `timeout`: `number`. Default auto-dismiss delay in ms (default `5000`). Default: `5000`.
- `duration`: `number`. Sonner alias.
- `toastManager`: `ToastManager`. A separate queue you can also use outside React (pair with `createToastManager()`).
- `richColors`: `boolean`. Sonner-like props (headless passthroughs where applicable).
- `closeButton`: `boolean`.
- `offset`: `number | string`.
- `mobileOffset`: `number | string | { top?: number | string; bottom?: number | string; left?: number | string; right?: number | string }`.
- `theme`: `'light' | 'dark' | 'system'`.
- `dir`: `'ltr' | 'rtl' | 'auto'`.
- `swipeDirections`: `string[]`.
- `visibleToasts`: `number`.
- `toastOptions`: `Record<string, any>`.
- `invert`: `boolean`. Sonner prop aliases/completeness.
- `pauseWhenPageIsHidden`: `boolean`.
- `icons`: `Record<string, ReactNode>`.
- `loadingIcon`: `ReactNode`.
- `rtl`: `boolean`.
- `hotkey`: `string[]`. Keys that move focus to the toasts. Default `['altKey', 'KeyT']` (Alt+T / Option+T). An empty array turns it off.
- `containerAriaLabel`: `string`.
- `dragThreshold`: `number`.

### Toast.Portal

Renders toast children into the theme portal root (or document.body).

- `container`: `HTMLElement | null`. Override the portal container. Defaults to the Theme portal root, then document.body. Default: `theme portal / body`.

### Toast.Viewport

The notifications region (<ol>) that measures heights, handles hover expand, and positions the stack.

Data attributes: `data-expanded`, `data-invert`, `data-position`, `data-rich-colors`, `data-theme`.

### Toast.Root

One toast item (<li>): timers, swipe-to-dismiss, stack transforms, and live region semantics.

- `toast` (required): `ToastData`. Toast data from the manager (id, title, variant, actionProps, …).

Data attributes: `data-behind`, `data-entering`, `data-expanded`, `data-front`, `data-leaving`, `data-limited`, `data-mounted`, `data-pulse` (`even`, `odd`), `data-swipe-direction`, `data-swipe-out`, `data-swiping`, `data-type`, `data-variant`.

### Toast.Content

Card wrapper around the toast body; forwards standard div attributes. Takes every `div` attribute.

Data attributes: `data-behind`, `data-expanded`.

### Toast.Title

Primary line of the toast; rendered as a <div> (not a heading) so transient notifications do not add to the page outline. Takes every HTML attribute.

### Toast.Description

Secondary copy for the toast; optional when only a title is shown. Takes every `p` attribute.

### Toast.Action

Optional action button; toast.actionProps are merged first, then your props. Takes every `button` attribute.

### Toast.Close

Dismiss control; calls the item dismiss handler after any onClick you provide. Takes every `button` attribute.

### Toast.Anchored

- `toast` (required): `ToastData`.

Data attributes: `data-align`, `data-anchored`, `data-behind`, `data-closed`, `data-ending-style`, `data-expanded`, `data-open`, `data-side`, `data-starting-style`, `data-state` (`closed`, `open`), `data-type`, `data-variant`.

### Toast.AnchoredToasts

Data attributes: `data-align`, `data-anchored`, `data-behind`, `data-closed`, `data-ending-style`, `data-expanded`, `data-open`, `data-side`, `data-starting-style`, `data-state` (`closed`, `open`), `data-type`, `data-variant`.

### Toast.Toaster

- `dir`: `'ltr' | 'rtl' | 'auto'`.
- `limit`: `number`. Max visible stack size (default `3`).
- `position`: `ToastPosition`.
- `rtl`: `boolean`.
- `offset`: `number | string`.
- `expand`: `boolean`.
- `gap`: `number`.
- `maxToasts`: `number`.
- `timeout`: `number`. Default auto-dismiss delay in ms (default `5000`).
- `duration`: `number`. Sonner alias.
- `toastManager`: `ToastManager`. A separate queue you can also use outside React (pair with `createToastManager()`).
- `richColors`: `boolean`. Sonner-like props (headless passthroughs where applicable).
- `closeButton`: `boolean`.
- `mobileOffset`: `number | string | { top?: number | string; bottom?: number | string; left?: number | string; right?: number | string }`.
- `theme`: `'light' | 'dark' | 'system'`.
- `swipeDirections`: `string[]`.
- `visibleToasts`: `number`.
- `toastOptions`: `Record<string, any>`.
- `invert`: `boolean`. Sonner prop aliases/completeness.
- `pauseWhenPageIsHidden`: `boolean`.
- `icons`: `Record<string, ReactNode>`.
- `loadingIcon`: `ReactNode`.
- `hotkey`: `string[]`. Keys that move focus to the toasts. Default `['altKey', 'KeyT']` (Alt+T / Option+T). An empty array turns it off.
- `containerAriaLabel`: `string`.
- `dragThreshold`: `number`.
- `containerClassName`: `string`.
- `containerStyle`: `CSSProperties`.

Data attributes: `data-align`, `data-anchored`, `data-behind`, `data-closed`, `data-ending-style`, `data-entering`, `data-expanded`, `data-front`, `data-invert`, `data-leaving`, `data-limited`, `data-mounted`, `data-open`, `data-position`, `data-pulse` (`even`, `odd`), `data-rich-colors`, `data-side`, `data-starting-style`, `data-state` (`closed`, `open`), `data-swipe-direction`, `data-swipe-out`, `data-swiping`, `data-theme`, `data-type`, `data-variant`.

### Toast options

Extra options of one toast, passed to toast() or manager.add() next to title and description. They are not props of Toast.Root.

- `swipeDirection`: `'up' | 'down' | 'left' | 'right' | Array`. Direction(s) this toast can be swiped to dismiss it; overrides the provider's swipeDirections. Defaults to the edge the toasts sit on.
- `anchor`: `Element | VirtualElement | RefObject | () => Element`. Show the toast beside this element (or virtual element, ref or function) instead of in the stack, e.g. "Copied" next to a copy button. Toaster renders it, or render Toast.AnchoredToasts with your own Provider.
- `side`: `'top' | 'right' | 'bottom' | 'left'`. With anchor: side of the anchor to show on. Default: `'top'`.
- `align`: `'start' | 'center' | 'end'`. With anchor: alignment against the anchor. Default: `'center'`.
- `sideOffset`: `number`. With anchor: distance from the anchor in px. Default: `8`.
- `alignOffset`: `number`. With anchor: shift along the anchor in px. Default: `0`.

### Functions

- `Toast.useToastManager`: `() => ToastManagerReturn`.
- `createToastManager`: `(options?: { timeout?: number | undefined } | undefined) => ToastManager`.
- `promiseToast`: `<T>(promiseLike: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions | undefined, manager?: IToastManager | undefined) => Promise<T>`. Track a promise with a persistent loading toast, then success or error. Pass `manager` to target a non-default provider instance.
- `toast`: `typeof createToast & { success: (titleOrOptions: string | CreateToastInput, options?: CreateToastInput) => string; error: (titleOrOptions: string | CreateToastInput, options?: CreateToastInput) => string; warning: (titleOrOptions: string | CreateToastInput, options?: CreateToastInput) => string; info: (titleOrOptions: string | CreateToastInput, options?: CreateToastInput) => string; loading: (titleOrOptions: string | CreateToastInput, options?: CreateToastInput) => string; dismiss: (id?: string) => void; dismissAll: () => void; close: (id?: string) => void; promise: typeof promiseToast; message: typeof createToast; custom: (renderFn: (id: string) => ReactNode, options?: Omit<CreateToastInput, 'render'>) => string }`.

## Keyboard

- `Tab`: Moves focus through any interactive content inside visible toasts, including action and close buttons. Focusing the viewport expands the stack.
- `Shift + Tab`: Moves focus to the previous focusable control and keeps the stack expanded while focus remains inside the viewport.
- `Enter`: Activates the focused Toast.Action or Toast.Close button.
- `Space`: Activates the focused Toast.Action or Toast.Close button.

## Types

```ts
type ToastPosition = string;

interface ToastManagerReturn {
    toasts: ToastData[];
    add: (data: CreateToastInput) => string;
    /** Dismisses one toast, or every toast when called without an id. */
    close: (toastId?: string) => void;
    /** Changes a live toast's content or options. */
    update: <TData = unknown>(toastId: string, options: ToastManagerUpdateOptions<TData>) => void;
    promise: <T>(p: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions) => Promise<T>;
    /** @deprecated Use `close(id)`. */
    dismiss: (id?: string) => void;
    /** @deprecated Use `close()` with no args. */
    dismissAll: () => void;
    /** Sonner-like helpers */
    success?: (data: CreateToastInput | string, options?: CreateToastInput) => string;
    error?: (data: CreateToastInput | string, options?: CreateToastInput) => string;
    warning?: (data: CreateToastInput | string, options?: CreateToastInput) => string;
    info?: (data: CreateToastInput | string, options?: CreateToastInput) => string;
    loading?: (data: CreateToastInput | string, options?: CreateToastInput) => string;
}

type CreateToastInput = Omit<ToastData, 'id' | 'updateKey' | 'limited'> & {
    id?: string;
};

type ToastManagerUpdateOptions<TData = unknown> = Omit<ToastData, 'id' | 'updateKey' | 'limited'> & {
    data?: TData;
};

type ToastPromiseMessages<T> = {
    loading: ToastPromiseState;
    success: ToastPromiseState | ((data: T) => ToastPromiseState);
    error: ToastPromiseState | ((err: unknown) => ToastPromiseState);
    /** Optional Sonner-style description fields */
    description?: ToastPromiseState | ((data: T) => ToastPromiseState);
};

type ToastPromiseState = string | Omit<CreateToastInput, 'id' | 'updateKey'>;

type ToastOptions = Omit<ToastData, 'id' | 'variant' | 'updateKey' | 'limited'>;

type ToastOptions = Omit<ToastData, 'id' | 'variant' | 'updateKey' | 'limited'>;

interface IToastManager {
    defaultTimeout: number;
    subscribe: (fn: (toast: ToastData) => void) => () => void;
    subscribeDismiss: (fn: (id: string) => void) => () => void;
    subscribeUpdate: (fn: (id: string, partial: Partial<ToastData>) => void) => () => void;
    create: (data: CreateToastInput) => string;
    update: (id: string, partial: ToastManagerUpdateOptions) => void;
    dismiss: (id: string) => void;
    dismissAll: () => void;
    close: (id?: string) => void;
}
```
