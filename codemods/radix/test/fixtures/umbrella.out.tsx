import * as Radix from 'radix-ui';
import LabelPrimitive from '@radui/ui/Label';
import Direction from '@radui/ui/DirectionProvider';
import * as Dialog from '@radui/ui/Dialog';
import type * as React from 'react';

type Label = React.ComponentProps<typeof LabelPrimitive>;

export const Page = (props: Label) => (
    <Direction dir="rtl">
        <LabelPrimitive {...props} />
        <Dialog.Root>
            <Dialog.Trigger>Open</Dialog.Trigger>
        </Dialog.Root>
        <Radix.AccessibleIcon.Root label="Close"><svg /></Radix.AccessibleIcon.Root>
    </Direction>
);
