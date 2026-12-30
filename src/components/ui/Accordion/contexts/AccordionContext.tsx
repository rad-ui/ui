import React, { createContext } from 'react';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

interface AccordionContextType {
    rootClass?: string | null;
    activeItems: string[];
    setActiveItems: (items: React.SetStateAction<string[]>, details?: ValueChangeDetails) => void;
    accordionRef?: React.RefObject<HTMLDivElement | null>;
    multiple: boolean;
    collapsible: boolean;
    /** Matches Radix: disables the entire accordion (all items non-interactive). */
    disabled: boolean;
    orientation: 'horizontal' | 'vertical';
}

export const AccordionContext = createContext<AccordionContextType>({
    rootClass: '',
    activeItems: [],
    setActiveItems: () => {},
    accordionRef: undefined,
    multiple: false,
    collapsible: false,
    disabled: false,
    orientation: 'vertical'
});
