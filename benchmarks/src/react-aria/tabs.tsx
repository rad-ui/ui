import { Tab, TabList, TabPanel, Tabs } from 'react-aria-components';
import { SECTIONS, type ValueFixtureProps } from '../shared';

export default function TabsFixture({ value, onValueChange, rev = 0 }: ValueFixtureProps) {
    return (
        <Tabs selectedKey={value ?? undefined} defaultSelectedKey={SECTIONS[0].id} onSelectionChange={(key) => onValueChange?.(String(key))}>
            <TabList aria-label="Sections">
                {SECTIONS.map((section) => <Tab key={section.id} id={section.id}>{section.title}</Tab>)}
            </TabList>
            {SECTIONS.map((section) => <TabPanel key={section.id} id={section.id}>{section.body} Revision {rev}</TabPanel>)}
        </Tabs>
    );
}
