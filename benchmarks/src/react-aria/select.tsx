import { Button, Header, Label, ListBox, ListBoxItem, ListBoxSection, Popover, Select, SelectValue } from 'react-aria-components';
import { makeItems, type ListFixtureProps } from '../shared';

export default function SelectFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <Select isOpen={open} onOpenChange={onOpenChange} placeholder="Pick a fruit">
            <Label>Fruit</Label>
            <Button><SelectValue /></Button>
            <Popover offset={4} placement="bottom start">
                <ListBox>
                    <ListBoxSection>
                        <Header>Fruit, revision {rev}</Header>
                        {makeItems(count).map((item) => (
                            <ListBoxItem key={item.id} id={item.id} textValue={item.label} isDisabled={item.disabled}>
                                {({ isSelected }) => <><span>{item.label}</span>{isSelected && <span aria-hidden>✓</span>}</>}
                            </ListBoxItem>
                        ))}
                    </ListBoxSection>
                </ListBox>
            </Popover>
        </Select>
    );
}
