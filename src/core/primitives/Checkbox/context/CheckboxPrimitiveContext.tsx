'use client';

import React from 'react';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

export interface CheckboxPrimitiveContextProps {
    isChecked: boolean | 'indeterminate' | null,
    setIsChecked: (value: boolean | 'indeterminate' | null, details?: ValueChangeDetails) => void,
    id?: string,
    required?: boolean,
    disabled?: boolean,
    readOnly?: boolean
}

const CheckboxPrimitiveContext = React.createContext<CheckboxPrimitiveContextProps>({
    isChecked: false,
    setIsChecked: () => {},
    id: '',
    required: false,
    disabled: false
});

export default CheckboxPrimitiveContext;
