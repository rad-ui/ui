import * as SelectPrimitive from '@radix-ui/react-select';
import * as React from 'react';

const Select = SelectPrimitive.Root;
const SelectTrigger = ({ children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) => (
    <SelectPrimitive.Trigger {...props}>
        {children}
        <SelectPrimitive.Icon asChild><span>▾</span></SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
);
const SelectContent = ({ children, position = 'popper', ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) => (
    <SelectPrimitive.Portal>
        <SelectPrimitive.Content position={position} className="max-h-(--radix-select-content-available-height)" {...props}>
            <SelectPrimitive.ScrollUpButton>▴</SelectPrimitive.ScrollUpButton>
            <SelectPrimitive.Viewport className="h-[var(--radix-select-trigger-height)] min-w-[var(--radix-select-trigger-width)]">{children}</SelectPrimitive.Viewport>
            <SelectPrimitive.ScrollDownButton>▾</SelectPrimitive.ScrollDownButton>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
);

export const Fruit = () => (
    <>
        <Select onValueChange={(fruit: 'apple' | 'pear') => console.log(fruit)}>
            <SelectTrigger><SelectPrimitive.Value placeholder="Fruit" /></SelectTrigger>
            <SelectContent position="item-aligned" onCloseAutoFocus={(event) => event.preventDefault()}>
                <SelectPrimitive.Group>
                    <SelectPrimitive.Label>Fruit</SelectPrimitive.Label>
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
