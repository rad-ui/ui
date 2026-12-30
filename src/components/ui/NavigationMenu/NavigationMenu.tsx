import NavigationMenuRoot from './fragments/NavigationMenuRoot';
import NavigationMenuList from './fragments/NavigationMenuList';
import NavigationMenuItem from './fragments/NavigationMenuItem';
import NavigationMenuTrigger from './fragments/NavigationMenuTrigger';
import NavigationMenuContent from './fragments/NavigationMenuContent';
import NavigationMenuLink from './fragments/NavigationMenuLink';
import NavigationMenuViewport from './fragments/NavigationMenuViewport';
import NavigationMenuBackdrop from './fragments/NavigationMenuBackdrop';
import NavigationMenuIcon from './fragments/NavigationMenuIcon';
import NavigationMenuIndicator from './fragments/NavigationMenuIndicator';

const NavigationMenu = {
    Root: NavigationMenuRoot,
    List: NavigationMenuList,
    Item: NavigationMenuItem,
    Trigger: NavigationMenuTrigger,
    Content: NavigationMenuContent,
    Link: NavigationMenuLink,
    Viewport: NavigationMenuViewport,
    Backdrop: NavigationMenuBackdrop,
    Icon: NavigationMenuIcon,
    Indicator: NavigationMenuIndicator
};

export type { NavigationMenuRootProps } from './fragments/NavigationMenuRoot';
export type { NavigationMenuListProps } from './fragments/NavigationMenuList';
export type { NavigationMenuIndicatorProps } from './fragments/NavigationMenuIndicator';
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
    NavigationMenuList as List,
    NavigationMenuItem as Item,
    NavigationMenuTrigger as Trigger,
    NavigationMenuContent as Content,
    NavigationMenuLink as Link,
    NavigationMenuViewport as Viewport,
    NavigationMenuBackdrop as Backdrop,
    NavigationMenuIcon as Icon,
    NavigationMenuIndicator as Indicator
};

export default NavigationMenu;
