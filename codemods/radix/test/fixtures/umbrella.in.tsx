import * as Radix from 'radix-ui';
import type * as React from 'react';

type Label = React.ComponentProps<typeof Radix.Label.Root>;

export const Page = (props: Label) => (
    <Radix.Direction.Provider dir="rtl">
        <Radix.Label.Root {...props} />
        <Radix.Dialog.Root>
            <Radix.Dialog.Trigger>Open</Radix.Dialog.Trigger>
        </Radix.Dialog.Root>
        <Radix.AccessibleIcon.Root label="Close"><svg /></Radix.AccessibleIcon.Root>
    </Radix.Direction.Provider>
);
