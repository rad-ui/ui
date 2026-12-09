'use client';

import React, { ComponentPropsWithoutRef, ElementRef, forwardRef } from 'react';
import PopoverRoot from './fragments/PopoverRoot';
import PopoverTrigger from './fragments/PopoverTrigger';
import PopoverAnchor from './fragments/PopoverAnchor';
import PopoverPortal from './fragments/PopoverPortal';
import PopoverBackdrop from './fragments/PopoverBackdrop';
import PopoverContent from './fragments/PopoverContent';
import PopoverViewport from './fragments/PopoverViewport';
import PopoverClose from './fragments/PopoverClose';
import PopoverArrow from './fragments/PopoverArrow';
import { createPopupHandle } from '~/core/utils/popupHandle';
import PopoverTitle from './fragments/PopoverTitle';
import PopoverDescription from './fragments/PopoverDescription';

export type PopoverElement = ElementRef<'div'>;
export type PopoverProps = ComponentPropsWithoutRef<'div'>;

type PopoverComponent = React.ForwardRefExoticComponent<PopoverProps & React.RefAttributes<PopoverElement>> & {
    Root: typeof PopoverRoot;
    Trigger: typeof PopoverTrigger;
    Anchor: typeof PopoverAnchor;
    Portal: typeof PopoverPortal;
    Backdrop: typeof PopoverBackdrop;
    Content: typeof PopoverContent;
    Viewport: typeof PopoverViewport;
    Close: typeof PopoverClose;
    Arrow: typeof PopoverArrow;
    /** Creates a handle that connects triggers rendered outside Popover.Root. */
    createHandle: typeof createPopupHandle;
    Title: typeof PopoverTitle;
    Description: typeof PopoverDescription;
};

const Popover = forwardRef<PopoverElement, PopoverProps>((_props, _ref) => {
    console.warn('Direct usage of Popover is not supported. Please use Popover.Root, Popover.Trigger, etc. instead.');
    return null;
}) as PopoverComponent;

Popover.displayName = 'Popover';

Popover.Root = PopoverRoot;
Popover.Trigger = PopoverTrigger;
Popover.Anchor = PopoverAnchor;
Popover.Portal = PopoverPortal;
Popover.Backdrop = PopoverBackdrop;
Popover.Content = PopoverContent;
Popover.Viewport = PopoverViewport;
Popover.Close = PopoverClose;
Popover.Arrow = PopoverArrow;
Popover.createHandle = createPopupHandle;
Popover.Title = PopoverTitle;
Popover.Description = PopoverDescription;

export type { PopoverRootProps } from './fragments/PopoverRoot';
export type { PopoverTriggerProps } from './fragments/PopoverTrigger';
export type { PopoverAnchorProps } from './fragments/PopoverAnchor';
export type { PopoverPortalProps } from './fragments/PopoverPortal';
export type { PopoverBackdropProps } from './fragments/PopoverBackdrop';
export type { PopoverContentProps } from './fragments/PopoverContent';
export type { PopoverCloseProps } from './fragments/PopoverClose';
export type { PopoverArrowProps } from './fragments/PopoverArrow';
export type { PopupHandle as PopoverHandle } from '~/core/utils/popupHandle';
export type { PopoverTitleProps } from './fragments/PopoverTitle';
export type { PopoverDescriptionProps } from './fragments/PopoverDescription';
// Named part exports let React Server Components use `import * as Popover from '@radui/ui/Popover'`;
// property access on the default export is undefined across the client boundary.
export {
    PopoverRoot as Root,
    PopoverTrigger as Trigger,
    PopoverAnchor as Anchor,
    PopoverPortal as Portal,
    PopoverBackdrop as Backdrop,
    PopoverContent as Content,
    PopoverViewport as Viewport,
    PopoverClose as Close,
    PopoverArrow as Arrow,
    PopoverTitle as Title,
    PopoverDescription as Description,
    createPopupHandle as createHandle
};

export default Popover;
export type { PopoverViewportProps } from './fragments/PopoverViewport';
