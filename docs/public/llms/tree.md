# Tree

> Nested items like folders and files.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/tree

```tsx
import Tree from '@radui/ui/Tree'
```

Parts: `Tree.Root`, `Tree.Item`. Always use the parts: `<Tree>` on its own is not a component.

## What it does

- Nested items with expand and collapse, controlled through expanded and onExpandedChange
- ArrowUp and ArrowDown move between visible items, ArrowRight expands or descends, ArrowLeft collapses or ascends
- Selection through isSelected and onToggleSelect
- Items carry aria-level, aria-expanded and aria-selected

## Anatomy

```tsx
import Tree from "@radui/ui/Tree"

const item = { label: 'Parent', expanded: true, items: [{ label: 'Child', expanded: false }] }

export default () => {
    return (
        <Tree.Root>
            <Tree.Item item={item}>
                {item.label}
            </Tree.Item>
        </Tree.Root>
    )
}
```

## Example

```tsx
"use client"

import Tree from "@radui/ui/Tree"

const items = [
    {
        label: 'src',
        expanded: true,
        items: [
            {
                label: 'components',
                expanded: false,
                items: [
                    { label: 'Button.tsx', expanded: false },
                    { label: 'Input.tsx', expanded: false }
                ]
            },
            {
                label: 'utils',
                expanded: false,
                items: [
                    { label: 'helpers.ts', expanded: false }
                ]
            },
            { label: 'index.ts', expanded: false }
        ]
    },
    { label: 'package.json', expanded: false },
    { label: 'tsconfig.json', expanded: false }
]

const TreeExample = () => {
    return (
        <Tree.Root>
            {items.map((item) => (
                <Tree.Item key={item.label} item={item}>
                    {item.label}
                </Tree.Item>
            ))}
        </Tree.Root>
    )
}

export default TreeExample
```

## API

### Tree.Root

The root Tree component. Takes every HTML attribute. Supports `asChild`.

- `aria-label`: `string`. Defines a string value that labels the current element.
- `aria-labelledby`: `string`. Identifies the element (or elements) that labels the current element.
- `loop`: `boolean`. Whether arrow key navigation wraps from the last visible item to the first, and from the first to the last. Default: `true`.
- `dir`: `'ltr' | 'rtl'`. Reading direction. In `rtl`, ArrowLeft expands and ArrowRight collapses.
- `expanded`: `string[]`. Keys of the expanded items (controlled). An item's key is its `id`, else `value`, else `label`. Without `expanded` or `defaultExpanded`, items follow their own `expanded` field.
- `defaultExpanded`: `string[]`. Keys of the items expanded at first (uncontrolled).
- `onExpandedChange`: `(expanded: string[]) => void`. Called with the keys of the expanded items when one expands or collapses.

### Tree.Item

A single tree node rendered from an item object. Takes every `button` attribute. Supports `asChild`.

- `item` (required): `any`. Node data for this item. Use item.items for children and item.expanded for the initial expanded state.
- `level`: `number`. Zero-based nesting level. Nested items receive this automatically. Default: `0`.
- `parentId`: `string | null`.
- `isSelected`: `boolean`. Marks this item as selected when selection is managed externally. Default: `false`.
- `onToggleSelect`: `(id: string, item: any) => void`. Called with the internal item id and node data when an item is selected.
- `getIsSelected`: `(item: any) => boolean`. Returns whether a child item should be marked selected.
- `onChildRefReady`: `(childRef: RefObject<HTMLButtonElement>) => void`.
- `label`: `string`.
- `description`: `string`.
- `required`: `boolean`.

Data attributes: `data-has-children`, `data-level`, `data-parent-id`, `data-selected`, `data-toggled`.

## Keyboard

- `Tab`: Moves focus into the tree and onto the current roving tree item.
- `ArrowDown`: Moves focus to the next visible tree item. With loop enabled, focus wraps from the last visible item to the first.
- `ArrowUp`: Moves focus to the previous visible tree item. With loop enabled, focus wraps from the first visible item to the last.
- `ArrowRight`: Expands a collapsed parent item. When the parent is already expanded, moves focus to its first child.
- `ArrowLeft`: Collapses an expanded parent item. From a collapsed child or leaf item, moves focus back to the parent item.
- `Home`: Moves focus to the first visible tree item.
- `End`: Moves focus to the last visible tree item.
- `Enter`: Runs onToggleSelect for the focused item when selection is controlled by the consumer.
