'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import FieldContext, { FieldDescriptionKind, useFieldContext } from '../contexts/FieldContext';

export type FieldItemElement = ElementRef<typeof Primitive.div>;
export type FieldItemProps = {
    /** Disables this item's control. A disabled Field.Root disables every item whatever this says. */
    disabled?: boolean;
} & ComponentPropsWithoutRef<typeof Primitive.div>;

const noop = () => {};

/**
 * One item of a checkbox or radio group inside a Field, with its own label and
 * description. Field.Label and Field.Description inside it describe this item's
 * control (RadioGroup.Item, CheckboxGroup.Trigger or Checkbox) instead of the group.
 */
const FieldItem = forwardRef<FieldItemElement, FieldItemProps>(({ className, disabled: disabledProp = false, children, ...props }, ref) => {
    const field = useFieldContext('Item');
    const generatedId = React.useId();
    const [customControlId, setControlId] = React.useState<string | undefined>(undefined);
    const controlId = customControlId ?? `${generatedId}-control`;
    const disabled = field.disabled || disabledProp;

    const [descriptions, setDescriptions] = React.useState<{ id: string; kind: FieldDescriptionKind }[]>([]);
    const registerDescription = React.useCallback((id: string, kind: FieldDescriptionKind) => {
        setDescriptions((entries) => (entries.some((entry) => entry.id === id) ? entries : [...entries, { id, kind }]));
        return () => setDescriptions((entries) => entries.filter((entry) => entry.id !== id));
    }, []);
    const describedBy = descriptions.map((entry) => entry.id).join(' ') || undefined;

    // The field's state, with this item's own disabled.
    const itemStateAttributes = React.useMemo(() => {
        const { 'data-disabled': _fieldDisabled, ...rest } = field.stateAttributes;
        return disabled ? { ...rest, 'data-disabled': '' } : rest;
    }, [disabled, field.stateAttributes]);

    const contextValue = React.useMemo(() => ({
        ...field,
        controlId,
        setControlId,
        describedBy,
        registerDescription,
        disabled,
        // Items don't own the field's value: the group reports filled, dirty and the label.
        setFilled: noop,
        setDirty: noop,
        setLabelId: noop,
        item: true,
        stateAttributes: itemStateAttributes
    }), [field, controlId, describedBy, registerDescription, disabled, itemStateAttributes]);

    return (
        <FieldContext.Provider value={contextValue}>
            <Primitive.div
                ref={ref}
                className={clsx(field.rootClass && `${field.rootClass}-item`, className)}
                {...props}
                {...itemStateAttributes}
                data-slot="field-item"
            >
                {children}
            </Primitive.div>
        </FieldContext.Provider>
    );
});

FieldItem.displayName = 'FieldItem';

export default FieldItem;
