'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import { useDirection } from '~/core/hooks/useDirection';
import { useDateValue } from '~/core/hooks/useDateValue';
import { useLocale } from '~/core/hooks/useBrowserValue';
import { createChangeDetails } from '~/core/utils/changeDetails';
import { DateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { DateUnit } from '~/core/utils/dates/dateLocale';
import { ISODate } from '~/core/utils/dates/isoDate';
import DateFieldContext from '../contexts/DateFieldContext';
import { useDateSegments } from '../hooks/useDateSegments';
import { useDateFormControl, useFieldDefaults } from '../hooks/useDateFormControl';
import DateFieldSegments from './DateFieldSegments';

const COMPONENT_NAME = 'DateField';

export type DateFieldRootElement = ElementRef<typeof Primitive.div>;
export type DateFieldRootProps = {
    /** The date as `YYYY-MM-DD`, or null while there's no whole date. */
    value?: ISODate | null;
    defaultValue?: ISODate | null;
    /**
     * Called when the segments make a new date, or null when they stop making one, with details:
     * `reason`, the `event`, and `cancel()` to keep the old date.
     */
    onValueChange?: (value: ISODate | null, details: DateChangeDetails) => void;
    /** First date accepted. An earlier one can be typed but makes the field invalid. */
    min?: ISODate;
    /** Last date accepted. A later one can be typed but makes the field invalid. */
    max?: ISODate;
    /** Dates that aren't accepted, such as booked days. */
    isDateUnavailable?: (date: ISODate) => boolean;
    /** BCP 47 language tag for the order, separators and digits. Defaults to the browser's; set it when rendering on a server. */
    locale?: string;
    /** Where the arrow keys start in an empty field. Defaults to the browser's today. */
    today?: ISODate;
    /** Text of empty segments. Defaults to the locale's, such as "dd", "mm" and "yyyy". */
    placeholders?: Partial<Record<DateUnit, string>>;
    /** Form field name; the form gets the date as `YYYY-MM-DD`. */
    name?: string;
    /** `id` of a `<form>` elsewhere in the page that the date submits with. */
    form?: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    /** Forces the invalid state on or off. By default the field works it out. */
    invalid?: boolean;
    /** Overrides the generated root class. */
    customRootClass?: string;
} & Omit<ComponentPropsWithoutRef<typeof Primitive.div>, 'defaultValue' | 'onChange'>;

const DateFieldRoot = forwardRef<DateFieldRootElement, DateFieldRootProps>(({
    children,
    className,
    customRootClass = '',
    value: valueProp,
    defaultValue,
    onValueChange,
    min,
    max,
    isDateUnavailable,
    locale: localeProp,
    today,
    placeholders,
    name: nameProp,
    form,
    required: requiredProp,
    disabled: disabledProp,
    readOnly = false,
    invalid: invalidProp,
    onFocus,
    onBlur,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    ...props
}, ref) => {
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(props.dir);
    const locale = useLocale(localeProp);
    const { name, disabled, required } = useFieldDefaults({ name: nameProp, disabled: disabledProp, required: requiredProp });
    const { range, setRange, reset } = useDateValue({ mode: 'single', value: valueProp, defaultValue, onValueChange });
    const value = range.start;
    const [epoch, setEpoch] = React.useState(0);

    const segments = useDateSegments({
        value,
        setValue: (next, details) => setRange({ start: next, end: next }, details),
        locale,
        min,
        max,
        today,
        placeholders,
        disabled,
        readOnly,
        epoch
    });
    const { status, focusFirstEmpty } = segments;

    const control = useDateFormControl({
        value,
        valueKey: `${status}|${value ?? ''}`,
        filled: status !== 'empty',
        check: {
            date: value,
            min,
            max,
            incomplete: status === 'incomplete',
            unacceptable: status === 'impossible' || Boolean(value && isDateUnavailable?.(value))
        },
        entries: [{ name, value: value ?? '' }],
        form,
        invalid: invalidProp,
        disabled,
        readOnly,
        required,
        focus: focusFirstEmpty,
        reset: () => {
            setEpoch((current) => current + 1);
            reset(createChangeDetails('form-reset'));
        }
    });
    const { invalid } = control;
    const describedBy = [ariaDescribedBy, control.describedBy].filter(Boolean).join(' ') || undefined;

    return (
        <DateFieldContext.Provider value={{ ...segments, rootClass, disabled, readOnly, required, invalid, describedBy }}>
            <Primitive.div
                ref={ref}
                role="group"
                className={clsx(rootClass && `${rootClass}-root`, className) || undefined}
                {...control.stateAttributes}
                {...props}
                dir={props.dir ?? (dir === 'rtl' ? 'rtl' : undefined)}
                aria-labelledby={ariaLabelledBy ?? (props['aria-label'] ? undefined : control.labelId)}
                aria-describedby={describedBy}
                aria-disabled={disabled || undefined}
                data-slot="date-field-root"
                data-disabled={disabled ? '' : undefined}
                data-readonly={readOnly ? '' : undefined}
                data-required={required ? '' : undefined}
                data-invalid={invalid ? '' : undefined}
                data-filled={status !== 'empty' ? '' : undefined}
                onFocus={composeEventHandlers(onFocus, control.onEnter)}
                onBlur={composeEventHandlers(onBlur, (event: React.FocusEvent<HTMLDivElement>) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) control.onLeave();
                })}
            >
                {children ?? <DateFieldSegments />}
                {control.inputs}
            </Primitive.div>
        </DateFieldContext.Provider>
    );
});

DateFieldRoot.displayName = COMPONENT_NAME;

export default DateFieldRoot;
