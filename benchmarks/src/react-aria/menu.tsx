import { Button, Collection, Header, Menu, MenuItem, MenuSection, MenuTrigger, Popover } from 'react-aria-components';
import { makeItems, type ListFixtureProps } from '../shared';

export default function MenuFixture({ open, onOpenChange, rev = 0, count = 20 }: ListFixtureProps) {
    return (
        <MenuTrigger isOpen={open} onOpenChange={onOpenChange}>
            <Button>Open menu</Button>
            <Popover offset={4} placement="bottom start">
                <Menu>
                    <MenuSection>
                        <Header>Fruit, revision {rev}</Header>
                        {/* The documented way to render data: rows are cached per item instead of rebuilt on each render. */}
                        <Collection items={makeItems(count)}>
                            {(item) => (
                                <MenuItem id={item.id} isDisabled={item.disabled}>{item.label}</MenuItem>
                            )}
                        </Collection>
                    </MenuSection>
                </Menu>
            </Popover>
        </MenuTrigger>
    );
}
