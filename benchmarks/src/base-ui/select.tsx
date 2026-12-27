import { Select } from '@base-ui/react/select';
import { makeItems, type ListFixtureProps } from '../shared';

const labels = new Map<number, { value: string; label: string }[]>();

/** What Base UI shows for the selected value; without it the trigger would show the raw id. */
const labelsFor = (count: number) => {
    if (!labels.has(count)) labels.set(count, makeItems(count).map(({ id, label }) => ({ value: id, label })));
    return labels.get(count);
};

export default function SelectFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <Select.Root open={open} onOpenChange={onOpenChange} items={labelsFor(count)}>
            <Select.Label>Fruit</Select.Label>
            <Select.Trigger>
                <Select.Value placeholder="Pick a fruit" />
            </Select.Trigger>
            <Select.Portal>
                <Select.Positioner sideOffset={4} align="start" alignItemWithTrigger={false}>
                    <Select.Popup>
                        <Select.List>
                            <Select.Group>
                                <Select.GroupLabel>Fruit, revision {rev}</Select.GroupLabel>
                                {makeItems(count).map((item) => (
                                    <Select.Item key={item.id} value={item.id} disabled={item.disabled}>
                                        <Select.ItemText>{item.label}</Select.ItemText>
                                        <Select.ItemIndicator>✓</Select.ItemIndicator>
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        </Select.List>
                    </Select.Popup>
                </Select.Positioner>
            </Select.Portal>
        </Select.Root>
    );
}
