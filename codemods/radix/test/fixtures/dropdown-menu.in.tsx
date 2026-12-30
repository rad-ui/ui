import * as Menu from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

const Item = ({ inset, ...props }: React.ComponentProps<typeof Menu.Item> & { inset?: boolean }) => (
    <Menu.Item data-inset={inset} {...props} />
);

export const Actions = ({ open, onKeep }: { open: boolean; onKeep: (event: Event) => void }) => (
    <Menu.Root open={open} modal={false}>
        <Menu.Trigger>Open</Menu.Trigger>
        <Menu.Portal>
            <Menu.Content
                loop
                align="end"
                collisionPadding={{ top: 8 }}
                className="max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-(--radix-dropdown-menu-trigger-width) origin-(--radix-dropdown-menu-content-transform-origin)"
            >
                <Menu.Label>Actions</Menu.Label>
                <Item textValue="Copy it" onSelect={(event: Event) => event.preventDefault()}>Copy</Item>
                <Menu.CheckboxItem checked onSelect={(event) => event.preventDefault()}>
                    <Menu.ItemIndicator>✓</Menu.ItemIndicator>
                    Wrap
                </Menu.CheckboxItem>
                <Menu.CheckboxItem checked onSelect={onKeep}>Lines</Menu.CheckboxItem>
                <Menu.RadioGroup value="a"><Menu.RadioItem value="a">A</Menu.RadioItem></Menu.RadioGroup>
                <Menu.Separator />
                <Menu.Sub>
                    <Menu.SubTrigger>More</Menu.SubTrigger>
                    <Menu.Portal><Menu.SubContent sideOffset={2}>Nested</Menu.SubContent></Menu.Portal>
                </Menu.Sub>
                <Menu.Arrow />
            </Menu.Content>
        </Menu.Portal>
    </Menu.Root>
);
