# AspectRatio

> Keeps media at a fixed ratio while it scales.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/aspect-ratio

```tsx
import AspectRatio from '@radui/ui/AspectRatio'
```

## What it does

- Takes any ratio as a number or a string such as "16/9"
- The content fills the box; use object-fit on media to control cropping
- No layout shift: the box reserves its height before the media loads

## Example

```tsx
import AspectRatio from "@radui/ui/AspectRatio"

const AspectRatioExample = () => (
    <AspectRatio ratio="16/9">
        <img
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            className="Image"
            src="https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?cs=srgb&dl=pexels-bri-schneiter-28802-346529.jpg&fm=jpg"
            alt="Landscape photograph"
        />
    </AspectRatio>
)

export default AspectRatioExample
```

## API

### AspectRatio

Takes every `div` attribute.

- `ratio`: `string | number`. Used to set desired ratio. Default: `1`.
