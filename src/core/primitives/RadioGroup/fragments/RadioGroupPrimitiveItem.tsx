import React, { useContext } from 'react';
import RadioGroupContext from '../context/RadioGroupContext';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import { RovingFocusGroupContext } from '~/core/utils/RovingFocusGroup/context/RovingFocusGroupContext';
import RadioGroupPrimitiveItemContext from '../context/RadioGroupPrimitiveItemContext';
import ButtonPrimitive from '~/core/primitives/Button';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { createValueChangeDetails, ValueChangeReason } from '~/core/utils/changeDetails';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { stateData } from '~/core/utils/stateAttributes';

export type RadioGroupPrimitiveItemElement = React.ElementRef<typeof ButtonPrimitive>;

export type RadioGroupPrimitiveItemProps = React.ComponentPropsWithoutRef<typeof ButtonPrimitive> & {
    value: string;
};

const RadioGroupPrimitiveItem = React.forwardRef<RadioGroupPrimitiveItemElement, RadioGroupPrimitiveItemProps>(
    ({ value, children, disabled, required: _required, className = '', asChild = false, onClick, onFocus, onKeyDown, ...props }, ref) => {
        const context = useContext(RadioGroupContext);
        if (!context) {
            throw new Error('RadioGroup.Item must be used within a RadioGroup.Root');
        }
        const { groupDisabled, readOnly, selectedValue, setSelectedValue, isNavigatingWithKeyboardRef } = context;
        const { setFocusedItemId } = useContext(RovingFocusGroupContext);
        const rovingId = React.useId();

        const itemSelected = value === selectedValue;
        const isDisabled = Boolean(groupDisabled || disabled);

        // The checked radio is the group's tab stop (WAI-ARIA radio group pattern).
        React.useEffect(() => {
            if (itemSelected && !isDisabled) {
                setFocusedItemId(rovingId);
            }
        }, [itemSelected, isDisabled, rovingId, setFocusedItemId]);

        const select = (reason: ValueChangeReason, event: React.SyntheticEvent) => {
            if (isDisabled || readOnly) return;
            setSelectedValue(value, createValueChangeDetails(reason, event.nativeEvent));
        };

        return (

            <RadioGroupPrimitiveItemContext.Provider value={{ itemSelected }}>
                <RovingFocusGroup.Item domId={rovingId}>
                    <ButtonPrimitive
                        ref={ref}
                        role="radio"
                        type="button"
                        disabled={isDisabled}
                        onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => select('item-press', event))}
                        onFocus={composeEventHandlers(onFocus, (event: React.FocusEvent) => {
                            // Arrow-key navigation moves focus and selection together; Tab and
                            // pointer focus only move focus.
                            if (isNavigatingWithKeyboardRef?.current) select('keyboard', event);
                        })}
                        onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent) => {
                            // Radios are checked with Space, not Enter.
                            if (event.key === KEYBOARD_KEYS.ENTER) event.preventDefault();
                        })}
                        aria-disabled={isDisabled}
                        aria-checked={itemSelected}
                        aria-selected={undefined}
                        {...stateData(itemSelected ? 'checked' : 'unchecked')}
                        data-disabled={isDisabled ? '' : undefined}
                        asChild={asChild}
                        className={className}
                        {...props}
                    >
                        {children}
                    </ButtonPrimitive>
                </RovingFocusGroup.Item>
            </RadioGroupPrimitiveItemContext.Provider>

        );
    }
);

RadioGroupPrimitiveItem.displayName = 'RadioGroupPrimitiveItem';

export default RadioGroupPrimitiveItem;
