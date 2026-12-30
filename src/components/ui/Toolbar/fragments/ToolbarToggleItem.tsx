'use client';
import React from 'react';
import { clsx } from 'clsx';
import TogglePrimitive from '~/core/primitives/Toggle';
import { ValueChangeDetails } from '~/core/utils/changeDetails';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import ToolbarToggleGroupContext from '../context/ToolbarToggleGroupContext';
import ToolbarGroupContext from '../context/ToolbarGroupContext';

const COMPONENT_NAME = 'ToolbarToggleItem';

export type ToolbarToggleItemProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive> & {
  value: any;
};

const ToolbarToggleItem = React.forwardRef<React.ElementRef<typeof TogglePrimitive>, ToolbarToggleItemProps>(
    ({ value, disabled = false, className = '', ...props }, ref) => {
        const context = React.useContext(ToolbarToggleGroupContext);
        if (!context) throw new Error('Toolbar.ToggleItem must be used within Toolbar.ToggleGroup');

        const isPressed = context.value.includes(value);
        const group = React.useContext(ToolbarGroupContext);
        const isDisabled = disabled || context.disabled || group.disabled;
        const isRadio = context.type === 'single';
        // Single-select items are radios (aria-checked); multi-select items are toggle buttons (aria-pressed).
        const selectionAttributes = isRadio
            ? { role: 'radio', 'aria-checked': isPressed, 'aria-pressed': undefined }
            : {};

        const handlePressedChange = (pressed: boolean, details: ValueChangeDetails) => {
            if (isDisabled) return;
            if (context.type === 'single') {
                context.setValue(pressed ? [value] : [], details);
                return;
            }

            if (pressed) {
                context.setValue([...context.value, value], details);
                return;
            }

            context.setValue(context.value.filter((item) => item !== value), details);
        };

        return (
            <RovingFocusGroup.Item>
                <TogglePrimitive
                    ref={ref}
                    pressed={isPressed}
                    disabled={isDisabled}
                    onPressedChange={handlePressedChange}
                    className={clsx(context.rootClass && `${context.rootClass}-toggle-item`, className)}
                    {...selectionAttributes}
                    {...props}
                />
            </RovingFocusGroup.Item>
        );
    }
);

ToolbarToggleItem.displayName = COMPONENT_NAME;

export default ToolbarToggleItem;
