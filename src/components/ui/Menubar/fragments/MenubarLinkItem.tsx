import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import MenubarContext from '../contexts/MenubarContext';

export type MenubarLinkItemProps = ComponentPropsWithoutRef<typeof MenuPrimitive.LinkItem>;

/**
 * A menu item that is a link. It navigates like any link and keeps the menu open
 * unless `closeOnClick` is set (do that for client-side router links). Pass `asChild`
 * to use your router's Link element.
 */
const MenubarLinkItem = forwardRef<HTMLAnchorElement, MenubarLinkItemProps>(({ className, ...props }, ref) => {
    const context = React.useContext(MenubarContext);
    if (!context) {
        console.warn('MenubarLinkItem should be used in the MenubarRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.LinkItem
            ref={ref}
            className={clsx(rootClass && `${rootClass}-item`, className)}
            data-slot="menubar-link-item"
            {...props}
        />
    );
});

MenubarLinkItem.displayName = 'MenubarLinkItem';

export default MenubarLinkItem;
