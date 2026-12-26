import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import DropdownMenuRoot from './fragments/DropdownMenuRoot';
import DropdownMenuTrigger from './fragments/DropdownMenuTrigger';
import DropdownMenuContent from './fragments/DropdownMenuContent';
import DropdownMenuSearch from './fragments/DropdownMenuSearch';
import DropdownMenuEmpty from './fragments/DropdownMenuEmpty';
import DropdownMenuPortal from './fragments/DropdownMenuPortal';
import DropdownMenuBackdrop from './fragments/DropdownMenuBackdrop';
import DropdownMenuItem from './fragments/DropdownMenuItem';
import DropdownMenuLinkItem from './fragments/DropdownMenuLinkItem';
import DropdownMenuSub from './fragments/DropdownMenuSub';
import DropdownMenuSubTrigger from './fragments/DropdownMenuSubTrigger';
import DropdownMenuSeparator from './fragments/DropdownMenuSeparator';
import DropdownMenuCheckboxItem from './fragments/DropdownMenuCheckboxItem';
import DropdownMenuRadioGroup from './fragments/DropdownMenuRadioGroup';
import DropdownMenuRadioItem from './fragments/DropdownMenuRadioItem';
import DropdownMenuItemIndicator from './fragments/DropdownMenuItemIndicator';
import DropdownMenuGroup from './fragments/DropdownMenuGroup';
import DropdownMenuGroupLabel from './fragments/DropdownMenuGroupLabel';
import DropdownMenuArrow from './fragments/DropdownMenuArrow';
import { createPopupHandle } from '~/core/utils/popupHandle';

export type DropdownMenuElement = ElementRef<'div'>;
export type DropdownMenuProps = ComponentPropsWithoutRef<'div'>;

type DropdownMenuComponent = React.ForwardRefExoticComponent<DropdownMenuProps & React.RefAttributes<DropdownMenuElement>> & {
    Root: typeof DropdownMenuRoot;
    Trigger: typeof DropdownMenuTrigger;
    Content: typeof DropdownMenuContent;
    Empty: typeof DropdownMenuEmpty;
    Search: typeof DropdownMenuSearch;
    Portal: typeof DropdownMenuPortal;
    Backdrop: typeof DropdownMenuBackdrop;
    Item: typeof DropdownMenuItem;
    LinkItem: typeof DropdownMenuLinkItem;
    Sub: typeof DropdownMenuSub;
    SubTrigger: typeof DropdownMenuSubTrigger;
    Separator : typeof DropdownMenuSeparator;
    CheckboxItem: typeof DropdownMenuCheckboxItem;
    RadioGroup: typeof DropdownMenuRadioGroup;
    RadioItem: typeof DropdownMenuRadioItem;
    ItemIndicator: typeof DropdownMenuItemIndicator;
    Group: typeof DropdownMenuGroup;
    GroupLabel: typeof DropdownMenuGroupLabel;
    Arrow: typeof DropdownMenuArrow;
    /** Creates a handle that connects triggers rendered outside DropdownMenu.Root. */
    createHandle: typeof createPopupHandle;
};

const DropdownMenu = forwardRef<DropdownMenuElement, DropdownMenuProps>((_props, _ref) => {
    console.warn('Direct usage of DropdownMenu is not supported. Please use DropdownMenu.Root, DropdownMenu.Item instead.');
    return null;
}) as DropdownMenuComponent;

DropdownMenu.displayName = 'DropdownMenu';

DropdownMenu.Root = DropdownMenuRoot;
DropdownMenu.Trigger = DropdownMenuTrigger;
DropdownMenu.Content = DropdownMenuContent;
DropdownMenu.Empty = DropdownMenuEmpty;
DropdownMenu.Search = DropdownMenuSearch;
DropdownMenu.Portal = DropdownMenuPortal;
DropdownMenu.Backdrop = DropdownMenuBackdrop;
DropdownMenu.Item = DropdownMenuItem;
DropdownMenu.LinkItem = DropdownMenuLinkItem;
DropdownMenu.Sub = DropdownMenuSub;
DropdownMenu.SubTrigger = DropdownMenuSubTrigger;
DropdownMenu.Separator = DropdownMenuSeparator;
DropdownMenu.CheckboxItem = DropdownMenuCheckboxItem;
DropdownMenu.RadioGroup = DropdownMenuRadioGroup;
DropdownMenu.RadioItem = DropdownMenuRadioItem;
DropdownMenu.ItemIndicator = DropdownMenuItemIndicator;
DropdownMenu.Group = DropdownMenuGroup;
DropdownMenu.GroupLabel = DropdownMenuGroupLabel;
DropdownMenu.Arrow = DropdownMenuArrow;
DropdownMenu.createHandle = createPopupHandle;

export type { DropdownMenuRootProps } from './fragments/DropdownMenuRoot';
export type { DropdownMenuTriggerProps } from './fragments/DropdownMenuTrigger';
export type { DropdownMenuContentProps } from './fragments/DropdownMenuContent';
export type { DropdownMenuEmptyProps } from './fragments/DropdownMenuEmpty';
export type { DropdownMenuSearchProps } from './fragments/DropdownMenuSearch';
export type { DropdownMenuPortalProps } from './fragments/DropdownMenuPortal';
export type { DropdownMenuBackdropProps } from './fragments/DropdownMenuBackdrop';
export type { DropdownMenuItemProps } from './fragments/DropdownMenuItem';
export type { DropdownMenuSubProps } from './fragments/DropdownMenuSub';
export type { DropdownMenuSubTriggerProps } from './fragments/DropdownMenuSubTrigger';
export type { DropdownMenuSeparatorProps } from './fragments/DropdownMenuSeparator';
export type { DropdownMenuCheckboxItemProps } from './fragments/DropdownMenuCheckboxItem';
export type { DropdownMenuRadioGroupProps } from './fragments/DropdownMenuRadioGroup';
export type { DropdownMenuRadioItemProps } from './fragments/DropdownMenuRadioItem';
export type { DropdownMenuItemIndicatorProps } from './fragments/DropdownMenuItemIndicator';
export type { DropdownMenuGroupProps } from './fragments/DropdownMenuGroup';
export type { DropdownMenuGroupLabelProps } from './fragments/DropdownMenuGroupLabel';
export type { DropdownMenuArrowProps } from './fragments/DropdownMenuArrow';
// Named part exports let React Server Components use `import * as DropdownMenu from '@radui/ui/DropdownMenu'`;
// property access on the default export is undefined across the client boundary.
export {
    DropdownMenuRoot as Root,
    DropdownMenuTrigger as Trigger,
    DropdownMenuContent as Content,
    DropdownMenuEmpty as Empty,
    DropdownMenuSearch as Search,
    DropdownMenuPortal as Portal,
    DropdownMenuBackdrop as Backdrop,
    DropdownMenuItem as Item,
    DropdownMenuLinkItem as LinkItem,
    DropdownMenuSub as Sub,
    DropdownMenuSubTrigger as SubTrigger,
    DropdownMenuSeparator as Separator,
    DropdownMenuCheckboxItem as CheckboxItem,
    DropdownMenuRadioGroup as RadioGroup,
    DropdownMenuRadioItem as RadioItem,
    DropdownMenuItemIndicator as ItemIndicator,
    DropdownMenuGroup as Group,
    DropdownMenuGroupLabel as GroupLabel,
    DropdownMenuArrow as Arrow,
    createPopupHandle as createHandle
};

export default DropdownMenu;
export type { DropdownMenuLinkItemProps } from './fragments/DropdownMenuLinkItem';
