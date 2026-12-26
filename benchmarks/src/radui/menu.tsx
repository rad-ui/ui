import Menu from '@radui/ui/Menu';
import { makeItems, type ListFixtureProps } from '../shared';

export default function MenuFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <Menu.Root open={open} onOpenChange={onOpenChange} sideOffset={4} align="start">
            <Menu.Trigger>Open menu</Menu.Trigger>
            <Menu.Portal>
                <Menu.Content>
                    <Menu.Group>
                        <Menu.GroupLabel>Fruit, revision {rev}</Menu.GroupLabel>
                        {makeItems(count).map((item) => (
                            <Menu.Item key={item.id} label={item.label} disabled={item.disabled}>{item.label}</Menu.Item>
                        ))}
                    </Menu.Group>
                </Menu.Content>
            </Menu.Portal>
        </Menu.Root>
    );
}
