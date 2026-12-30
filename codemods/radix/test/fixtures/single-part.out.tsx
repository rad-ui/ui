import AspectRatioPrimitive from '@radui/ui/AspectRatio';
import LabelPrimitive from '@radui/ui/Label';
import Line from '@radui/ui/Separator';
import Slot, { type SlotProps } from '@radui/ui/Slot';
import Toggle from '@radui/ui/Toggle';
import VisuallyHidden from '@radui/ui/VisuallyHidden';
import * as React from 'react';

const Label = React.forwardRef<
    React.ElementRef<typeof LabelPrimitive>,
    React.ComponentPropsWithoutRef<typeof LabelPrimitive>
>((props, ref) => <LabelPrimitive ref={ref} {...props} />);
Label.displayName = LabelPrimitive.displayName;

export const Button = ({ asChild, ...props }: SlotProps & { asChild?: boolean }) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp {...props} />;
};

export const Page = () => (
    <AspectRatioPrimitive ratio={16 / 9}>
        <Label htmlFor="name">Name</Label>
        <Line decorative orientation="vertical" />
        <Toggle defaultPressed className="data-[state=on]:bg-accent">Bold</Toggle>
        <VisuallyHidden>Hidden</VisuallyHidden>
    </AspectRatioPrimitive>
);
