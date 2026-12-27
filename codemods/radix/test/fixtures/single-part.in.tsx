import * as AspectRatioPrimitive from '@radix-ui/react-aspect-ratio';
import * as LabelPrimitive from '@radix-ui/react-label';
import { Separator as Line } from '@radix-ui/react-separator';
import { Slot, type SlotProps } from '@radix-ui/react-slot';
import { Root as Toggle } from '@radix-ui/react-toggle';
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';
import * as React from 'react';

const Label = React.forwardRef<
    React.ElementRef<typeof LabelPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>((props, ref) => <LabelPrimitive.Root ref={ref} {...props} />);
Label.displayName = LabelPrimitive.Root.displayName;

export const Button = ({ asChild, ...props }: SlotProps & { asChild?: boolean }) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp {...props} />;
};

export const Page = () => (
    <AspectRatioPrimitive.Root ratio={16 / 9}>
        <Label htmlFor="name">Name</Label>
        <Line decorative orientation="vertical" />
        <Toggle defaultPressed className="data-[state=on]:bg-accent">Bold</Toggle>
        <VisuallyHidden.Root>Hidden</VisuallyHidden.Root>
    </AspectRatioPrimitive.Root>
);
