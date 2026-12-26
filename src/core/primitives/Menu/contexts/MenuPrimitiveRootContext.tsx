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
}

const MenuPrimitiveRootPrimitiveContext = React.createContext<MenuPrimitiveRootPrimitiveContextProps|null>(null);

/**
 * What a menu item needs. The Root's full context changes on every arrow key (and isn't stable
 * across renders), which re-rendered every item; items read the highlight from the store instead.
 */
export type MenuItemContextProps = {
  getItemProps: (userProps?: any) => any;
  activeIndexStore: ActiveIndexStore;
};
export const MenuItemContext = React.createContext<MenuItemContextProps | null>(null);

export default MenuPrimitiveRootPrimitiveContext;
