import * as Menu from '@radui/ui/DropdownMenu';
import * as React from 'react';

const Item = ({ inset, ...props }: React.ComponentProps<typeof Menu.Item> & { inset?: boolean }) => (
    <Menu.Item style={{ width: "100%", textAlign: "start" }} data-inset={inset} {...props} />
);

export const Actions = ({ open, onKeep }: { open: boolean; onKeep: (event: Event) => void }) => (
    <Menu.Root wrapper={false} open={open} modal={false}>
        <Menu.Trigger>Open</Menu.Trigger>
        <Menu.Portal>
            <Menu.Content
                sideOffset={0}
                align="end"
                /* TODO(rad-ui): menus take one number for all sides. Was: collisionPadding={{ top: 8 }} */
                className="max-h-[var(--rad-ui-floating-available-height)] min-w-(--rad-ui-floating-reference-width) origin-(--rad-ui-floating-transform-origin)"
            >
                <Menu.GroupLabel>Actions</Menu.GroupLabel>
                <Item label="Copy it" onSelect={(event) => event.preventDefault()}>Copy</Item>
                <Menu.CheckboxItem style={{ width: "100%", textAlign: "start" }} checked closeOnClick={false}>
                    <Menu.ItemIndicator>✓</Menu.ItemIndicator>
                    Wrap
                </Menu.CheckboxItem>
                <Menu.CheckboxItem closeOnClick style={{ width: "100%", textAlign: "start" }} checked /* TODO(rad-ui): to keep the menu open use `closeOnClick={false}`; `preventDefault()` in this handler also stops the item from changing in Rad UI */ onSelect={onKeep}>Lines</Menu.CheckboxItem>
                <Menu.RadioGroup value="a"><Menu.RadioItem closeOnClick style={{ width: "100%", textAlign: "start" }} value="a">A</Menu.RadioItem></Menu.RadioGroup>
                <Menu.Separator />
                <Menu.Sub wrapper={false}>
                    <Menu.SubTrigger style={{ width: "100%", textAlign: "start" }}>More</Menu.SubTrigger>
                    <Menu.Portal><Menu.Content sideOffset={2}>Nested</Menu.Content></Menu.Portal>
                </Menu.Sub>
                <Menu.Arrow />
            </Menu.Content>
        </Menu.Portal>
    </Menu.Root>
);
