# Em

> Emphasises text with an em element.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/em

```tsx
import Em from '@radui/ui/Em'
```

## What it does

- Renders as semantic <em> HTML element
- Applies italic styling by default
- Maintains proper emphasis semantics for accessibility
- Customizable with className and style props

## Example

```tsx
import Em from "@radui/ui/Em"
import Text from "@radui/ui/Text"
import Card from "@radui/ui/Card"

const EmExample = () => {
    return (
        <Card className="text-gray-950 bg-gray-50">
            <Text>I have a dream of a scene between the green <Em className="text-gray-1000">hills</Em>.</Text>
            <Text>Clouds pull away and the sunlight's <Em className="text-gray-1000">revealed</Em>.</Text>
            <Text>People don't talk about keeping it <Em className="text-gray-1000">real</Em>.</Text>
            <Text>It's understood that they actually <Em className="text-gray-1000">will</Em>.</Text>
        </Card>
    )
}

export default EmExample;
```

## API

### Em

A component for emphasizing text by rendering it as an <em> element with italic styling. Takes every HTML attribute.
