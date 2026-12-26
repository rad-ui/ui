# TextArea

> A multi-line text input.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/text-area

```tsx
import TextArea from '@radui/ui/TextArea'
```

Parts: `TextArea`, `TextArea.Input`, `TextArea.Root`. `<TextArea>` is a ready-made version that renders its parts for you.

## What it does

- A native textarea with the theme's sizes, colours and radius
- resize controls whether the user can drag the corner
- Submits under name like any textarea; works inside Field.Root with Field.Control asChild

## Anatomy

```tsx
import TextArea from "@radui/ui/TextArea"

export default () => {
    return (
        <TextArea.Root>
            <TextArea.Input placeholder="..." />
        </TextArea.Root>
    )
}
```

## Example

```tsx
"use client"

import TextArea from "@radui/ui/TextArea"

const TextAreaExample = () => {
    return (
        <div className="w-full max-w-[400px] space-y-4">
            <TextArea
                id="message-textarea"
                placeholder="Type your message here."
            />
            <TextArea
                placeholder="Disabled textarea"
                disabled
            />
        </div>
    )
}

export default TextAreaExample
```

## API

### TextArea

Takes every `textarea` attribute.

- `color`: `string`.
- `size`: `string`.
- `radius`: `string`.
- `variant`: `string`.
- `resize`: `'horizontal' | 'vertical' | 'both' | 'none'`.
- `onValueChange`: `(value: string, event: ChangeEvent<HTMLTextAreaElement>) => void`. Called with the new text whenever it changes, after `onChange`.
- `readonly`: `boolean`.

Data attributes: `data-color`, `data-disabled`, `data-radius`, `data-resize`, `data-size`, `data-variant`.

### TextArea.Input

The textarea input element. Takes every `textarea` attribute.

- `onValueChange`: `(value: string, event: ChangeEvent<HTMLTextAreaElement>) => void`. Called with the new text whenever it changes, after `onChange`.

### TextArea.Root

The root container for the TextArea. Takes every `div` attribute.

- `color`: `string`.
- `variant`: `string`.
- `size`: `string`.
- `resize`: `'horizontal' | 'vertical' | 'both' | 'none'`.
- `radius`: `string`.

Data attributes: `data-color`, `data-radius`, `data-resize`, `data-size`, `data-variant`.

## Keyboard

- `Tab`: Moves focus to and from the textarea using the browser focus order.
- `Shift + Tab`: Moves focus to the previous focusable element using the browser focus order.
- `Enter`: Inserts a line break while focus is inside the textarea.
