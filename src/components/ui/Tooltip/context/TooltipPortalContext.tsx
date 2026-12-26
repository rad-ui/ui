import { createContext } from 'react';

/** The element Tooltip.Portal asks Tooltip.Content to portal into. */
const TooltipPortalContext = createContext<HTMLElement | null | undefined>(undefined);

export default TooltipPortalContext;
