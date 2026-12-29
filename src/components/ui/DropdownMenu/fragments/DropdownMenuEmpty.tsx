import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import { markAsMenuSearchPart } from '~/core/primitives/Menu/utils/searchPart';
import DropdownMenuContext from '../contexts/DropdownMenuContext';

export type DropdownMenuEmptyProps = ComponentPropsWithoutRef<typeof MenuPrimitive.Empty>;

/** Shown when the text in Search matches no item, such as "No results". */
const DropdownMenuEmpty = forwardRef<HTMLDivElement, DropdownMenuEmptyProps>(({ className, ...props }, ref) => {
    const context = React.useContext(DropdownMenuContext);
    if (!context) {
        console.warn('DropdownMenuEmpty should be used in the DropdownMenuRoot');
        return null;
    }
    const { rootClass } = context;
    return (
        <MenuPrimitive.Empty
            ref={ref}
            className={clsx(rootClass && `${rootClass}-empty`, className)}
            data-slot="dropdown-menu-empty"
            {...props}
        />
    );
});

DropdownMenuEmpty.displayName = 'DropdownMenuEmpty';
markAsMenuSearchPart(DropdownMenuEmpty);

export default DropdownMenuEmpty;
