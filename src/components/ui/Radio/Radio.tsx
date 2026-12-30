'use client';
import React from 'react';
import RadioPrimitive, { RadioPrimitiveProps } from '~/core/primitives/Radio';

import clsx from 'clsx';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';

import { createDataAttributes, composeAttributes, createDataAccentColorAttribute } from '~/core/hooks/createDataAttribute';
import useControllableState from '~/core/hooks/useControllableState';
import { useFormReset } from '~/core/hooks/useFormReset';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { stateData } from '~/core/utils/stateAttributes';

const COMPONENT_NAME = 'Radio';

export type RadioElement = React.ElementRef<typeof RadioPrimitive>;

export type RadioProps = Omit<RadioPrimitiveProps, 'size'> & {
    customRootClass?: string;
    className?: string;
    size?: string;
    color?: string;
    variant?: string;
};

const Radio = React.forwardRef<RadioElement, RadioProps>(function Radio(
    { name, value, id, checked, defaultChecked, required, onChange, disabled, asChild, className, customRootClass, variant = '', size = '', color = '', ...props },
    ref
) {
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const isControlled = checked !== undefined;
    const [isChecked, setIsChecked] = useControllableState(checked, Boolean(defaultChecked));

    // Native radios uncheck their same-name siblings without firing change on them,
    // so uncontrolled radios listen for a sibling's change to keep their state in sync.
    React.useEffect(() => {
        const input = inputRef.current;
        if (isControlled || !input || !name) return;

        const doc = input.ownerDocument;
        const handleSiblingChange = (event: Event) => {
            const target = event.target;
            if (
                target !== input &&
                target instanceof HTMLInputElement &&
                target.type === 'radio' &&
                target.name === name &&
                target.form === input.form
            ) {
                setIsChecked(false);
            }
        };

        doc.addEventListener('change', handleSiblingChange, true);
        return () => doc.removeEventListener('change', handleSiblingChange, true);
    }, [isControlled, name, setIsChecked]);

    // A form reset puts the browser's radio back without a change event.
    useFormReset(() => inputRef.current?.form, () => {
        if (!isControlled) setIsChecked(Boolean(inputRef.current?.checked));
    }, [isControlled, setIsChecked, props.form]);

    const dataAttributes = createDataAttributes('button', { variant, size });
    const accentAttributes = createDataAccentColorAttribute(color);
    const composedAttributes = composeAttributes(dataAttributes, accentAttributes, {
        'data-slot': 'radio-root',
        ...stateData(isChecked ? 'checked' : 'unchecked'),
        'data-disabled': disabled ? '' : undefined
    });

    // A radio can only be checked by user interaction; unchecking happens via its siblings.
    const handleChange = () => {
        if (isChecked) return;
        // Only the picked radio reports a change, as in the browser: its siblings turn off silently.
        setIsChecked(true);
        onChange?.();
    };
    return (
        <RadioPrimitive
            ref={mergeRefs(ref, inputRef)}
            name={name}
            id={id}
            value={value}
            // Uncontrolled, the browser keeps the group: it unchecks the siblings itself, and forcing
            // `checked` from state here would check the previous radio again.
            {...(isControlled ? { checked: isChecked } : { defaultChecked })}
            required={required}
            onChange={handleChange}
            disabled={disabled}
            asChild={asChild}
            className={clsx(rootClass, className)}
            {...props}
            data-checked={isChecked}
            {...composedAttributes}
        />

    );
});

Radio.displayName = COMPONENT_NAME;

export default Radio;
