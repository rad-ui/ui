'use client';

import React from 'react';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

export interface CheckboxGroupPrimitiveContextProps {
    checkedValues: string[],
    setCheckedValues: (value: string[], details?: ValueChangeDetails) => boolean,
    name?: string,
    required?: boolean,
    disabled?: boolean,
    /** Every item's value, so a parent checkbox can check or clear them all. */
    allValues?: string[]
}

const CheckboxGroupPrimitiveContext = React.createContext<CheckboxGroupPrimitiveContextProps>({
    checkedValues: [],
    setCheckedValues: () => false,
    name: '',
    required: false,
    disabled: false
});

export default CheckboxGroupPrimitiveContext;
