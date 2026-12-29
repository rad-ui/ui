import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import { markAsMenuSearchInput } from '~/core/primitives/Menu/utils/searchPart';
import DropdownMenuContext from '../contexts/DropdownMenuContext';

export type DropdownMenuSearchProps = ComponentPropsWithoutRef<typeof MenuPrimitive.Search>;

/** A text input that filters the items. Place it directly inside the content of the menu or a submenu. */
const DropdownMenuSearch = forwardRef<HTMLInputElement, DropdownMenuSearchProps>(({ className, ...props }, ref) => {
    const context = React.useContext(DropdownMenuContext);
    if (!context) {
        console.warn('DropdownMenuSearch should be used in the DropdownMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.Search
            ref={ref}
            className={clsx(rootClass && `${rootClass}-search`, className)}
            data-slot="dropdown-menu-search"
            {...props}
        />
    );
});

DropdownMenuSearch.displayName = 'DropdownMenuSearch';
markAsMenuSearchInput(DropdownMenuSearch);

export default DropdownMenuSearch;
