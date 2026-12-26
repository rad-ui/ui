import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import { markAsMenuSearchInput } from '~/core/primitives/Menu/utils/searchPart';
import ContextMenuContext from '../contexts/ContextMenuContext';

export type ContextMenuSearchProps = ComponentPropsWithoutRef<typeof MenuPrimitive.Search>;

/** A text input that filters the items. Place it directly inside the content of the menu or a submenu. */
const ContextMenuSearch = forwardRef<HTMLInputElement, ContextMenuSearchProps>(({ className, ...props }, ref) => {
    const context = React.useContext(ContextMenuContext);
    if (!context) {
        console.warn('ContextMenuSearch should be used in the ContextMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.Search
            ref={ref}
            className={clsx(rootClass && `${rootClass}-search`, className)}
            data-slot="context-menu-search"
            {...props}
        />
    );
});

ContextMenuSearch.displayName = 'ContextMenuSearch';
markAsMenuSearchInput(ContextMenuSearch);

export default ContextMenuSearch;
