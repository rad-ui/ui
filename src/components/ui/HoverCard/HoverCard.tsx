import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';

import HoverCardRoot from './fragments/HoverCardRoot';
import HoverCardTrigger from './fragments/HoverCardTrigger';
import HoverCardPortal from './fragments/HoverCardPortal';
import HoverCardBackdrop from './fragments/HoverCardBackdrop';
import HoverCardContent from './fragments/HoverCardContent';
import HoverCardViewport from './fragments/HoverCardViewport';
import HoverCardArrow from './fragments/HoverCardArrow';
import { createPopupHandle } from '~/core/utils/popupHandle';

export type HoverCardElement = ElementRef<'div'>;
// Empty props type - only supporting fragment exports
export type HoverCardProps = ComponentPropsWithoutRef<'div'>;

type HoverCardComponent = React.ForwardRefExoticComponent<HoverCardProps & React.RefAttributes<HoverCardElement>> & {
    Root: typeof HoverCardRoot;
    Trigger: typeof HoverCardTrigger;
    Portal: typeof HoverCardPortal;
    Backdrop: typeof HoverCardBackdrop;
    Content: typeof HoverCardContent;
    Viewport: typeof HoverCardViewport;
    Arrow: typeof HoverCardArrow;
    /** Creates a handle that connects triggers rendered outside HoverCard.Root. */
    createHandle: typeof createPopupHandle;
};

// Empty implementation - we don't support direct usage
const HoverCard = forwardRef<HoverCardElement, HoverCardProps>((_, ref) => {
    console.warn('Direct usage of HoverCard is not supported. Please use HoverCard.Root, HoverCard.Trigger, etc. instead.');
    return null;
}) as HoverCardComponent;

HoverCard.displayName = 'HoverCard';

HoverCard.Root = HoverCardRoot;
HoverCard.Trigger = HoverCardTrigger;
HoverCard.Portal = HoverCardPortal;
HoverCard.Backdrop = HoverCardBackdrop;
HoverCard.Content = HoverCardContent;
HoverCard.Viewport = HoverCardViewport;
HoverCard.Arrow = HoverCardArrow;
HoverCard.createHandle = createPopupHandle;

export type { HoverCardRootProps } from './fragments/HoverCardRoot';
export type { HoverCardTriggerProps } from './fragments/HoverCardTrigger';
export type { HoverCardPortalProps } from './fragments/HoverCardPortal';
export type { HoverCardBackdropProps } from './fragments/HoverCardBackdrop';
export type { HoverCardContentProps } from './fragments/HoverCardContent';
export type { HoverCardArrowProps } from './fragments/HoverCardArrow';
// Named part exports let React Server Components use `import * as HoverCard from '@radui/ui/HoverCard'`;
// property access on the default export is undefined across the client boundary.
export {
    HoverCardRoot as Root,
    HoverCardTrigger as Trigger,
    HoverCardPortal as Portal,
    HoverCardBackdrop as Backdrop,
    HoverCardContent as Content,
    HoverCardViewport as Viewport,
    HoverCardArrow as Arrow,
    createPopupHandle as createHandle
};

export default HoverCard;
export type { HoverCardViewportProps } from './fragments/HoverCardViewport';
