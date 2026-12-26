import { Button, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from 'react-aria-components';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function AccordionFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    const keys = value === undefined ? undefined : value === null ? [] : [value];
    return (
        <DisclosureGroup expandedKeys={keys} onExpandedChange={(next) => onValueChange?.((Array.from(next)[0] as string | undefined) ?? null)}>
            {SECTIONS.map((section) => (
                <Disclosure key={section.id} id={section.id}>
                    <Heading>
                        <Button slot="trigger">{section.title}</Button>
                    </Heading>
                    <DisclosurePanel>{section.body} Revision {rev}</DisclosurePanel>
                </Disclosure>
            ))}
        </DisclosureGroup>
    );
}
