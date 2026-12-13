'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import DropdownMenuContext from '../contexts/DropdownMenuContext';
import MenuPrimitiveRootContext from '~/core/primitives/Menu/contexts/MenuPrimitiveRootContext';

export type DropdownMenuBackdropProps = PopupBackdropProps;

/**
 * A layer under the menu, for dimming or blurring the page behind it. Place it
 * inside DropdownMenu.Portal, before the content. It follows the menu's open and exit
 * states; pressing it counts as a press outside, which closes the menu.
 */
const DropdownMenuBackdrop = React.forwardRef<HTMLDivElement, DropdownMenuBackdropProps>(({ className, ...props }, ref) => {
    const rootClass = useContext(DropdownMenuContext)?.rootClass;
    const isOpen = Boolean(useContext(MenuPrimitiveRootContext)?.isOpen);
    return (
        <PopupBackdrop
            ref={ref}
            open={isOpen}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="dropdown-menu-backdrop"
            {...props}
        />
    );
});

DropdownMenuBackdrop.displayName = 'DropdownMenuBackdrop';

export default DropdownMenuBackdrop;
