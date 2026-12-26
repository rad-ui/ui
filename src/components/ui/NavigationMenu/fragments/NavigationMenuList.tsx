'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';

export type NavigationMenuListProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/** Optional wrapper around the items, to lay them out apart from the Viewport and Indicator. */
const NavigationMenuList = React.forwardRef<HTMLDivElement, NavigationMenuListProps>(({ className, ...props }, ref) => {
    const { rootClass, orientation = 'horizontal' } = useContext(NavigationMenuRootContext);
    return (
        <Primitive.div
            ref={ref}
            className={clsx(rootClass && `${rootClass}-list`, className) || undefined}
            data-slot="navigation-menu-list"
            data-orientation={orientation}
            {...props}
        />
    );
});

NavigationMenuList.displayName = 'NavigationMenuList';

export default NavigationMenuList;
