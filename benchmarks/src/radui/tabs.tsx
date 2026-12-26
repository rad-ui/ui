import Tabs from '@radui/ui/Tabs';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function TabsFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    return (
        <Tabs.Root value={value ?? undefined} defaultValue={SECTIONS[0].id} onValueChange={onValueChange}>
            <Tabs.List aria-label="Sections">
                {SECTIONS.map((section) => <Tabs.Trigger key={section.id} value={section.id}>{section.title}</Tabs.Trigger>)}
            </Tabs.List>
            {SECTIONS.map((section) => <Tabs.Content key={section.id} value={section.id}>{section.body} Revision {rev}</Tabs.Content>)}
        </Tabs.Root>
    );
}
