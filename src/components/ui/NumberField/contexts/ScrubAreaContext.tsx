import React from 'react';

export type ScrubAreaContextType = {
    scrubbing: boolean;
    direction: 'horizontal' | 'vertical';
    /** The cursor element, which the scrub area moves while scrubbing. */
    registerCursor: (element: HTMLElement | null) => void;
    /** A mounted cursor makes the scrub area lock the pointer. */
    setCursorMounted: (mounted: boolean) => void;
};

const ScrubAreaContext = React.createContext<ScrubAreaContextType | null>(null);

export default ScrubAreaContext;
