import React from 'react';
import TooltipPortalContext from '../context/TooltipPortalContext';

export type TooltipPortalProps = {
    children: React.ReactNode;
    /** Element to portal into. Defaults to the Theme's portal root, then `document.body`. */
    container?: HTMLElement | null;
};

/**
 * Optional. Tooltip.Content always renders in a portal; wrap it in this to choose where, with the
 * same anatomy as Popover and HoverCard. `container` on the Content still wins.
 */
const TooltipPortal = ({ children, container }: TooltipPortalProps) => (
    <TooltipPortalContext.Provider value={container}>{children}</TooltipPortalContext.Provider>
);

TooltipPortal.displayName = 'TooltipPortal';

export default TooltipPortal;
