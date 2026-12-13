'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { stateData } from '~/core/utils/stateAttributes';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';
import NavigationMenuItemContext from '../contexts/NavigationMenyItemContext';

export type NavigationMenuIconProps = React.ComponentPropsWithoutRef<typeof Primitive.span>;

/**
 * An icon in a NavigationMenu.Trigger, usually a chevron, that follows its item's
 * open state (`data-state`, `data-open`) so CSS can turn it. Hidden from assistive tech.
 */
const NavigationMenuIcon = React.forwardRef<HTMLSpanElement, NavigationMenuIconProps>(({ className, children, ...props }, ref) => {
    const { rootClass } = useContext(NavigationMenuRootContext);
    const { itemOpen } = useContext(NavigationMenuItemContext);
    return (
        <Primitive.span
            ref={ref}
            aria-hidden="true"
            className={clsx(rootClass && `${rootClass}-icon`, className) || undefined}
            data-slot="navigation-menu-icon"
            {...stateData(itemOpen ? 'open' : 'closed')}
            {...props}
        >
            {children}
        </Primitive.span>
    );
});

NavigationMenuIcon.displayName = 'NavigationMenuIcon';

export default NavigationMenuIcon;
