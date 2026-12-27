import React from 'react';
import { isItemPair } from './listItems';

/** How a list turns option values that aren't strings into text, and tells them apart. */
export type ItemValueOptions = {
    itemToStringValue?: (value: any) => string;
    itemToStringLabel?: (value: any) => string;
    isItemEqualToValue?: (itemValue: any, value: any) => boolean;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** The text that stands for a value: what forms submit, and what makes two values the same option. */
export const serializeItemValue = (value: unknown, itemToStringValue?: (value: any) => string): string => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (itemToStringValue) return itemToStringValue(value);
    if (isObject(value)) {
        const { value: inner } = value;
        if (typeof inner === 'string' || typeof inner === 'number') return String(inner);
        return JSON.stringify(value);
    }
    return String(value);
};

/** A value's own label: from `itemToStringLabel`, or the `label` of a `{ value, label }` object. */
export const labelFromValue = (value: unknown, itemToStringLabel?: (value: any) => string): string | null => {
    if (value === null || value === undefined || value === '') return null;
    if (itemToStringLabel) return itemToStringLabel(value);
    return isObject(value) && typeof value.label === 'string' ? value.label : null;
};

export type ItemValues = {
    /** The key the list uses for a value. A string is its own key. */
    keyOf: (value: unknown) => string;
    /** The value behind a key: the option's own object, or the selected one until the option renders. */
    valueOf: (key: string) => any;
    labelOf: (key: string) => string | null;
    /**
     * Keys for a whole list of items at once. `isItemEqualToValue` only compares them with the values
     * in `selectedKeys`: comparing each item with every other would be too slow for a long list.
     */
    registerItems: (entries: unknown[], selectedKeys: string[]) => string[];
};

/**
 * The list works on string keys (for the DOM, the form control and lookups), while its API takes
 * and returns any value. This maps between the two. All functions keep their identity.
 */
export const useItemValues = (options: ItemValueOptions): ItemValues => {
    const optionsRef = React.useRef(options);
    optionsRef.current = options;

    return React.useState<ItemValues>(() => {
        const valuesByKey = new Map<string, unknown>();
        const keysByObject = new WeakMap<object, string>();
        // `items` entries shaped `{ value, label }` either name a value or are the value. They are the
        // value once an option, or the list's own value, is such an object.
        const pairsByKey = new Map<string, unknown>();
        let pairsAreValues = false;

        const findKey = (value: unknown) => {
            const { isItemEqualToValue, itemToStringValue } = optionsRef.current;
            if (isItemEqualToValue) {
                for (const [key, known] of valuesByKey) {
                    if (isItemEqualToValue(known, value)) return key;
                }
            }
            return serializeItemValue(value, itemToStringValue);
        };
        const keyOf = (value: unknown) => {
            if (value === null || value === undefined) return '';
            if (typeof value === 'string') return value;
            if (isItemPair(value)) pairsAreValues = true;
            const cached = isObject(value) ? keysByObject.get(value) : undefined;
            if (cached !== undefined) return cached;
            const key = findKey(value);
            if (isObject(value)) keysByObject.set(value, key);
            valuesByKey.set(key, value);
            return key;
        };
        const valueOf = (key: string) => {
            const value = valuesByKey.has(key) ? valuesByKey.get(key) : key;
            // A row that hasn't rendered must give the same value as one that has.
            return pairsAreValues && pairsByKey.has(key) && !isItemPair(value) ? pairsByKey.get(key) : value;
        };
        const labelOf = (key: string) => labelFromValue(valueOf(key), optionsRef.current.itemToStringLabel);
        const registerItems = (entries: unknown[], selectedKeys: string[]) => {
            const { isItemEqualToValue, itemToStringValue } = optionsRef.current;
            const selected = isItemEqualToValue ? selectedKeys.filter((key) => valuesByKey.has(key)).map((key) => [key, valuesByKey.get(key)] as const) : [];
            const register = (value: unknown) => {
                if (typeof value === 'string' || value === null || value === undefined) return value ?? '';
                const cached = isObject(value) ? keysByObject.get(value) : undefined;
                if (cached !== undefined) return cached;
                const match = selected.find(([, known]) => isItemEqualToValue?.(value, known));
                const key = match ? match[0] : serializeItemValue(value, itemToStringValue);
                if (isObject(value)) keysByObject.set(value, key);
                valuesByKey.set(key, value);
                return key;
            };
            return entries.map((entry) => {
                if (!isItemPair(entry)) return register(entry);
                // Strings never go through `itemToStringValue`, so it is there for the whole entry.
                if (itemToStringValue && typeof entry.value === 'string') return register(entry);
                const key = register(entry.value);
                pairsByKey.set(key, entry);
                return key;
            });
        };
        return { keyOf, valueOf, labelOf, registerItems };
    })[0];
};
