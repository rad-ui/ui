# Minimap

> A scaled overview that jumps between sections.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/minimap

```tsx
import Minimap from '@radui/ui/Minimap'
```

Parts: `Minimap.Root`, `Minimap.Item`, `Minimap.Track`, `Minimap.Line`, `Minimap.Content`, `Minimap.Bubble`, `Minimap.Provider`, `Minimap.Waypoint`. Always use the parts: `<Minimap>` on its own is not a component.

## What it does

- Registers waypoints in long content and draws a scaled map of them
- Clicking a bubble scrolls its section into view
- Highlights the section currently in the viewport
- Works with any scroll container through Minimap.Provider

## Anatomy

```tsx
import Minimap from "@radui/ui/Minimap"

export default () => {
    return (
        <Minimap.Provider>
            <Minimap.Waypoint value="section">
                {/* page section content */}
            </Minimap.Waypoint>
            <Minimap.Root>
                <Minimap.Item value="section">
                    <Minimap.Track>
                        <Minimap.Bubble />
                        <Minimap.Line />
                    </Minimap.Track>
                    <Minimap.Content />
                </Minimap.Item>
            </Minimap.Root>
        </Minimap.Provider>
    )
}
```

## Example

```tsx
"use client"

import Minimap from "@radui/ui/Minimap"

const sections = [
    { value: "section-intro", title: "Introduction", body: "Start here for an overview of the page and what it covers." },
    { value: "section-install", title: "Installation", body: "Add the package and import the styles once at the root of your app." },
    { value: "section-usage", title: "Usage", body: "Compose the parts you need. Each part exposes data attributes for styling." },
    { value: "section-api", title: "API", body: "Every part forwards its ref and accepts the props of the element it renders." }
]

const MinimapExample = () => {
    return (
        <Minimap.Provider className="flex w-full gap-8">
            <div className="h-64 flex-1 overflow-y-auto pr-4">
                {sections.map((section) => (
                    <Minimap.Waypoint key={section.value} value={section.value}>
                        <section className="min-h-48 py-2">
                            <h3 className="mb-2 font-semibold">{section.title}</h3>
                            <p className="text-sm">{section.body}</p>
                        </section>
                    </Minimap.Waypoint>
                ))}
            </div>
            <Minimap.Root aria-label="On this page">
                {sections.map((section, index) => (
                    <Minimap.Item key={section.value} value={section.value}>
                        <Minimap.Track>
                            <Minimap.Bubble>{index + 1}</Minimap.Bubble>
                            <Minimap.Line />
                        </Minimap.Track>
                        <Minimap.Content>{section.title}</Minimap.Content>
                    </Minimap.Item>
                ))}
            </Minimap.Root>
        </Minimap.Provider>
    )
}

export default MinimapExample
```

## API

### Minimap.Root

Takes every `div` attribute.

### Minimap.Item

A button that scrolls to the matching waypoint. Exposes data-in-view while its waypoint is visible. Give it visible text or an aria-label. Takes every `button` attribute.

- `value` (required): `string`. Value of the Minimap.Waypoint this item tracks and scrolls to.

Data attributes: `data-in-view` (`false`, `true`).

### Minimap.Track

Takes every HTML attribute.

### Minimap.Line

Takes every HTML attribute.

Data attributes: `data-in-view` (`false`, `true`).

### Minimap.Content

Takes every HTML attribute.

### Minimap.Bubble

Takes every HTML attribute.

Data attributes: `data-in-view` (`false`, `true`).

### Minimap.Provider

Wraps both the waypoints and the minimap so they can share in-view state. Takes every HTML attribute.

- `scrollable`: `boolean`. Scroll the provider element itself when an item is clicked. Otherwise the nearest scrollable ancestor of the waypoint is used, falling back to the document. Default: `false`.

### Minimap.Waypoint

Registers a section in the minimap. Takes every HTML attribute.

- `value`: `string | null`. Unique identifier linking the waypoint to the Minimap.Item with the same value. Must be rendered inside Minimap.Provider.
