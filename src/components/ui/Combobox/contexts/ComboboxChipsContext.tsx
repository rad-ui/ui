import React from 'react';

/** Shared by Chips with its Chip and ChipRemove parts. */
export type ComboboxChipsContextType = {
    getRemoveLabel: (label: string) => string;
    /** Remove buttons by chip position, for moving focus between them. */
    removeButtonsRef: React.MutableRefObject<Array<HTMLButtonElement | null>>;
    /** Deselects the chip at a position and moves focus on if it was lost with the chip. */
    removeAt: (index: number, event?: Event) => void;
};

export const ComboboxChipsContext = React.createContext<ComboboxChipsContextType | null>(null);

export type ComboboxChipContextType = {
    /** Key of the chip's value. */
    valueKey: string;
    index: number;
    label: string;
};

export const ComboboxChipContext = React.createContext<ComboboxChipContextType | null>(null);
