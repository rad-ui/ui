import React from 'react';
import { ItemValues } from './itemValues';

type Pair = { value: unknown; label: string; disabled?: boolean };

/** An entry of the Root's `items` that names its value and label, rather than being the value itself. */
export const isItemPair = (entry: unknown): entry is Pair => (
    typeof entry === 'object' && entry !== null && 'value' in entry && typeof (entry as Pair).label === 'string'
);

/** The options a list shows, known from the Root's `items` rather than from rendered options. */
export type ListItems = {
    /** The entries of `items` that match the typed text, as they were passed. */
    entries: unknown[];
    keys: string[];
    labels: string[];
    count: number;
    /** Position in the filtered list, by key. */
    indexByKey: Map<string, number>;
    /** Position in `items`, which stays the same while the list is filtered. */
    sourceIndices: number[];
    /** Labels of all items, also those filtered out, by key. */
    labelByKey: Map<string, string>;
    isDisabled: (index: number) => boolean;
    /** The first option that can be picked, or `null`. */
    firstEnabled: number | null;
};

type ListItemsOptions = {
    items: unknown;
    itemValues: ItemValues;
    isItemDisabled?: (item: any) => boolean;
    search: string;
    /** `null` turns filtering off. */
    matches: ((label: string, query: string) => boolean) | null;
    limit?: number;
    selectedKeys: string[];
};

const isSameList = (a: string[], b: string[]) => a.length === b.length && a.every((entry, index) => entry === b[index]);

/** Filters the Root's `items` as data, so options work without being rendered. `null` without an array of items. */
export const useListItems = ({ items, itemValues, isItemDisabled, search, matches, limit, selectedKeys }: ListItemsOptions): ListItems | null => {
    const latestRef = React.useRef({ isItemDisabled, matches, selectedKeys });
    latestRef.current = { isItemDisabled, matches, selectedKeys };
    const isFiltered = matches !== null;

    const all = React.useMemo(() => {
        if (!Array.isArray(items)) return null;
        const entries = items as unknown[];
        const keys = itemValues.registerItems(entries.map((entry) => (isItemPair(entry) ? entry.value : entry)), latestRef.current.selectedKeys);
        const labels = entries.map((entry, index) => (isItemPair(entry) ? entry.label : itemValues.labelOf(keys[index]) ?? keys[index]));
        const isDisabled = latestRef.current.isItemDisabled ?? ((entry: unknown) => isItemPair(entry) && entry.disabled === true);
        const labelByKey = new Map<string, string>();
        keys.forEach((key, index) => labelByKey.set(key, labels[index]));
        return { entries, keys, labels, labelByKey, disabled: entries.map((entry) => Boolean(isDisabled(entry))) };
    }, [items, itemValues]);

    // A parent that builds `items` while rendering gives a new array each time. The keys keep their
    // identity while the options are the same, so the highlight doesn't restart.
    const keysRef = React.useRef<string[]>([]);

    return React.useMemo(() => {
        if (!all) return null;
        const matchesLabel = latestRef.current.matches;
        const max = limit === undefined || limit < 0 ? Infinity : limit;
        const sourceIndices: number[] = [];
        for (let index = 0; index < all.keys.length && sourceIndices.length < max; index++) {
            const label = all.labels[index];
            if (!search || !matchesLabel || !label || matchesLabel(label, search)) sourceIndices.push(index);
        }
        const keys = sourceIndices.map((index) => all.keys[index]);
        if (!isSameList(keysRef.current, keys)) keysRef.current = keys;
        const indexByKey = new Map<string, number>();
        keys.forEach((key, index) => { if (!indexByKey.has(key)) indexByKey.set(key, index); });
        const isDisabled = (index: number) => all.disabled[sourceIndices[index]] ?? false;
        const firstEnabled = sourceIndices.findIndex((source) => !all.disabled[source]);
        return {
            entries: sourceIndices.length === all.entries.length ? all.entries : sourceIndices.map((index) => all.entries[index]),
            keys: keysRef.current,
            labels: sourceIndices.map((index) => all.labels[index]),
            count: keys.length,
            indexByKey,
            sourceIndices,
            labelByKey: all.labelByKey,
            isDisabled,
            firstEnabled: firstEnabled === -1 ? null : firstEnabled
        };
        // `isFiltered` stands for `matches`, whose identity may change on every render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [all, search, limit, isFiltered]);
};
