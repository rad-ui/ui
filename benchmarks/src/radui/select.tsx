import Select from '@radui/ui/Select';
import { makeItems, type ListFixtureProps } from '../shared';

export default function SelectFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <Select.Root open={open} onOpenChange={onOpenChange} sideOffset={4} align="start">
            <Select.Label>Fruit</Select.Label>
            <Select.Trigger>
                <Select.Value placeholder="Pick a fruit" />
            </Select.Trigger>
            <Select.Portal>
                <Select.Content>
                    <Select.Group>
                        <Select.GroupLabel>Fruit, revision {rev}</Select.GroupLabel>
                        {makeItems(count).map((item) => (
                            <Select.Item key={item.id} value={item.id} disabled={item.disabled}>
                                <Select.ItemText>{item.label}</Select.ItemText>
                                <Select.ItemIndicator>✓</Select.ItemIndicator>
                            </Select.Item>
                        ))}
                    </Select.Group>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
}
