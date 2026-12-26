'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import ButtonPrimitive from '~/core/primitives/Button';
import CheckboxPrimitiveContext from '../context/CheckboxPrimitiveContext';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { createValueChangeDetails } from '~/core/utils/changeDetails';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { stateData } from '~/core/utils/stateAttributes';

export type CheckboxPrimitiveTriggerElement = ElementRef<typeof ButtonPrimitive>;
export type CheckboxPrimitiveTriggerProps = ComponentPropsWithoutRef<typeof ButtonPrimitive>;

const CheckboxPrimitiveTrigger = forwardRef<CheckboxPrimitiveTriggerElement, CheckboxPrimitiveTriggerProps>(
    ({ children, className = '', onClick, onKeyDown, ...props }, ref) => {
        const { isChecked, setIsChecked, id, required, disabled, readOnly } = React.useContext(CheckboxPrimitiveContext);
        const toggleChecked = (event: React.MouseEvent) => {
            if (readOnly) return;
            const next = isChecked === 'indeterminate' || isChecked === null ? true : !isChecked;
            setIsChecked(next, createValueChangeDetails('item-press', event.nativeEvent));
        };
        const dataState = isChecked === 'indeterminate' || isChecked === null
            ? 'indeterminate'
            : isChecked ? 'checked' : 'unchecked';
        const ariaChecked: boolean | 'mixed' =
            isChecked === 'indeterminate' || isChecked === null ? 'mixed' : isChecked;
        return <ButtonPrimitive
            ref={ref}
            {...props}
            onClick={composeEventHandlers(onClick, toggleChecked)}
            onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent) => {
                // Checkboxes toggle with Space only (WAI-ARIA checkbox pattern, as native checkboxes do).
                if (event.key === KEYBOARD_KEYS.ENTER) event.preventDefault();
            })}
            role="checkbox"
            id={id}
            aria-checked={ariaChecked}
            aria-required={required}
            aria-readonly={readOnly || undefined}
            data-readonly={readOnly ? '' : undefined}
            data-checked={isChecked as any}
            {...stateData(dataState)}
            disabled={disabled}
            data-disabled={disabled ? '' : undefined}
            className={className}
        >{children}</ButtonPrimitive>;
    }
);

CheckboxPrimitiveTrigger.displayName = 'CheckboxPrimitiveTrigger';

export default CheckboxPrimitiveTrigger;
