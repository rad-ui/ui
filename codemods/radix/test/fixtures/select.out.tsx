import * as SelectPrimitive from '@radui/ui/Select';
import * as React from 'react';

const Select = SelectPrimitive.Root;
const SelectTrigger = ({ children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) => (
    <SelectPrimitive.Trigger keepChildren {...props}>
        {children}
        <SelectPrimitive.Icon asChild><span>▾</span></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
);
const SelectContent = ({ children, position = 'popper', ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) => (
    <SelectPrimitive.Portal>
        <SelectPrimitive.Content sideOffset={0} position={position} className="max-h-(--rad-ui-floating-available-height)" {...props}>
            <SelectPrimitive.ScrollUpArrow>▴</SelectPrimitive.ScrollUpArrow>
            <div className="min-w-[var(--rad-ui-floating-reference-width)]">{children}</div>
            <SelectPrimitive.ScrollDownArrow>▾</SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
);

export const Fruit = () => (
    <>
        <Select alignItemWithTrigger onValueChange={((fruit: 'apple' | 'pear') => console.log(fruit)) as (value: string) => void}>
            <SelectTrigger><SelectPrimitive.Value placeholder="Fruit" /></SelectTrigger>
            <SelectContent position="item-aligned" /* TODO(rad-ui): use `finalFocus` on the Root. Was: onCloseAutoFocus={(event) => event.preventDefault()} */>
                <SelectPrimitive.Group>
                    <SelectPrimitive.GroupLabel>Fruit</SelectPrimitive.GroupLabel>
                    <SelectPrimitive.Item value="apple">
                        <SelectPrimitive.ItemText>Apple</SelectPrimitive.ItemText>
                        <SelectPrimitive.ItemIndicator>✓</SelectPrimitive.ItemIndicator>
                    </SelectPrimitive.Item>
                </SelectPrimitive.Group>
                <SelectPrimitive.Separator />
            </SelectContent>
        </Select>
    </>
);
