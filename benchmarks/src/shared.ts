import type { ReactNode } from 'react';

/**
 * Every library implements the same fixtures with the same content. `open` is
 * left undefined for the uncontrolled checks (accessibility, keyboard) and set
 * for the timed ones, so all libraries are opened the same way. `rev` changes a
 * piece of text inside the component, to time an update.
 */
export type PopupFixtureProps = {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    rev?: number;
};

export type ListFixtureProps = PopupFixtureProps & { count?: number };

export type ValueFixtureProps = {
    /** Selected tab, or the open accordion item (`null`: all closed). */
    value?: string | null;
    onValueChange?: (value: string | null) => void;
    rev?: number;
};

export type Item = { id: string; label: string; disabled: boolean };

const WORDS = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig', 'Grape', 'Honeydew', 'Kiwi', 'Lemon', 'Mango', 'Nectarine', 'Orange', 'Papaya', 'Quince', 'Raspberry', 'Strawberry', 'Tangerine', 'Ugli', 'Watermelon'];

const cache = new Map<number, Item[]>();

/** `count` items with stable identity. The fourth is disabled; the first and last are not. */
export const makeItems = (count: number): Item[] => {
    let items = cache.get(count);
    if (!items) {
        items = Array.from({ length: count }, (_, index) => ({
            id: `item-${index}`,
            label: index < WORDS.length ? WORDS[index] : `${WORDS[index % WORDS.length]} ${index}`,
            disabled: index === 3
        }));
        cache.set(count, items);
    }
    return items;
};

export const SECTIONS: { id: string; title: string; body: ReactNode }[] = ['One', 'Two', 'Three', 'Four', 'Five'].map((name, index) => ({
    id: `section-${index}`,
    title: `Section ${name}`,
    body: `Content of section ${name.toLowerCase()}.`
}));
