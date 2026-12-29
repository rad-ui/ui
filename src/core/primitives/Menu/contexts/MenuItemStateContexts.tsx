import React from 'react';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

/** Checked state of the closest checkbox or radio item, for ItemIndicator. */
export const MenuItemIndicatorContext = React.createContext<{ checked: boolean } | null>(null);

export type MenuRadioGroupContextValue = {
    value: string;
    setValue: (value: string, details?: ValueChangeDetails) => void;
    disabled: boolean;
};

export const MenuRadioGroupContext = React.createContext<MenuRadioGroupContextValue | null>(null);

/** Lets a GroupLabel name its Group. */
export const MenuGroupContext = React.createContext<{ labelId: string; setHasLabel: (hasLabel: boolean) => void } | null>(null);
