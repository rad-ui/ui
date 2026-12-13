import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import ContextMenuContext from '../contexts/ContextMenuContext';

export type ContextMenuLinkItemProps = ComponentPropsWithoutRef<typeof MenuPrimitive.LinkItem>;

/**
 * A menu item that is a link. It navigates like any link and keeps the menu open
 * unless `closeOnClick` is set (do that for client-side router links). Pass `asChild`
 * to use your router's Link element.
 */
const ContextMenuLinkItem = forwardRef<HTMLAnchorElement, ContextMenuLinkItemProps>(({ className, ...props }, ref) => {
    const context = React.useContext(ContextMenuContext);
    if (!context) {
        console.warn('ContextMenuLinkItem should be used in the ContextMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.LinkItem
            ref={ref}
            className={clsx(rootClass && `${rootClass}-item`, className)}
            data-slot="context-menu-link-item"
            {...props}
        />
    );
});

ContextMenuLinkItem.displayName = 'ContextMenuLinkItem';

export default ContextMenuLinkItem;
