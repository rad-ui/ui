import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import DropdownMenuContext from '../contexts/DropdownMenuContext';

export type DropdownMenuLinkItemProps = ComponentPropsWithoutRef<typeof MenuPrimitive.LinkItem>;

/**
 * A menu item that is a link. It navigates like any link and keeps the menu open
 * unless `closeOnClick` is set (do that for client-side router links). Pass `asChild`
 * to use your router's Link element.
 */
const DropdownMenuLinkItem = forwardRef<HTMLAnchorElement, DropdownMenuLinkItemProps>(({ className, ...props }, ref) => {
    const context = React.useContext(DropdownMenuContext);
    if (!context) {
        console.warn('DropdownMenuLinkItem should be used in the DropdownMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.LinkItem
            ref={ref}
            className={clsx(rootClass && `${rootClass}-item`, className)}
            data-slot="dropdown-menu-link-item"
            {...props}
        />
    );
});

DropdownMenuLinkItem.displayName = 'DropdownMenuLinkItem';

export default DropdownMenuLinkItem;
