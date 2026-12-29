/** The interactive elements ("widgets") inside a cell, found from the cell's own element. */

const ARROW_KEY_ROLES = new Set([
    'application', 'combobox', 'grid', 'listbox', 'menu', 'menubar', 'radiogroup', 'searchbox',
    'separator', 'slider', 'spinbutton', 'tablist', 'textbox', 'toolbar', 'tree', 'treegrid'
]);
const ARROWLESS_INPUTS = new Set(['button', 'checkbox', 'color', 'file', 'image', 'reset', 'submit']);

/** Whether the element uses arrow keys itself, so the grid must not take them. */
export const needsArrowKeys = (element: HTMLElement): boolean => {
    const role = element.getAttribute('role');
    if (role) return ARROW_KEY_ROLES.has(role);
    if (element.tagName === 'INPUT') return !ARROWLESS_INPUTS.has((element as HTMLInputElement).type);
    return element.tagName === 'SELECT' || element.tagName === 'TEXTAREA' ||
        element.tagName === 'AUDIO' || element.tagName === 'VIDEO' || element.isContentEditable === true;
};

const isInert = (element: Element) => (
    element.hasAttribute('hidden') || element.hasAttribute('inert') || element.getAttribute('aria-hidden') === 'true'
);

/**
 * Widgets in DOM order. `managed` holds the ones the grid already took out of the tab order;
 * an element its author gave `tabindex="-1"` isn't a widget.
 */
export const collectWidgets = (cell: HTMLElement, managed: WeakSet<Element>): HTMLElement[] => {
    if (!cell.firstElementChild) return [];
    const walker = cell.ownerDocument.createTreeWalker(cell, NodeFilter.SHOW_ELEMENT, {
        acceptNode: (node) => (isInert(node as Element) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const widgets: HTMLElement[] = [];
    while (walker.nextNode()) {
        const element = walker.currentNode as HTMLElement;
        if ((managed.has(element) || element.tabIndex >= 0) && !element.matches(':disabled')) widgets.push(element);
    }
    return widgets;
};

const INTERACTIVE_TAGS = new Set(['A', 'AUDIO', 'BUTTON', 'INPUT', 'LABEL', 'SELECT', 'SUMMARY', 'TEXTAREA', 'VIDEO']);

/** Whether a press on `target` belongs to something interactive inside `container`, not to the container. */
export const isInteractivePress = (target: EventTarget | null, container: Element, managed: WeakSet<Element>): boolean => {
    let node = target as Element | null;
    while (node && node !== container) {
        if (managed.has(node) || INTERACTIVE_TAGS.has(node.tagName) || (node as HTMLElement).isContentEditable) return true;
        node = node.parentElement;
    }
    return false;
};
