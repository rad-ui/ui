'use client';
import React, { useContext, useMemo } from 'react';
import clsx from 'clsx';
import TabsRootContext from '../context/TabsRootContext';

import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import Primitive from '~/core/primitives/Primitive';
import { mergeRefs } from '~/core/utils/mergeRefs';

const COMPONENT_NAME = 'TabList';

export type TabListProps = React.ComponentPropsWithoutRef<'div'> & {
    asChild?: boolean;
};

const TabList = React.forwardRef<React.ElementRef<'div'>, TabListProps>(
    ({ className = '', children, asChild = false, ...props }, forwardedRef) => {
        const context = useContext(TabsRootContext);
        if (!context) throw new Error('TabList must be used within a TabRoot');

        const { rootClass, orientation, listRef } = context;
        const ref = useMemo(() => mergeRefs(forwardedRef, listRef), [forwardedRef, listRef]);

        return (
            <RovingFocusGroup.Group>
                <Primitive.div
                    ref={ref}
                    role="tablist"
                    aria-orientation={orientation}
                    className={clsx(rootClass && `${rootClass}-list`, className)}
                    data-orientation={orientation}
                    data-slot="tabs-list"
                    asChild={asChild}
                    {...props}
                >
                    {children}
                </Primitive.div>
            </RovingFocusGroup.Group>
        );
    }
);

TabList.displayName = COMPONENT_NAME;

export default TabList;
