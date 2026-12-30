'use client';

import React from 'react';
import type { ActiveIndexStore } from '~/core/utils/activeIndexStore';
import type { TransitionStatus } from '~/core/hooks/useTransitionStatus';
import type { Align, Side } from '~/core/utils/placement';
import type { DismissHandlers } from '~/core/utils/outsideInteraction';

/** Positioning a menu's Content asks its Root (or Sub) for. */
export type MenuContentPositioning = {
  side?: Side;
  align?: Align;
  sideOffset?: number;
  alignOffset?: number;
  collisionBoundary?: Element | null | Array<Element | null>;
  collisionPadding?: number;
  avoidCollisions?: boolean;
  sticky?: boolean;
  arrowPadding?: number;
};

export interface MenuPrimitiveRootPrimitiveContextProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  refs: {
    reference: React.MutableRefObject<any>;
    floating: React.MutableRefObject<HTMLElement | null>;
    domReference: React.MutableRefObject<Element | null>;
    setReference(node: any): void;
    setFloating(node: HTMLElement | null): void;
    setPositionReference(node: Element): void;
  };
  floatingStyles: React.CSSProperties;
  /** Where the menu ended up, after flipping. */
  resolvedPlacement?: string;
  maxHeight: number | undefined;
  getReferenceProps: (userProps?: any) => any;
  getFloatingProps: (userProps?: any) => any;
  getItemProps: (userProps?: any) => any;
  activeIndex: number | null;
  setActiveIndex: React.Dispatch<React.SetStateAction<number | null>>;
  listRef: React.MutableRefObject<any[]>;
  elementsRef: React.MutableRefObject<any[]>;
  labelsRef: React.MutableRefObject<any[]>;
  virtualItemRef: React.MutableRefObject<any>;
  nodeId: any;
  isNested: boolean;
  floatingContext: any;
  rtl: boolean;
  /** Reading direction, applied to the (portaled) menu content. */
  dir?: 'ltr' | 'rtl';
  /** Returns the top-level trigger of this menu tree (the sub trigger's root, for submenus). */
  getRootTrigger: () => Element | null;
  /** True while open or running an exit animation. */
  transitionMounted: boolean;
  transitionStatus: TransitionStatus;
  /** The top-level menu blocks the page while open. */
  modal?: boolean;
  /** Registers `Menu.Arrow`'s element so positioning can place it. */
  setArrowNode?: (node: SVGSVGElement | null) => void;
  /** Content reports its positioning props here. */
  setContentPositioning?: React.Dispatch<React.SetStateAction<MenuContentPositioning | null>>;
  /** Content's dismiss handlers, read when the menu is about to close. */
  contentHandlersRef?: React.MutableRefObject<DismissHandlers>;
  /** The menu has a search input, which keeps focus and points at the highlighted item. */
  hasSearch: boolean;
  setHasSearch: React.Dispatch<React.SetStateAction<boolean>>;
  searchRef: React.MutableRefObject<HTMLInputElement | null>;
  /** Hands the search input's text and matcher to the menu's items; null without a search input. */
  setFilter: (filter: MenuFilter | null) => void;
  /** The typed text, or '' without a search input. */
  query: string;
  /** Items that match the text. */
  matchCount: number;
  /** Id of the `role="menu"` element when it's inside a popup with a search input. */
  listId: string;
  /** Why the menu opened last. */
  openReasonRef: React.MutableRefObject<string | undefined>;
  /** For a submenu: the items of the menu its trigger is in. */
  parentItems: MenuItemContextProps | null;
}

export type MenuFilter = {
  query: string;
  matches: (text: string) => boolean;
  autoHighlight: boolean | 'always';
};

const MenuPrimitiveRootPrimitiveContext = React.createContext<MenuPrimitiveRootPrimitiveContextProps|null>(null);

/**
 * What a menu item needs. The Root's full context changes on every arrow key (and isn't stable
 * across renders), which re-rendered every item; items read the highlight from the store instead.
 */
export type MenuItemContextProps = {
  getItemProps: (userProps?: any) => any;
  activeIndexStore: ActiveIndexStore;
  hasSearch: boolean;
  /** The current search, or null when every item shows. */
  filter: MenuFilter | null;
  /** Call after an item showed, hid or moved, so the highlight and the match count follow. */
  onItemsChange: () => void;
};
export const MenuItemContext = React.createContext<MenuItemContextProps | null>(null);

export default MenuPrimitiveRootPrimitiveContext;
