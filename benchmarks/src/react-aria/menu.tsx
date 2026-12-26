import { Button, Header, Menu, MenuItem, MenuSection, MenuTrigger, Popover } from 'react-aria-components';
import { makeItems, type ListFixtureProps } from '../shared';

export default function MenuFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <MenuTrigger isOpen={open} onOpenChange={onOpenChange}>
            <Button>Open menu</Button>
            <Popover offset={4} placement="bottom start">
                <Menu>
                    <MenuSection>
                        <Header>Fruit, revision {rev}</Header>
                        {makeItems(count).map((item) => (
                            <MenuItem key={item.id} id={item.id} isDisabled={item.disabled}>{item.label}</MenuItem>
                        ))}
                    </MenuSection>
                </Menu>
            </Popover>
        </MenuTrigger>
    );
}
