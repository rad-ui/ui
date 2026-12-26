import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import { markAsMenuSearchPart } from '~/core/primitives/Menu/utils/searchPart';
import ContextMenuContext from '../contexts/ContextMenuContext';

export type ContextMenuEmptyProps = ComponentPropsWithoutRef<typeof MenuPrimitive.Empty>;

/** Shown when the text in Search matches no item, such as "No results". */
const ContextMenuEmpty = forwardRef<HTMLDivElement, ContextMenuEmptyProps>(({ className, ...props }, ref) => {
    const context = React.useContext(ContextMenuContext);
    if (!context) {
        console.warn('ContextMenuEmpty should be used in the ContextMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.Empty
            ref={ref}
            className={clsx(rootClass && `${rootClass}-empty`, className)}
            data-slot="context-menu-empty"
            {...props}
        />
    );
});

ContextMenuEmpty.displayName = 'ContextMenuEmpty';
markAsMenuSearchPart(ContextMenuEmpty);

export default ContextMenuEmpty;
