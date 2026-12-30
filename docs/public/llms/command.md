# Command

> A command palette for searchable actions.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/command

```tsx
import Command from '@radui/ui/Command'
```

Parts: `Command.Root`, `Command.Dialog`, `Command.Input`, `Command.List`, `Command.Item`, `Command.Group`, `Command.Empty`, `Command.Loading`, `Command.Separator`, `Command.Shortcut`. `<Command>` is the same as `<Command.Root>`.

## What it does

- Filters items as you type, with keywords for matches beyond the label
- Groups with headings, separators, an empty state and a loading state
- Arrow keys move the highlighted item; Enter selects it; loop wraps the list
- Command.Dialog mounts the palette in a modal with focus trapping and Escape to close
- Highlighted and selected items are announced through aria-activedescendant

## Anatomy

```tsx
import Command from '@radui/ui/Command';

export default function Anatomy() {
    return (
        <Command>
            <Command.Input />
            <Command.List>
                <Command.Empty />
                <Command.Group heading="Group">
                    <Command.Item value="item">
                        Item
                        <Command.Shortcut />
                    </Command.Item>
                </Command.Group>
                <Command.Separator />
                <Command.Loading>Loading…</Command.Loading>
            </Command.List>
        </Command>
    );
}
```

## Example

```tsx
'use client';

import React from 'react';
import Command from '@radui/ui/Command';
import {
    Bell,
    Calendar,
    CreditCard,
    FolderOpen,
    HelpCircle,
    Home,
    Inbox,
    Plus,
    Search,
    Settings,
    Sparkles
} from 'lucide-react';

const Row = ({ icon, label, description }: { icon: React.ReactNode; label: string; description?: string }) => (
    <span className="rad-ui-command-item-main">
        {icon}
        <span className="rad-ui-command-item-copy">
            <span className="rad-ui-command-item-label">{label}</span>
            {description ? <span className="rad-ui-command-item-description">{description}</span> : null}
        </span>
    </span>
);

const CommandExample = () => {
    return (
        <Command style={{ width: 416 }}>
            <Command.Input placeholder="Type a command or search..." />
            <Command.List>
                <Command.Empty>No results found.</Command.Empty>
                <Command.Group heading="Navigation">
                    <Command.Item value="home">
                        <Row icon={<Home />} label="Home" description="Overview and recent activity" />
                        <Command.Shortcut>⌘H</Command.Shortcut>
                    </Command.Item>
                    <Command.Item value="inbox">
                        <Row icon={<Inbox />} label="Inbox" description="Messages, approvals, and mentions" />
                        <Command.Shortcut>⌘I</Command.Shortcut>
                    </Command.Item>
                    <Command.Item value="billing">
                        <Row icon={<CreditCard />} label="Billing" description="Invoices, usage, and payment methods" />
                        <Command.Shortcut>⌘B</Command.Shortcut>
                    </Command.Item>
                    <Command.Item value="settings">
                        <Row icon={<Settings />} label="Settings" description="Workspace and account preferences" />
                        <Command.Shortcut>⌘,</Command.Shortcut>
                    </Command.Item>
                </Command.Group>
                <Command.Separator />
                <Command.Group heading="Create">
                    <Command.Item value="new-file">
                        <Row icon={<Plus />} label="New File" description="Create a file in the current workspace" />
                        <Command.Shortcut>⌘N</Command.Shortcut>
                    </Command.Item>
                    <Command.Item value="open-project">
                        <Row icon={<FolderOpen />} label="Open Project" description="Switch to another folder or repo" />
                        <Command.Shortcut>⌘O</Command.Shortcut>
                    </Command.Item>
                    <Command.Item value="search-everywhere">
                        <Row icon={<Search />} label="Search Everywhere" description="Find files, symbols, and commands" />
                        <Command.Shortcut>⌘P</Command.Shortcut>
                    </Command.Item>
                </Command.Group>
                <Command.Separator />
                <Command.Group heading="Workspace">
                    <Command.Item value="notifications">
                        <Row icon={<Bell />} label="Notifications" description="Alerts, updates, and release notes" />
                    </Command.Item>
                    <Command.Item value="calendar">
                        <Row icon={<Calendar />} label="Calendar" description="Upcoming events and scheduled work" />
                    </Command.Item>
                    <Command.Item value="ai-actions">
                        <Row icon={<Sparkles />} label="AI Actions" description="Generate, summarize, and transform content" />
                    </Command.Item>
                    <Command.Item value="support">
                        <Row icon={<HelpCircle />} label="Help & Support" description="Docs, onboarding, and contact options" />
                    </Command.Item>
                </Command.Group>
            </Command.List>
        </Command>
    );
};

export default CommandExample;
```

## API

### Command.Root

The inline command root. It owns filtering, keyboard navigation, and item registration. Takes every HTML attribute. Supports `asChild`.

- `defaultValue`: `string`. Initial search value in uncontrolled mode.
- `value`: `string`. Controlled search value.
- `onValueChange`: `(value: string) => void`. Called when the search value changes.
- `label`: `string`. Accessible label applied to the input and list. Default: `'Command menu'`.
- `shouldFilter`: `boolean`. Disables built-in filtering when false. Default: `true`.
- `filter`: `CommandFilter`. Custom scoring function for built-in filtering.
- `loop`: `boolean`. Wrap keyboard navigation from end to start. Default: `false`.

Data attributes: `data-slot` (`command-announcer`, `command-root`), `data-value`.

### Command.Dialog

A dialog-mounted command root built on the Rad UI dialog primitive. Takes every `div` attribute. Supports `asChild`.

- `label`: `string`.
- `filter`: `CommandFilter`.
- `defaultValue`: `string`.
- `value`: `string`.
- `onValueChange`: `(value: string) => void`.
- `loop`: `boolean`.
- `shouldFilter`: `boolean`.
- `open`: `boolean`. Controlled open state for the dialog wrapper.
- `onOpenChange`: `(open: boolean, details: OpenChangeDetails) => void`. Called with the next open state and details: `reason` (such as `trigger-press`, `outside-press`, `escape-key`, `close-press`), the `event`, and `cancel()` to keep it as it is.
- `onClickOutside`: `() => void`. Called when the overlay is clicked.
- `container`: `Element | null`. Optional portal container element.
- `overlayClassName`: `string`.
- `contentClassName`: `string`.
- `forceMount`: `boolean`.
- `contentProps`: `Omit<DialogPrimitiveContentProps, 'children' | 'className'>`.
- `overlayProps`: `Omit<DialogPrimitiveOverlayProps, 'className'>`.

Data attributes: `data-closed`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`, `data-open`, `data-slot` (`command-announcer`, `command-dialog-content`, `command-overlay`, `command-root`), `data-starting-style`, `data-state` (`closed`, `open`), `data-value`.

### Command.Input

Takes every HTML attribute.

- `value`: `string`.
- `onValueChange`: `(value: string) => void`.

Data attributes: `data-slot` (`command-input`).

### Command.List

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`command-list`).

### Command.Item

A selectable command option. Takes every HTML attribute.

- `onSelect`: `(value: string) => void`. Called when the item is chosen.
- `value`: `string`. Submitted to onSelect. Falls back to text content when possible.
- `keywords`: `string[]`. Extra search terms used by the built-in filter. Default: `[]`.
- `disabled`: `boolean`. Prevents selection. Default: `false`.
- `forceMount`: `boolean`. Keeps the item mounted even when filtered out. Default: `false`.

Data attributes: `data-disabled`, `data-selected`, `data-slot` (`command-item`), `data-value`.

### Command.Group

Takes every HTML attribute. Supports `asChild`.

- `heading`: `ReactNode`.
- `forceMount`: `boolean`.

Data attributes: `data-slot` (`command-group`, `command-group-heading`, `command-group-items`).

### Command.Empty

Takes every HTML attribute. Supports `asChild`.

- `forceMount`: `boolean`.

Data attributes: `data-slot` (`command-empty`), `data-state` (`visible`).

### Command.Loading

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`command-loading`).

### Command.Separator

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`command-separator`).

### Command.Shortcut

Takes every HTML attribute. Supports `asChild`.

Data attributes: `data-slot` (`command-shortcut`).

## Keyboard

- `ArrowDown`: Moves the active selection to the next available command item.
- `ArrowUp`: Moves the active selection to the previous available command item.
- `Home`: Moves the active selection to the first available command item.
- `End`: Moves the active selection to the last available command item.
- `Enter`: Runs the active command from the input, or the focused command item from the list.
- `Space`: Runs the focused command item when focus is inside the list.
- `Escape`: Closes the command palette when it is rendered with Command.Dialog.
- `Tab`: Moves focus through or out of the command palette using the normal page tab order.

## Types

```ts
type CommandFilter = (value: string, search: string, keywords: string[]) => number;

type OpenChangeDetails = {
    reason: OpenChangeReason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current open state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

type OpenChangeReason = 'trigger-press' | 'trigger-hover' | 'trigger-focus' | 'outside-press' | 'escape-key' | 'focus-out' | 'close-press' | 'item-press' | 'list-navigation' | 'imperative-action' | 'none';
```
