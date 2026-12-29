import type { ActiveIndexStore } from '~/core/utils/activeIndexStore';
import { createContext } from 'react';
import type { TransitionStatus } from '~/core/hooks/useTransitionStatus';
import { ValueChangeDetails } from '~/core/utils/changeDetails';
import type { ItemValues } from '../utils/itemValues';

export type ComboboxPrimitiveContextType = {
    isOpen: boolean,
    /** While open, lock page scroll and keep outside presses from reaching the page. */
    modal?: boolean,
    readOnly?: boolean,
    finalFocus?: import('~/core/utils/focusTarget').FinalFocus,
    setIsOpen: (open: boolean | ((previous: boolean) => boolean)) => void,
    handleSelect: (index: number | null, event?: Event) => void,
    refs: {
        reference: React.RefObject<any>;
        /** The trigger's element. `reference` is what the popup is positioned against, which `anchor` can change. */
        domReference: React.RefObject<Element | null>;
        floating: React.RefObject<any>;
        setReference: (node: any) => void;
        setFloating: (node: any) => void;
    };
    isPositioned: boolean;
    updatePosition: () => void;
    middlewareData: any;
    placedPlacement: string;
    floatingStyles: React.CSSProperties;
    floatingContext: any;
    getReferenceProps: (userProps?: any) => any;
    getFloatingProps: () => any;
    getItemProps: (userProps?: any) => any;
    /** The highlighted option. Read it with useActiveIndex / useIsActiveIndex, or `.get()` in handlers. */
    activeIndexStore: ActiveIndexStore;
    setActiveIndex: React.Dispatch<React.SetStateAction<number | null>>;
    selectedIndex: number | null;
    elementsRef: React.MutableRefObject<(HTMLElement | null)[]>;
    labelsRef: React.MutableRefObject<(string | null)[]>;
    displayLabelsRef: React.MutableRefObject<(string | null)[]>;
    valuesRef: React.MutableRefObject<(string | null)[]>;
    disabledIndices: number[];
    setDisabledIndices: React.Dispatch<React.SetStateAction<number[]>>;
    selectedLabel: string;
    /** Key of the selected value; `itemValues.valueOf` gives the value itself. */
    selectedValue: string;
    /** Maps between values of any type and the string keys used in this context. */
    itemValues: ItemValues;
    isTypingRef: React.RefObject<boolean>;
    selectedItemRef: React.MutableRefObject<HTMLElement | null>;
    virtualItemRef: React.RefObject<HTMLElement | null>;
    hasSearch: boolean;
    setHasSearch: React.Dispatch<React.SetStateAction<boolean>>;
    search: string;
    setSearch: (value: string, details?: ValueChangeDetails) => void;
    /** Clears the selection and the typed text, then focuses the trigger or input. */
    clearValue: (event?: Event) => void;
    hiddenIndices: number[];
    labelsVersion: number;
    bumpLabelsVersion: () => void;
    /** Per-root prefix that keeps option ids unique across instances. */
    idPrefix: string;
    disabled: boolean;
    /** Reading direction, applied to the (portaled) listbox content. */
    dir?: string;
    /** Whether several values can be selected. */
    multiple: boolean;
    /** Key of every selected value when `multiple`; empty otherwise. */
    selectedValues: string[];
    /** Labels for `selectedValues`, in the same order. */
    selectedLabels: string[];
    /** Deselects one value (multiple only), for chip remove buttons. False when it wasn't removed (cancelled, disabled or read-only). */
    removeValue: (value: string, event?: Event) => boolean;
    /** True when a text input is the anchor (Autocomplete): focus stays in it while open. */
    referenceIsInput: boolean;
    setReferenceIsInput: React.Dispatch<React.SetStateAction<boolean>>;
    /** True while open or running an exit animation. */
    transitionMounted: boolean;
    transitionStatus: TransitionStatus;
    /** Positioning set on Content (side, align, offsets). It wins over the Root's. */
    setContentPlacement: (placement: ComboboxContentPlacement | null) => void;
}

export type ComboboxContentPlacement = {
    side?: 'top' | 'right' | 'bottom' | 'left';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    alignOffset?: number;
};

export const ComboboxPrimitiveContext = createContext<ComboboxPrimitiveContextType>({} as ComboboxPrimitiveContextType);

/**
 * What an option needs, apart from the rest of the Root's context. The full context changes on
 * every arrow key (the floating and reference prop getters carry the highlighted option), and a
 * long list re-rendered every option each time.
 */
export type ComboboxItemContextType = Pick<ComboboxPrimitiveContextType, 'handleSelect' | 'isTypingRef' | 'getItemProps' | 'activeIndexStore' | 'selectedIndex' | 'selectedValue' | 'selectedItemRef' | 'hasSearch' | 'search' | 'hiddenIndices' | 'disabledIndices' | 'setDisabledIndices' | 'labelsRef' | 'displayLabelsRef' | 'valuesRef' | 'bumpLabelsVersion' | 'idPrefix' | 'multiple' | 'selectedValues' | 'itemValues'>;
export const ComboboxItemContext = createContext<ComboboxItemContextType | null>(null);

/** One item's own state, for parts rendered inside it (item indicators). */
export type ComboboxItemStateContextValue = {
    selected: boolean;
    active: boolean;
    disabled: boolean;
};

export const ComboboxItemStateContext = createContext<ComboboxItemStateContextValue | null>(null);
