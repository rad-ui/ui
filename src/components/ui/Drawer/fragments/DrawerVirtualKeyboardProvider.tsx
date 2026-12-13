'use client';
import React from 'react';
import { DrawerVirtualKeyboardContext } from '../context/DrawerVirtualKeyboardContext';

export type DrawerVirtualKeyboardProviderProps = {
    children: React.ReactNode;
};

/**
 * Makes the drawers inside it aware of on-screen keyboards. While a keyboard covers part
 * of the page, the drawer's content gets `--drawer-keyboard-inset` (the covered height;
 * use it with a fallback: `var(--drawer-keyboard-inset, 0px)`) and `data-keyboard-open`,
 * and the focused field is scrolled back into view. Drawers outside it are unaffected.
 */
const DrawerVirtualKeyboardProvider = ({ children }: DrawerVirtualKeyboardProviderProps) => (
    <DrawerVirtualKeyboardContext.Provider value>
        {children}
    </DrawerVirtualKeyboardContext.Provider>
);

DrawerVirtualKeyboardProvider.displayName = 'DrawerVirtualKeyboardProvider';

export default DrawerVirtualKeyboardProvider;
