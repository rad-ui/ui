import React from 'react';

/** Static marker set on item components so a root can resolve labels from its element tree. */
export const COMBOBOX_ITEM_PART = '__radComboboxItemPart' as const;

export const markAsComboboxItemPart = <T extends object>(component: T): T => {
    (component as Record<string, unknown>)[COMBOBOX_ITEM_PART] = true;
    return component;
};

/** Static marker for an item's text part: when an item has one, only its text is the item's label. */
export const COMBOBOX_ITEM_TEXT_PART = '__radComboboxItemTextPart' as const;

export const markAsComboboxItemTextPart = <T extends object>(component: T): T => {
    (component as Record<string, unknown>)[COMBOBOX_ITEM_TEXT_PART] = true;
    return component;
};

const isItemTextPart = (node: React.ReactNode) =>
    React.isValidElement(node) && Boolean((node.type as { [COMBOBOX_ITEM_TEXT_PART]?: boolean })?.[COMBOBOX_ITEM_TEXT_PART]);

/** The item-text part among an item's children, if any (searched through wrappers). */
export function findItemTextPart(node: React.ReactNode): React.ReactElement | null {
    let found: React.ReactElement | null = null;
    const visit = (child: React.ReactNode) => {
        if (found) return;
        if (Array.isArray(child)) {
            child.forEach(visit);
            return;
        }
        if (!React.isValidElement(child)) return;
        if (isItemTextPart(child)) {
            found = child;
            return;
        }
        React.Children.forEach((child.props as { children?: React.ReactNode }).children, visit);
    };
    visit(node);
    return found;
}

/** An item's label text: its item-text part when it has one, otherwise all of its text. */
export function getItemText(children: React.ReactNode): string {
    const part = findItemTextPart(children);
    return getNodeText(part ? (part.props as { children?: React.ReactNode }).children : children);
}

export function getNodeText(node: React.ReactNode): string {
    if (typeof node === 'string' || typeof node === 'number') {
        return String(node);
    }

    if (Array.isArray(node)) {
        return node.map(getNodeText).join('');
    }

    if (React.isValidElement(node)) {
        return getNodeText((node.props as { children?: React.ReactNode }).children);
    }

    return '';
}

/**
 * Finds the display label of the item whose value matches by walking the static element tree (through Content, Portal,
 * Group, fragments, ...). Items live inside the lazily mounted list, so this lets the trigger show
 * the item label before the list has ever been opened. Items rendered by custom components cannot
 * be seen here; callers fall back to the raw value for those.
 */
export function findItemLabel(node: React.ReactNode, isMatch: (value: unknown) => boolean): string | null {
    let found: string | null = null;

    const visit = (child: React.ReactNode) => {
        if (found !== null) return;
        if (Array.isArray(child)) {
            child.forEach(visit);
            return;
        }
        if (!React.isValidElement(child)) return;

        const props = child.props as { value?: unknown; label?: unknown; children?: React.ReactNode };
        const isItem = Boolean((child.type as { [COMBOBOX_ITEM_PART]?: boolean })?.[COMBOBOX_ITEM_PART]);
        if (isItem && isMatch(props.value)) {
            const label = (typeof props.label === 'string' && props.label) || getItemText(props.children).trim();
            found = label || null;
            return;
        }
        React.Children.forEach(props.children, visit);
    };

    visit(node);
    return found;
}

/** Labels supplied up front, for items the element tree can't reveal (custom components, lazy lists). */
export type ComboboxItemsLabels = Record<string, string> | ReadonlyArray<{ value: any; label: string }>;

export function labelFromItems(items: ComboboxItemsLabels | undefined, key: string, keyOf: (value: unknown) => string): string | null {
    if (!items) return null;
    if (Array.isArray(items)) {
        return (items as ReadonlyArray<{ value: unknown; label: string }>).find((item) => keyOf(item.value) === key)?.label ?? null;
    }
    const label = (items as Record<string, string>)[key];
    return typeof label === 'string' ? label : null;
}
