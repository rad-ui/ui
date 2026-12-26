import { Tabs } from '@base-ui/react/tabs';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function TabsFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    return (
        <Tabs.Root value={value ?? undefined} defaultValue={SECTIONS[0].id} onValueChange={onValueChange}>
            {/* The other libraries select a tab when it gets focus by default; Base UI has it as an option. */}
            <Tabs.List aria-label="Sections" activateOnFocus>
                {SECTIONS.map((section) => <Tabs.Tab key={section.id} value={section.id}>{section.title}</Tabs.Tab>)}
            </Tabs.List>
            {SECTIONS.map((section) => <Tabs.Panel key={section.id} value={section.id}>{section.body} Revision {rev}</Tabs.Panel>)}
        </Tabs.Root>
    );
}
