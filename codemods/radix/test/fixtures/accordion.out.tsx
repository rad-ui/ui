import * as Accordion from '@radui/ui/Accordion';
import { useState } from 'react';

type Props = Extract<import("react").ComponentPropsWithoutRef<typeof Accordion.Root>, { type?: "single" }> & { label: string };

export const Faq = ({ label, ...props }: Props) => {
    const [open, setOpen] = useState('');
    return (
        <>
            <Accordion.Root type="single" collapsible value={open} onValueChange={(value) => setOpen?.(value ?? "")} aria-label={label}>
                <Accordion.Item value="a">
                    <Accordion.Header>
                        <Accordion.Trigger className="[&[data-state=open]>svg]:rotate-180">Question</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content className="h-[var(--radix-accordion-content-height)]">Answer</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
            <Accordion.Root type="multiple" onValueChange={(values) => values.length}>{null}</Accordion.Root>
            <Accordion.Root {...props}>{null}</Accordion.Root>
        </>
    );
};
