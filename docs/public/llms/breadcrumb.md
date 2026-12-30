# Breadcrumb

> Shows where the current page sits in the hierarchy.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/breadcrumb

```tsx
import Breadcrumb from '@radui/ui/Breadcrumb'
```

Parts: `Breadcrumb.Root`, `Breadcrumb.List`, `Breadcrumb.Item`, `Breadcrumb.Link`, `Breadcrumb.Page`, `Breadcrumb.Separator`. Always use the parts: `<Breadcrumb>` on its own is not a component.

## What it does

- Uses native nav and ordered-list semantics
- Marks the current page with aria-current by default
- Supports router links through Breadcrumb.Link asChild
- Exposes stable classes for each part
- Allows custom separator content

## Example

```tsx
"use client"

import Breadcrumb from "@radui/ui/Breadcrumb"

const BreadcrumbExample = () => (
    <Breadcrumb.Root>
        <Breadcrumb.List>
            <Breadcrumb.Item>
                <Breadcrumb.Link href="/docs">Docs</Breadcrumb.Link>
                <Breadcrumb.Separator />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
                <Breadcrumb.Link href="/docs/components">Components</Breadcrumb.Link>
                <Breadcrumb.Separator />
            </Breadcrumb.Item>
            <Breadcrumb.Item>
                <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
            </Breadcrumb.Item>
        </Breadcrumb.List>
    </Breadcrumb.Root>
)

export default BreadcrumbExample
```

## API

### Breadcrumb.Root

The navigation landmark that labels the breadcrumb trail. Takes every HTML attribute.

### Breadcrumb.List

Takes every `ol` attribute.

### Breadcrumb.Item

Takes every `li` attribute.

### Breadcrumb.Link

Takes every `a` attribute. Supports `asChild`.

### Breadcrumb.Page

Takes every `span` attribute.

### Breadcrumb.Separator

Takes every `span` attribute.

## Keyboard

- `Tab`: Moves focus between breadcrumb links in document order.
- `Enter`: Activates the focused breadcrumb link.
