'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import MenubarContext from '../contexts/MenubarContext';
import MenuPrimitiveRootContext from '~/core/primitives/Menu/contexts/MenuPrimitiveRootContext';

export type MenubarBackdropProps = PopupBackdropProps;

/**
 * A layer under the menu, for dimming or blurring the page behind it. Place it
 * inside Menubar.Portal, before the content. It follows the menu's open and exit
 * states; pressing it counts as a press outside, which closes the menu.
 */
const MenubarBackdrop = React.forwardRef<HTMLDivElement, MenubarBackdropProps>(({ className, ...props }, ref) => {
    const rootClass = useContext(MenubarContext)?.rootClass;
    const isOpen = Boolean(useContext(MenuPrimitiveRootContext)?.isOpen);
    return (
        <PopupBackdrop
            ref={ref}
            open={isOpen}
            passThrough={false}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="menubar-backdrop"
            {...props}
        />
    );
});

MenubarBackdrop.displayName = 'MenubarBackdrop';

export default MenubarBackdrop;
