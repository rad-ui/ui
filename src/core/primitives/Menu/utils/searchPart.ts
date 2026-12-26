import React from 'react';

/** Marks parts that a menu's content renders next to the `role="menu"` element, which may only own items. */
const MENU_SEARCH_PART = '__radMenuSearchPart' as const;
/** Marks the search input itself. */
const MENU_SEARCH_INPUT = '__radMenuSearchInput' as const;
/** Marks submenu roots: what's inside belongs to the submenu. */
const MENU_SUB_PART = '__radMenuSubPart' as const;

type Marker = typeof MENU_SEARCH_PART | typeof MENU_SEARCH_INPUT | typeof MENU_SUB_PART;

const mark = <T extends object>(component: T, ...markers: Marker[]): T => {
    markers.forEach((marker) => { (component as Record<string, unknown>)[marker] = true; });
    return component;
};
const hasMarker = (node: React.ReactNode, marker: Marker): boolean => React.isValidElement(node)
    && Boolean((node.type as unknown as Record<string, unknown> | undefined)?.[marker]);

export const markAsMenuSearchPart = <T extends object>(component: T) => mark(component, MENU_SEARCH_PART);
export const markAsMenuSearchInput = <T extends object>(component: T) => mark(component, MENU_SEARCH_PART, MENU_SEARCH_INPUT);
export const markAsMenuSub = <T extends object>(component: T) => mark(component, MENU_SUB_PART);

export const isMenuSearchPart = (node: React.ReactNode) => hasMarker(node, MENU_SEARCH_PART);

/** Whether a menu's element tree has a search input of its own, so its trigger can say so before it opens. */
export const containsMenuSearch = (node: React.ReactNode): boolean => {
    if (Array.isArray(node)) return node.some(containsMenuSearch);
    if (!React.isValidElement(node) || hasMarker(node, MENU_SUB_PART)) return false;
    if (hasMarker(node, MENU_SEARCH_INPUT)) return true;
    const { children } = node.props as { children?: React.ReactNode };
    return typeof children === 'object' && containsMenuSearch(children);
};
