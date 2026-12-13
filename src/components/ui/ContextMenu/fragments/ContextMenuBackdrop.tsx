'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import ContextMenuContext from '../contexts/ContextMenuContext';
import MenuPrimitiveRootContext from '~/core/primitives/Menu/contexts/MenuPrimitiveRootContext';

export type ContextMenuBackdropProps = PopupBackdropProps;

/**
 * A layer under the menu, for dimming or blurring the page behind it. Place it
 * inside ContextMenu.Portal, before the content. It follows the menu's open and exit
 * states; pressing it counts as a press outside, which closes the menu.
 */
const ContextMenuBackdrop = React.forwardRef<HTMLDivElement, ContextMenuBackdropProps>(({ className, ...props }, ref) => {
    const rootClass = useContext(ContextMenuContext)?.rootClass;
    const isOpen = Boolean(useContext(MenuPrimitiveRootContext)?.isOpen);
    return (
        <PopupBackdrop
            ref={ref}
            open={isOpen}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="context-menu-backdrop"
            {...props}
        />
    );
});

ContextMenuBackdrop.displayName = 'ContextMenuBackdrop';

export default ContextMenuBackdrop;
