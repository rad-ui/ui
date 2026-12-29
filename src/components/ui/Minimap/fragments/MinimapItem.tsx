'use client';
import React from 'react';
import clsx from 'clsx';
import MinimapItemContext from '../context/MinimapItemContext';
import MinimapContext from '../context/MinimapContext';
import MinimapProviderContext from '../context/MinimapProviderContext';

import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';

export type MinimapItemProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    value: string;
};

const MinimapItem = React.forwardRef<HTMLButtonElement, MinimapItemProps>(({ children, className = '', value, onClick, ...props }, ref) => {
    const { rootClass } = React.useContext(MinimapContext) || { rootClass: '' };
    const { visibleItems, scrollToItem } = React.useContext(MinimapProviderContext);
    const isVisible = visibleItems.includes(value);

    const contextValue = React.useMemo(() => ({
        value,
        isVisible
    }), [value, isVisible]);

    const handleClick = React.useCallback(() => {
        scrollToItem(value);
    }, [value, scrollToItem]);

    return <MinimapItemContext.Provider value={contextValue}>
        <RovingFocusGroup.Item>
            <Primitive.button
                ref={ref}
                onClick={composeEventHandlers(onClick, handleClick)}
                className={clsx(rootClass && `${rootClass}-item`, className)}
                data-in-view={isVisible ? 'true' : 'false'}
                {...props}>{children}</Primitive.button>
        </RovingFocusGroup.Item>

    </MinimapItemContext.Provider>;
});

MinimapItem.displayName = 'Minimap.Item';

export default MinimapItem;
