'use client';

import React from 'react';

import TooltipProvider from './fragments/TooltipProvider';
import TooltipRoot from './fragments/TooltipRoot';
import TooltipTrigger from './fragments/TooltipTrigger';
import TooltipContent from './fragments/TooltipContent';
import TooltipViewport from './fragments/TooltipViewport';
import TooltipPortal from './fragments/TooltipPortal';
import TooltipArrow from './fragments/TooltipArrow';
import { createPopupHandle } from '~/core/utils/popupHandle';

interface TooltipComponent extends React.ForwardRefExoticComponent<React.ComponentPropsWithoutRef<'div'> & React.RefAttributes<React.ElementRef<'div'>>> {
    Provider: typeof TooltipProvider;
    Root: typeof TooltipRoot;
    Trigger: typeof TooltipTrigger;
    Content: typeof TooltipContent;
    Viewport: typeof TooltipViewport;
    Portal: typeof TooltipPortal;
    Arrow: typeof TooltipArrow;
    /** Creates a handle that connects triggers rendered outside Tooltip.Root. */
    createHandle: typeof createPopupHandle;
}

const Tooltip = React.forwardRef<React.ElementRef<'div'>, React.ComponentPropsWithoutRef<'div'>>(
    (_props, _ref) => {
        console.warn('Direct usage of Tooltip is not supported. Please use Tooltip.Root, Tooltip.Trigger, etc. instead.');
        return null;
    }
) as TooltipComponent;

Tooltip.displayName = 'Tooltip';

Tooltip.Provider = TooltipProvider;
Tooltip.Root = TooltipRoot;
Tooltip.Trigger = TooltipTrigger;
Tooltip.Content = TooltipContent;
Tooltip.Viewport = TooltipViewport;
Tooltip.Portal = TooltipPortal;
Tooltip.Arrow = TooltipArrow;
Tooltip.createHandle = createPopupHandle;

export type { TooltipProviderProps } from './fragments/TooltipProvider';
export type { TooltipRootProps } from './fragments/TooltipRoot';
export type { TooltipTriggerProps } from './fragments/TooltipTrigger';
export type { TooltipContentProps } from './fragments/TooltipContent';
// Named part exports let React Server Components use `import * as Tooltip from '@radui/ui/Tooltip'`;
// property access on the default export is undefined across the client boundary.
export {
    TooltipProvider as Provider,
    TooltipRoot as Root,
    TooltipTrigger as Trigger,
    TooltipContent as Content,
    TooltipViewport as Viewport,
    TooltipPortal as Portal,
    TooltipArrow as Arrow,
    createPopupHandle as createHandle
};

export default Tooltip;
export type { TooltipViewportProps } from './fragments/TooltipViewport';
export type { TooltipPortalProps } from './fragments/TooltipPortal';
export type { TooltipArrowProps } from './fragments/TooltipArrow';
