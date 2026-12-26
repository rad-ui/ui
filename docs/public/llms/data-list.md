# DataList

> Key and value pairs, such as a profile or metadata.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/data-list

```tsx
import DataList from '@radui/ui/DataList'
```

Parts: `DataList.Root`, `DataList.Item`, `DataList.Label`, `DataList.Value`. Always use the parts: `<DataList>` on its own is not a component.

## What it does

- Label and value pairs in a definition list, so screen readers read them as pairs
- Size and colour from the theme
- Values take any content: text, badges, links, avatars

## Anatomy

```tsx
import DataList from "@radui/ui/DataList"

export default () => {
    return (
        <DataList.Root>
            <DataList.Item>
                <DataList.Label />
                <DataList.Value />
            </DataList.Item>
        </DataList.Root>
    )
}
```

## Example

```tsx
"use client"

import DataList from "@radui/ui/DataList"

const DataListExample = () => {
    return (
        <DataList.Root>
            <DataList.Item>
                <DataList.Label>Name</DataList.Label>
                <DataList.Value>Jane Doe</DataList.Value>
            </DataList.Item>
            <DataList.Item>
                <DataList.Label>Role</DataList.Label>
                <DataList.Value>Senior Engineer</DataList.Value>
            </DataList.Item>
            <DataList.Item>
                <DataList.Label>Location</DataList.Label>
                <DataList.Value>San Francisco, CA</DataList.Value>
            </DataList.Item>
        </DataList.Root>
    )
}

export default DataListExample
```

## API

### DataList.Root

The root DataList container. Wraps all items and controls the size of the list. Takes every HTML attribute.

- `size`: `string`. Controls font size and row gap. One of: small, medium, large.

Data attributes: `data-size`.

### DataList.Item

A single key-value row. Renders as a CSS subgrid row spanning both label and value columns. Takes every `div` attribute.

### DataList.Label

The label part of a key-value pair. Renders as a <dt> element. Supports an independent accent color. Takes every HTML attribute.

- `color`: `string`. Accent color applied to this label only, independent of the root. Sets data-rad-ui-accent-color on the element.

Data attributes: `data-color`.

### DataList.Value

The value part of a key-value pair. Renders as a <dd> element. Takes every HTML attribute.
