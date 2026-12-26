'use client';
import React, { forwardRef, useContext } from 'react';
import Primitive from '~/core/primitives/Primitive';
import MenuPrimitiveRootContext from '../contexts/MenuPrimitiveRootContext';
import { markAsMenuSearchPart } from '../utils/searchPart';

export type MenuPrimitiveEmptyProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/**
 * Shown when the text in the menu's Search matches no item, such as "No results". It stays
 * mounted as a polite live region so screen readers announce it.
 */
const MenuPrimitiveEmpty = forwardRef<HTMLDivElement, MenuPrimitiveEmptyProps>(({ children, ...props }, ref) => {
    const context = useContext(MenuPrimitiveRootContext);
    const isEmpty = Boolean(context?.query) && context?.matchCount === 0;
    return (
        <Primitive.div ref={ref} role="status" aria-live="polite" data-empty={isEmpty ? '' : undefined} hidden={!isEmpty} {...props}>
            {isEmpty ? children : null}
        </Primitive.div>
    );
});

MenuPrimitiveEmpty.displayName = 'MenuPrimitiveEmpty';
markAsMenuSearchPart(MenuPrimitiveEmpty);

export default MenuPrimitiveEmpty;
