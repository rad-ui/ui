import React, { forwardRef } from 'react';
import MenuPrimitiveItem from './MenuPrimitiveItem';

export type MenuPrimitiveLinkItemProps = {
    children: React.ReactNode;
    className?: string;
    /** Text for typeahead, when the link's text isn't plain. */
    label?: string;
    disabled?: boolean;
    /** Merge onto your own link element (a router Link) instead of rendering an `<a>`. */
    asChild?: boolean;
    /**
     * Close the menu when the link is followed. Off by default: a full page load
     * replaces the menu anyway, and a link that opens a new tab keeps it in place.
     * Turn it on for client-side router links.
     */
    closeOnClick?: boolean;
} & Omit<React.ComponentPropsWithoutRef<'a'>, 'children' | 'className'>;

/**
 * A menu item that is a link: it navigates like any `<a href>` (including opening in a
 * new tab with a modifier key) and moves, highlights and matches typeahead like other items.
 */
const MenuPrimitiveLinkItem = forwardRef<HTMLAnchorElement, MenuPrimitiveLinkItemProps>(({
    children,
    className,
    label,
    disabled,
    asChild = false,
    closeOnClick = false,
    onClick,
    ...anchorProps
}, ref) => {
    const itemProps = {
        ...anchorProps,
        onClick,
        // The item skips its handlers when disabled; this stops the browser following the link.
        onClickCapture: disabled ? (event: React.MouseEvent) => event.preventDefault() : anchorProps.onClickCapture
    } as unknown as Omit<React.ComponentPropsWithoutRef<'button'>, 'children' | 'className' | 'disabled' | 'onSelect'>;

    return (
        <MenuPrimitiveItem
            ref={ref as unknown as React.Ref<HTMLButtonElement>}
            className={className}
            label={label}
            disabled={disabled}
            closeOnClick={closeOnClick}
            asChild
            {...itemProps}
        >
            {asChild ? children : <a>{children}</a>}
        </MenuPrimitiveItem>
    );
});

MenuPrimitiveLinkItem.displayName = 'MenuPrimitiveLinkItem';

export default MenuPrimitiveLinkItem;
