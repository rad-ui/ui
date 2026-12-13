'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';

export type NavigationMenuBackdropProps = PopupBackdropProps;

/**
 * A layer under the open panel, for dimming the page behind the menu. Place it
 * inside NavigationMenu.Root. It follows the panel's open and exit states and lets
 * the pointer through, so moving between triggers keeps working.
 */
const NavigationMenuBackdrop = React.forwardRef<HTMLDivElement, NavigationMenuBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass, isOpen } = useContext(NavigationMenuRootContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={Boolean(isOpen)}
            passThrough
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="navigation-menu-backdrop"
            {...props}
        />
    );
});

NavigationMenuBackdrop.displayName = 'NavigationMenuBackdrop';

export default NavigationMenuBackdrop;
