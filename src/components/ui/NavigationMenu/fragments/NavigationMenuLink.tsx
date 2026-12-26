import React from 'react';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';
import clsx from 'clsx';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { mergeRefs } from '~/core/utils/mergeRefs';
import Primitive from '~/core/primitives/Primitive';
import NavigationMenuItemContext from '../contexts/NavigationMenyItemContext';

export type NavigationMenuLinkElement = React.ElementRef<'a'>;

export interface NavigationMenuLinkProps extends React.ComponentPropsWithoutRef<'a'> {
    /** Required, unless `asChild` renders a link that has its own. */
    href?: string;
    /** Render the child element (a router's Link) instead of an <a>, merging props onto it. */
    asChild?: boolean;
    /** Marks the link for the current page (`aria-current="page"`, `data-active`). */
    active?: boolean;
    /** Close the open panel when the link is clicked. Defaults to true. */
    closeOnClick?: boolean;
}

const NavigationMenuLink = React.forwardRef<NavigationMenuLinkElement, NavigationMenuLinkProps>(
    ({ children, href, className, onClick, active = false, closeOnClick = true, asChild = false, ...props }, ref) => {
        const { rootClass, setIsOpen } = React.useContext(NavigationMenuRootContext);
        const { registerLink } = React.useContext(NavigationMenuItemContext);
        const linkRef = React.useRef<HTMLAnchorElement>(null);

        React.useEffect(() => {
            const node = linkRef.current;
            if (!node || !registerLink) return;
            return registerLink(node);
        }, [registerLink]);

        // Selecting a link dismisses the open panel, so it does not linger over the page after
        // client-side navigation. This runs even when the consumer's onClick calls preventDefault(),
        // because that is how router-driven links (router.push) take over navigation.
        const handleClick = () => {
            if (closeOnClick) setIsOpen('');
        };
        // The child's own href marks it as a link for roving focus, which would otherwise treat it as a button.
        const childHref = asChild && React.isValidElement(children)
            ? (children.props as { href?: string }).href
            : undefined;
        return (
            <RovingFocusGroup.Item>
                <Primitive.a
                    asChild={asChild}
                    ref={mergeRefs(linkRef as React.Ref<HTMLElement>, ref as React.Ref<HTMLElement>)}
                    href={href ?? childHref}
                    className={clsx(rootClass && `${rootClass}-link`, className)}
                    aria-current={active ? 'page' : undefined}
                    data-active={active ? '' : undefined}
                    {...props}
                    onClick={composeEventHandlers(onClick, handleClick, { checkForDefaultPrevented: false })}
                >
                    {children}
                </Primitive.a>
            </RovingFocusGroup.Item>
        );
    }
);

NavigationMenuLink.displayName = 'NavigationMenuLink';

export default NavigationMenuLink;
