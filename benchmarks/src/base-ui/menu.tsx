import { Menu } from '@base-ui/react/menu';
import { makeItems, type ListFixtureProps } from '../shared';

export default function MenuFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <Menu.Root open={open} onOpenChange={onOpenChange}>
            <Menu.Trigger>Open menu</Menu.Trigger>
            <Menu.Portal>
                <Menu.Positioner sideOffset={4} align="start">
                    <Menu.Popup>
                        <Menu.Group>
                            <Menu.GroupLabel>Fruit, revision {rev}</Menu.GroupLabel>
                            {makeItems(count).map((item) => (
                                <Menu.Item key={item.id} disabled={item.disabled}>{item.label}</Menu.Item>
                            ))}
                        </Menu.Group>
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    );
}
