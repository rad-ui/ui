import React, { forwardRef } from 'react';
import Floater from '~/core/primitives/Floater';
import { MenuItemContext } from '../contexts/MenuPrimitiveRootContext';
import { EMPTY_ACTIVE_INDEX_STORE, useIsActiveIndex } from '~/core/utils/activeIndexStore';
import Primitive from '~/core/primitives/Primitive';
import { useFilterableItem } from '../utils/useFilterableItem';

export type MenuPrimitiveItemProps = {
    children: React.ReactNode
    className?: string
    label?: string
    disabled?: boolean
    asChild?: boolean
    onSelect?: (event :React.MouseEvent<HTMLButtonElement>) => void
    /** Close the whole menu when this item is chosen. Set to false to keep it open. */
    closeOnClick?: boolean
} & Omit<React.ComponentPropsWithoutRef<'button'>, 'children' | 'className' | 'disabled' | 'onSelect'>

const MenuPrimitiveItem = forwardRef<HTMLButtonElement, MenuPrimitiveItemProps>(
    ({ children, className, label, disabled, asChild = false, onSelect, closeOnClick = true, ...props }, propRef) => {
        const context = React.useContext(MenuItemContext);
        const checkLabel = disabled ? null : label;
        const { ref, index } = Floater.useListItem({
            label: checkLabel
        });
        const tree = Floater.useFloatingTree();
        const nodeRef = React.useRef<HTMLButtonElement | null>(null);
        const isHidden = useFilterableItem({ items: context, label, children, nodeRef, index });
        const itemId = React.useId();
        const mergedRef = React.useCallback(
            (node: HTMLButtonElement | null) => {
                nodeRef.current = node;
                if (typeof ref === 'function') {
                    ref(node);
                } else if (ref) {
                    (ref as React.MutableRefObject<HTMLButtonElement | null>).current =
                        node;
                }
                if (typeof propRef === 'function') {
                    propRef(node);
                } else if (propRef) {
                    (propRef as React.MutableRefObject<HTMLButtonElement | null>).current =
                        node;
                }
            },
            [ref, propRef]
        );

        const isActive = useIsActiveIndex(context?.activeIndexStore ?? EMPTY_ACTIVE_INDEX_STORE, index);
        if (!context) return null;
        const { getItemProps, hasSearch } = context;
        const { onClick: consumerOnClick, onKeyDown: consumerOnKeyDown, ...restProps } = props as React.ComponentPropsWithoutRef<'button'>;

        return (
            <Primitive.button
                ref={mergedRef}
                // The search input holds focus and points at items by id.
                tabIndex={isActive && !hasSearch ? 0 : -1}
                id={hasSearch ? itemId : undefined}
                className={className}
                role="menuitem"
                aria-disabled={disabled ? true : undefined}
                data-disabled={disabled ? '' : undefined}
                data-highlighted={isActive && !disabled ? '' : undefined}
                {...getItemProps({
                    ...restProps,
                    disabled,
                    onClick(event: React.MouseEvent<HTMLButtonElement>) {
                        if (disabled) return;
                        consumerOnClick?.(event);
                        if (event.defaultPrevented) return;
                        onSelect?.(event);
                        // Selecting an item closes the whole menu tree unless the
                        // consumer called event.preventDefault() or set closeOnClick={false}.
                        if (event.defaultPrevented || !closeOnClick) return;
                        tree?.events.emit('click');
                    },
                    onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
                        consumerOnKeyDown?.(event);
                    }
                })}
                {...(isHidden && { hidden: true, style: { ...restProps.style, display: 'none' } })}
                asChild={asChild}
            >
                {children}
            </Primitive.button>
        );
    }
);

MenuPrimitiveItem.displayName = 'MenuPrimitiveItem';
export default MenuPrimitiveItem;
