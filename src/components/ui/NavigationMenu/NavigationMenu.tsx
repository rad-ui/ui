import NavigationMenuRoot from './fragments/NavigationMenuRoot';
import NavigationMenuItem from './fragments/NavigationMenuItem';
import NavigationMenuTrigger from './fragments/NavigationMenuTrigger';
import NavigationMenuContent from './fragments/NavigationMenuContent';
import NavigationMenuLink from './fragments/NavigationMenuLink';
import NavigationMenuViewport from './fragments/NavigationMenuViewport';
import NavigationMenuBackdrop from './fragments/NavigationMenuBackdrop';
import NavigationMenuIcon from './fragments/NavigationMenuIcon';

const NavigationMenu = {
    Root: NavigationMenuRoot,
    Item: NavigationMenuItem,
    Trigger: NavigationMenuTrigger,
    Content: NavigationMenuContent,
    Link: NavigationMenuLink,
    Viewport: NavigationMenuViewport,
    Backdrop: NavigationMenuBackdrop,
    Icon: NavigationMenuIcon
};

export type { NavigationMenuRootProps } from './fragments/NavigationMenuRoot';
export type { NavigationMenuItemProps } from './fragments/NavigationMenuItem';
export type { NavigationMenuTriggerProps } from './fragments/NavigationMenuTrigger';
export type { NavigationMenuContentProps } from './fragments/NavigationMenuContent';
export type { NavigationMenuLinkProps } from './fragments/NavigationMenuLink';
export type { NavigationMenuViewportProps } from './fragments/NavigationMenuViewport';
export type { NavigationMenuBackdropProps } from './fragments/NavigationMenuBackdrop';
export type { NavigationMenuIconProps } from './fragments/NavigationMenuIcon';
// Named part exports let React Server Components use `import * as NavigationMenu from '@radui/ui/NavigationMenu'`;
// property access on the default export is undefined across the client boundary.
export {
    NavigationMenuRoot as Root,
    NavigationMenuItem as Item,
    NavigationMenuTrigger as Trigger,
    NavigationMenuContent as Content,
    NavigationMenuLink as Link,
    NavigationMenuViewport as Viewport,
    NavigationMenuBackdrop as Backdrop,
    NavigationMenuIcon as Icon
};

export default NavigationMenu;
