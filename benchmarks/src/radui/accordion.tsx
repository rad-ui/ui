import Accordion from '@radui/ui/Accordion';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function AccordionFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    return (
        <Accordion.Root type="single" collapsible value={value === null ? '' : value} onValueChange={(next) => onValueChange?.((next as string) || null)}>
            {SECTIONS.map((section) => (
                <Accordion.Item key={section.id} value={section.id}>
                    <Accordion.Header>
                        <Accordion.Trigger>{section.title}</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>{section.body} Revision {rev}</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}
