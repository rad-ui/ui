import { createContext } from 'react';

export type ComboboxRowContextType = {
    rowId: string;
    registerItem: (id: string, isVisible: boolean) => () => void;
};

export const ComboboxRowContext = createContext<ComboboxRowContextType | null>(null);
