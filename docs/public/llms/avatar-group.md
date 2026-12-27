# AvatarGroup

> Several avatars stacked with an overflow count.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/avatar-group

```tsx
import AvatarGroup from '@radui/ui/AvatarGroup'
```

Parts: `AvatarGroup.Root`, `AvatarGroup.Item`, `AvatarGroup.Avatar`, `AvatarGroup.Fallback`. Always use the parts: `<AvatarGroup>` on its own is not a component.

## What it does

- Overlaps a row of Avatar parts with a configurable size and colour
- Each item keeps Avatar's image loading states and fallback

## Anatomy

```tsx
import AvatarGroup from "@radui/ui/AvatarGroup";

export default () => {
    return (
        <AvatarGroup.Root>
            <AvatarGroup.Item>
                <AvatarGroup.Avatar src="/ada.png" alt="Ada" />
                <AvatarGroup.Fallback>AL</AvatarGroup.Fallback>
            </AvatarGroup.Item>
        </AvatarGroup.Root>
    )
}
```

## Example

```tsx
"use client";
import AvatarGroup from "@radui/ui/AvatarGroup";

const AvatarGroupExample = () => (
  <AvatarGroup.Root>
    <AvatarGroup.Item color='blue'>
      <AvatarGroup.Avatar src="https://i.pravatar.cc/64" alt="Avatar 1" />
      <AvatarGroup.Fallback>RU</AvatarGroup.Fallback>
    </AvatarGroup.Item>
    <AvatarGroup.Item color='red'>
      <AvatarGroup.Avatar src="https://i.pravatar.cc/65" alt="Avatar 2" />
      <AvatarGroup.Fallback>PK</AvatarGroup.Fallback>
    </AvatarGroup.Item>
    <AvatarGroup.Item color='green'>
      <AvatarGroup.Avatar src="https://i.pravatar.cc/66" alt="Avatar 3" />
      <AvatarGroup.Fallback>RS</AvatarGroup.Fallback>
    </AvatarGroup.Item>
  </AvatarGroup.Root>
)

export default AvatarGroupExample;
```

## API

### AvatarGroup.Root

The root component for the AvatarGroup. Takes every HTML attribute. Supports `asChild`.

- `size`: `string`. The size of the AvatarGroup.
- `variant`: `string`. The variant of the AvatarGroup.

Data attributes: `data-size`, `data-variant`.

### AvatarGroup.Item

The item component for the AvatarGroup. Takes every HTML attribute. Supports `asChild`.

- `color`: `string`. The color of the AvatarGroupItem.

Data attributes: `data-color`, `data-error`, `data-loading`.

### AvatarGroup.Avatar

The avatar component for the AvatarGroup. Takes every HTML attribute. Supports `asChild`.

- `alt`: `string`. The alt text for the avatar.
- `src`: `string`. The source of the avatar.
- `onLoadingStatusChange`: `(status: AvatarImageLoadingStatus) => void`.

Data attributes: `data-loading`, `data-state` (`loaded`, `loading`).

### AvatarGroup.Fallback

The fallback component for the AvatarGroup. Takes every HTML attribute. Supports `asChild`.

- `delay`: `number`.
- `delayMs`: `number`.

## Types

```ts
type AvatarImageLoadingStatus = 'loading' | 'loaded' | 'error';
```
