'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';

export type NavigationMenuListProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/** Holds the items, to lay them out apart from the Viewport and Indicator. Optional, unless the Root has `wrapper={false}`. */
const NavigationMenuList = React.forwardRef<HTMLDivElement, NavigationMenuListProps>(({ className, ...props }, ref) => {
    const { rootClass, listIsGroup, orientation = 'horizontal' } = useContext(NavigationMenuRootContext);
    const list = (
        <Primitive.div
            ref={ref}
            className={clsx(rootClass && `${rootClass}-list`, className) || undefined}
            data-slot="navigation-menu-list"
            data-orientation={orientation}
            {...props}
        />
    );
    return listIsGroup ? <RovingFocusGroup.Group asChild>{list}</RovingFocusGroup.Group> : list;
});

NavigationMenuList.displayName = 'NavigationMenuList';

export default NavigationMenuList;
