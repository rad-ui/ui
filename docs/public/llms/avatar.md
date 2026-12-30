# Avatar

> A person or brand, as an image or initials.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/avatar

```tsx
import Avatar from '@radui/ui/Avatar'
```

Parts: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`. Always use the parts: `<Avatar>` on its own is not a component.

## What it does

- Adds a fallback if the image is not available
- SSR compatible

## Example

```tsx
"use client"
import Avatar from "@radui/ui/Avatar"

const AvatarExample = () => {
    return <Avatar.Root>
        <Avatar.Image src="https://i.pravatar.cc/1000" />
        <Avatar.Fallback>KL</Avatar.Fallback>
    </Avatar.Root>
}

export default AvatarExample;
```

## API

### Avatar.Root

The root component for the Avatar. Takes every HTML attribute. Supports `asChild`.

- `color`: `string`. The color of the AvatarRoot. Default: ````.
- `size`: `string`. The size of the AvatarRoot. Default: ````.
- `variant`: `string`. The variant of the AvatarRoot. Default: ````.

Data attributes: `data-color`, `data-error`, `data-loading`, `data-size`, `data-variant`.

### Avatar.Image

The image component for the Avatar. Takes every HTML attribute. Supports `asChild`.

- `alt`: `string`. The alternative text for the image.
- `src`: `string`. The source of the image.
- `onLoadingStatusChange`: `(status: AvatarImageLoadingStatus) => void`. Called with loading, loaded or error as the image loads, fails or changes src (a missing src reports error).

Data attributes: `data-loading`, `data-state` (`loaded`, `loading`).

### Avatar.Fallback

The fallback component for the Avatar when the image fails to load. Takes every HTML attribute. Supports `asChild`.

- `delay`: `number`. Wait this many ms before showing the fallback, so it doesn't flash while a fast image loads. Default: `0`.
- `delayMs`: `number`.

## Types

```ts
type AvatarImageLoadingStatus = 'loading' | 'loaded' | 'error';
```
