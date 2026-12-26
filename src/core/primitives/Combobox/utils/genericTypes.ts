import type React from 'react';
import type { ValueChangeDetails } from '~/core/utils/changeDetails';

/**
 * Types for lists whose option values are objects, numbers or booleans. String lists keep the
 * original signature. Each component type below lists it last as well: `React.ComponentProps`
 * reads the last signature, so wrappers typed from a component keep their string types. (The unused
 * second parameter stops TypeScript from dropping it as a duplicate of the first.)
 */
type NonStringValue = object | number | boolean;

type ValueProps<Value> = {
    itemToStringLabel?: (value: Value) => string;
    itemToStringValue?: (value: Value) => string;
    isItemEqualToValue?: (itemValue: Value, value: Value) => boolean;
    onItemHighlighted?: (value: Value | undefined, details: { index: number | null }) => void;
};

type SingleProps<Value> = {
    multiple?: false;
    /** The selected value, or `null` for none. */
    value?: Value | null;
    defaultValue?: Value | null;
    /** Called with the new value, or `null` when cleared; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onValueChange?: (value: Value | null, details: ValueChangeDetails) => void;
};

type MultipleProps<Value> = {
    multiple: true;
    value?: Value[];
    defaultValue?: Value[];
    /** Called with the new values; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onValueChange?: (value: Value[], details: ValueChangeDetails) => void;
};

type ValueRootProps<Props, Value> = ValueProps<Value>
    & Omit<Props, 'multiple' | 'value' | 'defaultValue' | 'onValueChange' | keyof ValueProps<Value>>;

type Statics = { displayName?: string };

export type ListRootComponent<Props, Element> = Statics & {
    (props: Props & React.RefAttributes<Element>): React.ReactElement | null;
    <Value extends NonStringValue>(props: ValueRootProps<Props, Value> & MultipleProps<Value> & React.RefAttributes<Element>): React.ReactElement | null;
    <Value extends NonStringValue>(props: ValueRootProps<Props, Value> & SingleProps<Value> & React.RefAttributes<Element>): React.ReactElement | null;
    (props: Props & React.RefAttributes<Element>, unused?: unknown): React.ReactElement | null;
};

/** `Props` is without `renderValue`: `Omit` can't remove a key from a type with an index signature. */
export type ListTriggerComponent<Props, StringProps, Element> = Statics & {
    (props: StringProps & React.RefAttributes<Element>): React.ReactElement | null;
    <Value extends NonStringValue>(
        props: Props & React.RefAttributes<Element> & {
            renderValue?: ((value: Value, label: string) => React.ReactNode) | ((values: Value[], labels: string[]) => React.ReactNode);
        }
    ): React.ReactElement | null;
    (props: StringProps & React.RefAttributes<Element>, unused?: unknown): React.ReactElement | null;
};
