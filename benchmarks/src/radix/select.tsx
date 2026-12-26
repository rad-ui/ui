import { Label, Select } from 'radix-ui';
import { makeItems, type ListFixtureProps } from '../shared';

export default function SelectFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <>
            <Label.Root htmlFor="fruit">Fruit</Label.Root>
            <Select.Root open={open} onOpenChange={onOpenChange}>
                <Select.Trigger id="fruit">
                    <Select.Value placeholder="Pick a fruit" />
                </Select.Trigger>
                <Select.Portal>
                    <Select.Content position="popper" sideOffset={4} align="start">
                        <Select.Viewport>
                            <Select.Group>
                                <Select.Label>Fruit, revision {rev}</Select.Label>
                                {makeItems(count).map((item) => (
                                    <Select.Item key={item.id} value={item.id} disabled={item.disabled}>
                                        <Select.ItemText>{item.label}</Select.ItemText>
                                        <Select.ItemIndicator>✓</Select.ItemIndicator>
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        </Select.Viewport>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        </>
    );
}
