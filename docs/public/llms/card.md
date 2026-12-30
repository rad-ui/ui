# Card

> Groups related content and actions in one surface.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/card

```tsx
import Card from '@radui/ui/Card'
```

Parts: `Card.Root`, `Card.Action`, `Card.Content`, `Card.Description`, `Card.Footer`, `Card.Header`, `Card.Title`. `<Card>` is the same as `<Card.Root>`.

## What it does

- Provides a consistent container with proper spacing and borders
- Supports custom styling through className and customRootClass
- Supports compound subcomponents for structured layouts
- Supports visual variant and size tokens
- Works well with other components to create structured layouts

## Example

```tsx
'use client';

import Button from '@radui/ui/Button';
import Card from '@radui/ui/Card';

const CardExample = () => {
    return (
        <Card variant="outline" size="small" className="w-full max-w-[34rem]">
            <Card.Header>
                <Card.Title>Project Update</Card.Title>
                <Card.Description>A quick snapshot from the latest activity.</Card.Description>
            </Card.Header>
            <Card.Content>
                <p className="m-0 text-[0.95rem] leading-6 text-[var(--rad-ui-text-primary)]">
                    The latest changes are ready for review. Remaining work is limited to final QA and a short content pass before release.
                </p>
            </Card.Content>
            <Card.Footer>
                <Button className="w-full">Action</Button>
            </Card.Footer>
        </Card>
    );
};

export default CardExample;
```

## API

### Card.Root

The outer card container. Storybook uses this as the main entry point, with compound subcomponents inside. Takes every HTML attribute. Supports `asChild`.

- `variant`: `string`. Visual variant token used by the card theme.
- `size`: `string`. Size token used by the card theme.

Data attributes: `data-size`, `data-variant`.

### Card.Action

An action slot for compact controls placed in the card header region. Takes every HTML attribute. Supports `asChild`.

### Card.Content

The main body area for card content. Takes every HTML attribute. Supports `asChild`.

### Card.Description

Supporting text displayed under the card title. Takes every HTML attribute. Supports `asChild`.

### Card.Footer

The footer area for actions and secondary content. Takes every HTML attribute. Supports `asChild`.

### Card.Header

Wraps the title, description, and optional actions at the top of the card. Takes every HTML attribute. Supports `asChild`.

### Card.Title

A semantic heading used for the card title. Takes every HTML attribute. Supports `asChild`.
