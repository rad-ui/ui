import React, { forwardRef } from 'react';
import Primitive from '~/core/primitives/Primitive';
import { MenuGroupContext } from '../contexts/MenuItemStateContexts';
import { MenuFilterGroupContext, useFilterGroup } from '../contexts/MenuFilterGroupContext';

export type MenuPrimitiveGroupProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/** Groups related items; a GroupLabel inside names the group for screen readers. */
const MenuPrimitiveGroup = forwardRef<HTMLDivElement, MenuPrimitiveGroupProps>(({ children, style, ...props }, ref) => {
    const labelId = React.useId();
    const [hasLabel, setHasLabel] = React.useState(false);
    const contextValue = React.useMemo(() => ({ labelId, setHasLabel }), [labelId]);
    const { isHidden, register } = useFilterGroup();
    return (
        <MenuGroupContext.Provider value={contextValue}>
            <Primitive.div ref={ref} role="group" aria-labelledby={hasLabel ? labelId : undefined} {...props} style={isHidden ? { ...style, display: 'none' } : style}>
                <MenuFilterGroupContext.Provider value={register}>{children}</MenuFilterGroupContext.Provider>
            </Primitive.div>
        </MenuGroupContext.Provider>
    );
});

MenuPrimitiveGroup.displayName = 'MenuPrimitiveGroup';

export default MenuPrimitiveGroup;
