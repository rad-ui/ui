import { DropdownMenu } from 'radix-ui';
import { makeItems, type ListFixtureProps } from '../shared';

export default function MenuFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <DropdownMenu.Root open={open} onOpenChange={onOpenChange}>
            <DropdownMenu.Trigger>Open menu</DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content sideOffset={4} align="start" loop>
                    <DropdownMenu.Group>
                        <DropdownMenu.Label>Fruit, revision {rev}</DropdownMenu.Label>
                        {makeItems(count).map((item) => (
                            <DropdownMenu.Item key={item.id} disabled={item.disabled}>{item.label}</DropdownMenu.Item>
                        ))}
                    </DropdownMenu.Group>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
