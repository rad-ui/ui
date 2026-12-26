import { Accordion } from '@base-ui/react/accordion';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function AccordionFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    const values = value === undefined ? undefined : value === null ? [] : [value];
    return (
        <Accordion.Root value={values} onValueChange={(next) => onValueChange?.((next[0] as string | undefined) ?? null)}>
            {SECTIONS.map((section) => (
                <Accordion.Item key={section.id} value={section.id}>
                    <Accordion.Header>
                        <Accordion.Trigger>{section.title}</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel>{section.body} Revision {rev}</Accordion.Panel>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}
