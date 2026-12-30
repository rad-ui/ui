'use client';
import React, { useLayoutEffect } from 'react';
import Primitive from '../../Primitive';
import { ComboboxItemContext, ComboboxPrimitiveContext, type ComboboxContentPlacement } from '../contexts/ComboboxPrimitiveContext';
import { createActiveIndexStore } from '~/core/utils/activeIndexStore';
import useControllableState from '~/core/hooks/useControllableState';
import { useFormReset } from '~/core/hooks/useFormReset';
import Floater from '~/core/primitives/Floater';
import { findItemLabel, labelFromItems, ComboboxItemsLabels } from '../utils/itemLabels';
import { useRegisterDocumentOverlayOpen } from '~/core/hooks/useRegisterDocumentOverlayOpen';
import { Middleware, Placement, Strategy } from '@floating-ui/react';
import { useDirection } from '~/core/hooks/useDirection';
import { useTransitionStatus } from '~/core/hooks/useTransitionStatus';
import { anchorTracking, collisionMiddleware, CollisionAvoidance, FloatingAnchor, PositionMethod } from '~/core/utils/placement';
import { useFloatingAnchor, useStableAnchor } from '~/core/hooks/useFloatingAnchor';
import { createFilter } from '~/core/utils/filter';
import { FinalFocus, focusFinal } from '~/core/utils/focusTarget';
import { useItemValues } from '../utils/itemValues';
import { useListItems } from '../utils/listItems';
import { getGridIndex, GridCell } from '../utils/gridNavigation';
import { ComboboxFilteredItemsContext } from '../contexts/ComboboxFilteredItemsContext';
import { callOpenChange, createOpenChangeDetails, fromFloatingReason, OpenChangeDetails, OpenChangeReason } from '~/core/utils/openChangeDetails';
import { usePopupActions, PopupActions } from '~/core/hooks/usePopupActions';
import { stateData } from '~/core/utils/stateAttributes';
import { callWithDetails, createValueChangeDetails, ValueChangeDetails } from '~/core/utils/changeDetails';

const noop = () => {};

type Side = 'top' | 'right' | 'bottom' | 'left';
type Align = 'start' | 'center' | 'end';
type CollisionPadding = number | Partial<Record<Side, number>>;
type Boundary = Element | null;

export type ComboboxPrimitiveRootProps = {
    children?: React.ReactNode,
    /**
     * Render the `<div>` around the children (default). With `false` the Root renders no element of its
     * own, like Dialog.Root, so the parent's flex, grid and child selectors apply to the trigger itself.
     * `className`, `ref` and native props then have no element to go to.
     */
    wrapper?: boolean,
    className?: string,
    /**
     * Allow several selected values. `value` and `defaultValue` become arrays
     * and `onValueChange` receives an array; the listbox stays open on select.
     */
    multiple?: boolean,
    /** The selected value, or an array of values with `multiple`. */
    value?: string | string[],
    /** The initial value, or an array of values with `multiple`. */
    defaultValue?: string | string[],
    /**
     * Text for a value that isn't a string, used in the trigger, chips and filter. Not needed for
     * `{ value, label }` objects or when each item's text is enough.
     */
    itemToStringLabel?: (value: any) => string,
    /**
     * The string a value submits with a form. Values with the same string are the same option, so an
     * object doesn't have to be the same instance. Not needed for objects with a string or number
     * `value`; other objects default to their JSON.
     */
    itemToStringValue?: (value: any) => string,
    /** Tells whether an item's value is the selected one, when comparing their strings isn't enough. */
    isItemEqualToValue?: (itemValue: any, value: any) => boolean,
    /**
     * Called with the new value, or the array of values with `multiple`. The
     * parameter is typed so both `(value: string) => …` and
     * `(value: string[]) => …` handlers, and inline callbacks, type-check.
     * A two-parameter handler also gets details (`reason`, `event`, `cancel()`).
     */
    onValueChange?: (value: string & string[], details: ValueChangeDetails) => void,
    name?: string,
    align?: Align,
    alignOffset?: number,
    avoidCollisions?: boolean,
    collisionBoundary?: Boundary | Boundary[],
    collisionPadding?: CollisionPadding,
    constrainSize?: boolean,
    enableFlip?: boolean,
    enableShift?: boolean,
    hideWhenDetached?: boolean,
    matchReferenceWidth?: boolean,
    offsetValue?: number,
    onPlaced?: () => void,
    positioningStrategy?: Strategy,
    side?: Side,
    sideOffset?: number,
    /** Keep the list in view after the trigger scrolls away: `'always'` (or `true`), or `'partial'` (or `false`). */
    sticky?: 'partial' | 'always' | boolean,
    updatePositionStrategy?: 'optimized' | 'always',
    /** @deprecated Use `onOpenChange` and check `details.reason === 'outside-press'`. Called when a press outside closes it. */
    onClickOutside?: () => void;
    placement?: Placement
    /** Controlled open state. */
    open?: boolean;
    /** Initial open state (uncontrolled). */
    defaultOpen?: boolean;
    /** Called when the listbox opens or closes. */
    /** Called when the listbox opens or closes; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
    /** Disables the trigger so the listbox cannot be opened. */
    disabled?: boolean;
    /** Marks the field as required for native form validation. */
    required?: boolean;
    /** Controlled text of the search or autocomplete input. */
    inputValue?: string;
    /** Initial text of the search or autocomplete input. */
    defaultInputValue?: string;
    /** Called when the search or autocomplete input text changes. */
    onInputValueChange?: (value: string, details: ValueChangeDetails) => void;
    /**
     * Open the list over the trigger with the selected option lined up on it, like a native
     * select. Falls back to normal positioning when nothing is selected.
     */
    alignItemWithTrigger?: boolean;
    /**
     * Labels by value (or `{ value, label }` pairs), so the trigger shows the selected label before
     * the list has mounted, even when items are rendered inside your own components.
     * An array can also hold the option values themselves; `useFilteredItems` gives the ones that
     * match the typed text. In a `{ value, label }` entry, `value` is the option's value.
     */
    items?: ComboboxItemsLabels;
    /**
     * Render only the visible options, with a virtualizer of your choice. Needs `items`. Filtering,
     * typeahead, keys, labels and form values then work from `items`, so options that aren't rendered
     * behave like the others. Keep `items` the same array between renders. See `useFilteredItems`
     * and `useScrollToHighlighted`. `alignItemWithTrigger` has no effect here.
     */
    virtualized?: boolean;
    /** With `virtualized`: which entries of `items` can't be picked. Defaults to `{ value, label, disabled }` entries' own `disabled`. */
    isItemDisabled?: (item: any) => boolean;
    /**
     * Show the list in the page instead of a popup: it's always open, and selecting keeps it so.
     * Render the search input and `Content` without a trigger or `Portal`.
     */
    inline?: boolean;
    /** Lay options out in rows and columns: the list becomes a `grid`, and all four arrow keys move through it. Wrap options in `Row`. */
    grid?: boolean;
    /** With `grid`: how many options a row holds. Needed when `virtualized`; otherwise the rows are read from the `Row` parts. */
    columns?: number;
    /** Called after the open or close animations finish (at once when there are none). */
    onOpenChangeComplete?: (open: boolean) => void;
    /** Ref with `close()`, to close the popup from code (reason `'imperative-action'`). */
    actionsRef?: React.Ref<PopupActions>;
    /** While open, lock page scroll and keep outside presses from reaching the page (they only close the list). */
    modal?: boolean;
    /** Position against this element, virtual element, ref or function instead of the trigger. */
    anchor?: FloatingAnchor;
    /** CSS position of the list. Same as `positioningStrategy`. Defaults to `'fixed'`. */
    positionMethod?: PositionMethod;
    /** Per-axis collision handling (flip, shift or none). Takes over from the default flip + shift. */
    collisionAvoidance?: CollisionAvoidance;
    /** Don't re-position when the trigger's layout shifts; scroll and resize still update it. */
    disableAnchorTracking?: boolean;
    /** Show the value but don't let it change: the list doesn't open and keys don't select. */
    readOnly?: boolean;
    /** `id` of a `<form>` elsewhere in the page that the value submits with. */
    form?: string;
    /** Ref to the hidden form control that holds the value. */
    inputRef?: React.Ref<HTMLSelectElement>;
    /** Highlight options as the pointer moves over them. Defaults to true. */
    highlightItemOnHover?: boolean;
    /** Called when the highlighted option changes, with its value (or `undefined`) and index. */
    onItemHighlighted?: (value: any, details: { index: number | null }) => void;
    /** Arrow keys wrap from the last option to the first and back. */
    loop?: boolean;
    /**
     * Decides whether an option shows for the typed text. Gets the option's label and the text.
     * Defaults to a case- and accent-insensitive "contains". `null` turns filtering off.
     */
    filter?: ((label: string, query: string) => boolean) | null;
    /** Show at most this many matching options. */
    limit?: number;
    /** Locale for the default filter's case folding. */
    locale?: Intl.LocalesArgument;
    /** Where focus goes when the list closes: the trigger (default), `false` nowhere, a ref, or a function. */
    finalFocus?: FinalFocus;
    /** `autocomplete` for the hidden form control, so browsers can autofill the value. */
    autoComplete?: string;
};

const EMPTY_VALUES: string[] = [];
const EMPTY_INDICES: number[] = [];

function getPlacement(side: Side, align: Align): Placement {
    return align === 'center' ? side : `${side}-${align}` as Placement;
}

const ComboboxPrimitiveRoot = React.forwardRef<
    React.ElementRef<typeof Primitive.div>,
    ComboboxPrimitiveRootProps & React.ComponentPropsWithoutRef<typeof Primitive.div>
>(({
    children,
    wrapper = true,
    className,
    value,
    name,
    defaultValue,
    onValueChange,
    itemToStringLabel,
    itemToStringValue,
    isItemEqualToValue,
    multiple = false,
    onClickOutside = () => {},
    align = 'start',
    alignOffset = 0,
    avoidCollisions = true,
    collisionBoundary = null,
    collisionPadding = 8,
    constrainSize = true,
    enableFlip = true,
    enableShift = true,
    hideWhenDetached = false,
    matchReferenceWidth = false,
    offsetValue,
    onPlaced,
    placement,
    positioningStrategy = 'fixed',
    side = 'bottom',
    sideOffset,
    sticky = 'partial',
    updatePositionStrategy = 'optimized',
    open,
    defaultOpen = false,
    onOpenChange,
    disabled = false,
    required = false,
    inputValue,
    defaultInputValue = '',
    onInputValueChange,
    alignItemWithTrigger = false,
    items,
    virtualized = false,
    isItemDisabled,
    inline = false,
    grid = false,
    columns,
    onOpenChangeComplete,
    modal = false,
    anchor,
    positionMethod,
    collisionAvoidance,
    disableAnchorTracking = false,
    readOnly = false,
    form,
    inputRef,
    highlightItemOnHover = true,
    onItemHighlighted,
    loop = false,
    filter,
    limit,
    locale,
    actionsRef,
    finalFocus,
    autoComplete,
    ...props
}, forwardedRef) => {
    // `dir` stays on the root element (it's in props) and is also passed to the
    // portaled content, which does not inherit direction from this tree.
    const dir = useDirection(props.dir);
    const [isOpenState, setOpenState] = useControllableState<boolean>(open, defaultOpen, noop);
    // onOpenChange is called here with details; the state hook only stores the value.
    const finalFocusRef = React.useRef(finalFocus);
    finalFocusRef.current = finalFocus;
    const onOpenChangeRef = React.useRef(onOpenChange);
    onOpenChangeRef.current = onOpenChange;
    const isOpenRef = React.useRef(Boolean(isOpenState));
    isOpenRef.current = Boolean(isOpenState);
    const setIsOpen = React.useCallback((nextOpenOrUpdater: boolean | ((previous: boolean) => boolean), reason: OpenChangeReason = 'none', event?: Event) => {
        if (inline) return false;
        const nextOpen = typeof nextOpenOrUpdater === 'function' ? nextOpenOrUpdater(isOpenRef.current) : nextOpenOrUpdater;
        const details = createOpenChangeDetails(reason, event);
        callOpenChange(onOpenChangeRef.current, nextOpen, details);
        if (details.isCanceled) return false;
        setOpenState(nextOpen);
        return true;
    }, [setOpenState, inline]);
    usePopupActions(actionsRef, () => setIsOpen(false, 'imperative-action'));

    // An inline list is always open.
    const isOpen = inline || (Boolean(isOpenState) && !disabled && !readOnly);
    const idPrefix = React.useId();
    useRegisterDocumentOverlayOpen(isOpen && !inline);
    // Everything below works on string keys; values cross over only here and in callbacks.
    const itemValues = useItemValues({ itemToStringLabel, itemToStringValue, isItemEqualToValue });
    const { keyOf, valueOf } = itemValues;
    const toKeys = (values: unknown) => (Array.isArray(values) ? values.map(keyOf) : EMPTY_VALUES);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyOf never changes
    const controlledKeys = React.useMemo(() => (multiple && value !== undefined ? toKeys(value) : undefined), [multiple, value]);
    const defaultKeysRef = React.useRef(multiple ? toKeys(defaultValue) : keyOf(defaultValue));

    // With values that aren't strings, "nothing selected" is null rather than ''.
    const emptyValueRef = React.useRef<'' | null>('');
    const isStringValue = (entry: unknown) => entry === undefined || typeof entry === 'string';
    if (!multiple && !(isStringValue(value) && isStringValue(defaultValue))) emptyValueRef.current = null;
    // Stable callbacks: `handleSelect` depends on them, and a new one re-renders every option.
    const onValueChangeRef = React.useRef(onValueChange as ((value: unknown, details: ValueChangeDetails) => void) | undefined);
    onValueChangeRef.current = onValueChange as typeof onValueChangeRef.current;
    const reportValue = React.useCallback((key: string, details: ValueChangeDetails) => {
        const next = key === '' ? emptyValueRef.current : valueOf(key);
        if (typeof next !== 'string') emptyValueRef.current = null;
        callWithDetails(onValueChangeRef.current, next, details);
    }, [valueOf]);
    const reportValues = React.useCallback((keys: string[], details: ValueChangeDetails) => {
        callWithDetails(onValueChangeRef.current, keys.map(valueOf), details);
    }, [valueOf]);

    // Both states always exist (hooks can't be conditional); `multiple` picks one.
    const [singleValue, setSingleValue] = useControllableState<string>(
        multiple || value === undefined ? undefined : keyOf(value),
        multiple ? '' : defaultKeysRef.current as string,
        multiple || !onValueChange ? undefined : reportValue
    );
    const [multipleValue, setMultipleValue] = useControllableState<string[]>(
        controlledKeys,
        multiple ? defaultKeysRef.current as string[] : EMPTY_VALUES,
        multiple && onValueChange ? reportValues : undefined
    );
    const selectedValues = multiple ? multipleValue ?? EMPTY_VALUES : EMPTY_VALUES;
    // Single-value code paths (label lookup, scroll-into-view) follow the latest pick.
    const selectedValue = multiple ? selectedValues[selectedValues.length - 1] ?? '' : singleValue;
    const setSelectedValue = setSingleValue;
    const [searchState, setSearchState] = useControllableState<string>(inputValue, defaultInputValue, onInputValueChange);
    const search = searchState ?? '';

    const filterRef = React.useRef(filter);
    filterRef.current = filter;
    const defaultFilter = React.useMemo(() => createFilter({ locale }).contains, [locale]);

    // The options as data. When virtualized, everything below reads them from here instead of from
    // the rendered options, which are only the few in view.
    const listItems = useListItems({
        items,
        itemValues,
        isItemDisabled,
        search,
        matches: filter === null ? null : filter ?? defaultFilter,
        limit,
        selectedKeys: multiple ? selectedValues : singleValue ? [singleValue] : EMPTY_VALUES
    });
    const virtualItems = virtualized ? listItems : null;
    const isMissingItems = virtualized && !listItems;
    React.useEffect(() => {
        if (isMissingItems) console.error('A virtualized list needs `items`: an array of its options.');
    }, [isMissingItems]);

    /** A label known without the item being mounted: the value's own, one from `items`, or the item's text in the element tree. */
    const findStaticLabel = (key: string) => (virtualItems
        ? virtualItems.labelByKey.get(key) ?? itemValues.labelOf(key)
        : findUnmountedLabel(key));
    const findUnmountedLabel = (key: string) => itemValues.labelOf(key)
        ?? labelFromItems(items, key, keyOf)
        ?? findItemLabel(children, (entry) => keyOf(entry) === key);
    // Resolve the label from the element tree so the trigger shows it before the list ever mounts.
    const [selectedLabel, setSelectedLabel] = React.useState(() => (
        selectedValue ? findStaticLabel(selectedValue) ?? selectedValue : selectedValue
    ));

    const selectedItemRef = React.useRef<any>(null);
    const elementsRef = React.useRef<(HTMLElement | null)[]>([]);
    const labelsRef = React.useRef<(string | null)[]>([]);
    const displayLabelsRef = React.useRef<(string | null)[]>([]);
    const valuesRef = React.useRef<(string | null)[]>([]);
    const displayLabelsByValueRef = React.useRef<Record<string, string>>({});
    const [disabledIndices, setDisabledIndices] = React.useState<number[]>([]);
    const isTypingRef = React.useRef(false);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const virtualItemRef = React.useRef<HTMLElement | null>(null);
    const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
    // Options read the highlight from this store, so moving it re-renders two options, not all.
    const [activeIndexStore] = React.useState(createActiveIndexStore);
    useLayoutEffect(() => {
        activeIndexStore.set(activeIndex);
    }, [activeIndexStore, activeIndex]);
    const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);
    const [hasSearch, setHasSearch] = React.useState(false);
    // Stable identity: the search part resets the text from an effect keyed on this setter.
    const setSearchStateRef = React.useRef(setSearchState);
    setSearchStateRef.current = setSearchState;
    const setSearch = React.useCallback((next: string, details?: ValueChangeDetails) => {
        pointerIndexRef.current = null;
        return setSearchStateRef.current(next, details);
    }, []);
    // An autocomplete input is the anchor itself: focus stays in it and clicks don't toggle.
    const [referenceIsInput, setReferenceIsInput] = React.useState(false);
    const [labelsVersion, bumpLabelsVersion] = React.useReducer((current) => current + 1, 0);

    const hiddenIndices = React.useMemo(() => {
        // Filtered as data already: every position in the list is an option that matches.
        if (virtualized) return EMPTY_INDICES;
        const matches = filterRef.current === null ? () => true : (filterRef.current ?? defaultFilter);
        const filtered: number[] = [];
        let shown = 0;
        for (let i = 0; i < labelsRef.current.length; i++) {
            const label = labelsRef.current[i];
            const visible = !search || !label || matches(label, search);
            if (visible && (limit === undefined || limit < 0 || shown < limit)) {
                shown += 1;
            } else {
                filtered.push(i);
            }
        }
        return filtered;
    }, [search, labelsVersion, defaultFilter, limit, virtualized]);

    const totalDisabledIndices = React.useMemo(() => {
        const set = new Set([...disabledIndices, ...hiddenIndices]);
        return Array.from(set).sort((a, b) => a - b);
    }, [disabledIndices, hiddenIndices]);
    const isUnavailable = React.useCallback((index: number) => (
        Boolean(virtualItems?.isDisabled(index)) || totalDisabledIndices.includes(index)
    ), [virtualItems, totalDisabledIndices]);
    const getFirstAvailableIndex = React.useCallback(() => {
        if (virtualItems) return virtualItems.firstEnabled;
        const unavailable = new Set(totalDisabledIndices);
        const index = elementsRef.current.findIndex((element, position) => element != null && !unavailable.has(position));
        return index === -1 ? null : index;
    }, [virtualItems, totalDisabledIndices]);

    // Bumped when a virtualized option mounts or unmounts, for whoever points at the highlighted one.
    const [mountedItemsStore] = React.useState(createActiveIndexStore);
    // The lists that navigation, typeahead and selection read cover options that aren't rendered.
    useLayoutEffect(() => {
        if (!virtualItems) return;
        labelsRef.current = virtualItems.labels;
        displayLabelsRef.current = virtualItems.labels;
        valuesRef.current = virtualItems.keys;
        elementsRef.current.length = virtualItems.count;
    }, [virtualItems]);

    // Detect a parent <form> after mount; reading `rootRef.current` during render is always null on
    // the first pass and would leave the hidden form control unrendered until some unrelated update.
    const [isFormChild, setIsFormChild] = React.useState(false);
    React.useEffect(() => {
        const element = rootRef.current ?? (refs.reference.current as HTMLElement | null);
        setIsFormChild(Boolean(element?.closest('form')));
    }, []);
    const nativeSelectRef = React.useRef<HTMLSelectElement>(null);
    const mergedSelectRef = Floater.useMergeRefs([nativeSelectRef, inputRef]);
    // Return to the default value when the owning form resets, like the native select it mirrors.
    const [resetCount, countReset] = React.useReducer((count: number) => count + 1, 0);
    useFormReset(() => nativeSelectRef.current?.form, () => {
        countReset();
        if (multiple) setMultipleValue(defaultKeysRef.current as string[], createValueChangeDetails('form-reset'));
        else setSelectedValue(defaultKeysRef.current as string, createValueChangeDetails('form-reset'));
    }, [isFormChild, name, setSelectedValue, setMultipleValue, multiple]);
    // The browser reset the select itself. When the change was cancelled, put it back.
    useLayoutEffect(() => {
        if (!resetCount || !nativeSelectRef.current) return;
        const selected = multiple ? selectedValues : [selectedValue];
        Array.from(nativeSelectRef.current.options).forEach((option) => { option.selected = selected.includes(option.value); });
        // eslint-disable-next-line react-hooks/exhaustive-deps -- only after a reset
    }, [resetCount]);

    // Positioning may be set on Content too (like Popover and Tooltip); there it wins over the Root's.
    const [contentPlacement, setContentPlacement] = React.useState<ComboboxContentPlacement | null>(null);
    const contentSetsPlacement = contentPlacement?.side !== undefined || contentPlacement?.align !== undefined;
    const resolvedPlacement = contentSetsPlacement
        ? getPlacement(contentPlacement?.side ?? side, contentPlacement?.align ?? align)
        : placement ?? getPlacement(side, align);
    const mainAxisOffset = contentPlacement?.sideOffset ?? sideOffset ?? offsetValue ?? 0;
    const resolvedAlignOffset = contentPlacement?.alignOffset ?? alignOffset;
    const boundary = React.useMemo(() => (
        Array.isArray(collisionBoundary) ? collisionBoundary : [collisionBoundary]
    ), [collisionBoundary]);
    const detectOverflowOptions = React.useMemo(() => {
        const filteredBoundary = boundary.filter((item): item is Element => item != null);

        return {
            padding: collisionPadding,
            boundary: filteredBoundary,
            altBoundary: filteredBoundary.length > 0
        };
    }, [boundary, collisionPadding]);

    // With alignItemWithTrigger: the selected option's centre, measured from the list's top
    // edge once on open. Positioning then puts that point on the trigger's centre.
    const alignedItemCenterRef = React.useRef<number | null>(null);
    const itemAligned = alignItemWithTrigger && !virtualized && !inline && !multiple && !referenceIsInput && Boolean(selectedValue);

    const collisionKey = collisionAvoidance ? `${collisionAvoidance.side}|${collisionAvoidance.align}|${collisionAvoidance.fallbackAxisSide}` : '';
    const middleware = React.useMemo(() => {
        // Part of the page, not positioned against anything.
        if (inline) return [];
        if (itemAligned) {
            // The list overlaps the trigger, so there's no side to offset from or flip to;
            // shift keeps it inside the viewport.
            const alignedMiddleware: Array<Middleware | false> = [
                {
                    name: 'alignItemWithTrigger',
                    fn: ({ rects, y }) => {
                        const itemCenter = alignedItemCenterRef.current;
                        if (itemCenter === null) return {};
                        return { y: rects.reference.y + rects.reference.height / 2 - itemCenter, data: { previousY: y } };
                    }
                },
                // For a bottom placement, mainAxis is horizontal and crossAxis vertical: clamp both.
                avoidCollisions && Floater.shift({
                    mainAxis: true,
                    crossAxis: true,
                    ...detectOverflowOptions
                }),
                constrainSize && Floater.size({
                    ...detectOverflowOptions,
                    apply: ({ elements, rects }) => {
                        const floatingStyle = elements.floating.style;
                        // Over the trigger, the list may use the viewport's height minus the padding.
                        const padding = typeof collisionPadding === 'number' ? collisionPadding * 2 : (collisionPadding.top ?? 0) + (collisionPadding.bottom ?? 0);
                        const viewportHeight = elements.floating.ownerDocument.documentElement.clientHeight;
                        floatingStyle.setProperty('--rad-ui-floating-available-height', `${Math.max(0, viewportHeight - padding)}px`);
                        floatingStyle.setProperty('--rad-ui-floating-reference-width', `${rects.reference.width}px`);
                        floatingStyle.setProperty('--rad-ui-floating-reference-height', `${rects.reference.height}px`);
                        if (matchReferenceWidth) floatingStyle.width = `${rects.reference.width}px`;
                    }
                })
            ];
            return alignedMiddleware.filter(Boolean) as Middleware[];
        }

        const configuredMiddleware: Array<Middleware | false> = [
            Floater.offset({
                mainAxis: mainAxisOffset,
                alignmentAxis: resolvedAlignOffset
            }),
            ...(collisionAvoidance
                ? collisionMiddleware({
                    avoidCollisions,
                    collisionAvoidance,
                    padding: detectOverflowOptions.padding,
                    boundary: detectOverflowOptions.boundary,
                    sticky: sticky === 'always' || sticky === true,
                    aligned: resolvedPlacement.includes('-')
                })
                : []),
            !collisionAvoidance && avoidCollisions && enableShift && Floater.shift({
                mainAxis: true,
                crossAxis: false,
                limiter: sticky === 'always' || sticky === true ? undefined : Floater.limitShift(),
                ...detectOverflowOptions
            }),
            !collisionAvoidance && avoidCollisions && enableFlip && Floater.flip(detectOverflowOptions),
            constrainSize && Floater.size({
                ...detectOverflowOptions,
                apply: ({ elements, rects, availableWidth, availableHeight }) => {
                    const floatingStyle = elements.floating.style;
                    floatingStyle.setProperty('--rad-ui-floating-available-width', `${Math.max(0, availableWidth)}px`);
                    floatingStyle.setProperty('--rad-ui-floating-available-height', `${Math.max(0, availableHeight)}px`);
                    floatingStyle.setProperty('--rad-ui-floating-reference-width', `${rects.reference.width}px`);
                    floatingStyle.setProperty('--rad-ui-floating-reference-height', `${rects.reference.height}px`);

                    if (matchReferenceWidth) {
                        floatingStyle.width = `${rects.reference.width}px`;
                    } else {
                        floatingStyle.removeProperty('width');
                    }
                }
            }),
            hideWhenDetached && Floater.hide({
                strategy: 'referenceHidden',
                ...detectOverflowOptions
            })
        ];

        return configuredMiddleware.filter(Boolean) as Middleware[];
    }, [
        resolvedAlignOffset,
        avoidCollisions,
        constrainSize,
        detectOverflowOptions,
        enableFlip,
        enableShift,
        hideWhenDetached,
        mainAxisOffset,
        matchReferenceWidth,
        sticky,
        itemAligned,
        collisionPadding,
        collisionKey,
        resolvedPlacement,
        inline
    ]);

    const {
        refs,
        floatingStyles,
        context: floatingContext,
        isPositioned,
        middlewareData,
        update,
        placement: placedPlacement
    } = Floater.useFloating({
        middleware,
        open: isOpen,
        onOpenChange: (nextOpen: boolean, event?: Event, reason?: string) => {
            if ((disabled || readOnly) && nextOpen) return;
            const applied = setIsOpen(nextOpen, fromFloatingReason(reason), event);
            if (applied && !nextOpen && reason === 'outside-press') onClickOutside();
            // Escape closes the list: put focus back on the trigger now, rather than waiting for the
            // focus manager's queued return (which can lag a frame or more, and leaves force-mounted
            // content holding focus meanwhile). Only when focus is inside the list, so a dismiss
            // from elsewhere never steals focus.
            if (applied && !nextOpen && reason === 'escape-key') {
                const floating = refs.floating.current;
                const active = floating?.ownerDocument.activeElement;
                if (floating && active && floating.contains(active)) {
                    focusFinal(finalFocusRef.current, refs.reference.current as HTMLElement | null);
                }
            }
        },
        placement: resolvedPlacement,
        strategy: positionMethod ?? positioningStrategy,
        whileElementsMounted: inline ? undefined : (reference, floating, updatePosition) => (disableAnchorTracking
            ? anchorTracking(true)(reference, floating, updatePosition)
            : Floater.autoUpdate(
                reference,
                floating,
                updatePosition,
                { animationFrame: updatePositionStrategy === 'always' }
            ))
    });
    useFloatingAnchor(useStableAnchor(anchor), refs.setPositionReference, isOpen && !inline);

    useLayoutEffect(() => {
        if (isPositioned && !inline) {
            onPlaced?.();
        }
    }, [isPositioned, onPlaced, inline]);

    // On open, centre the selected option in the list and remember where its centre sits,
    // so the positioning above can put it on the trigger.
    useLayoutEffect(() => {
        if (!isOpen || !itemAligned) {
            alignedItemCenterRef.current = null;
            return;
        }
        if (alignedItemCenterRef.current !== null) return;
        const floating = refs.floating.current;
        // Items attach their elements during commit, before values register in effects.
        const item = elementsRef.current.find((element) => element?.getAttribute('data-value') === selectedValue)
            ?? elementsRef.current[valuesRef.current.indexOf(selectedValue)];
        if (!floating || !item) return;
        const floatingRect = floating.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const itemOffset = itemRect.top - floatingRect.top + floating.scrollTop;
        const maxScroll = Math.max(0, floating.scrollHeight - floating.clientHeight);
        floating.scrollTop = Math.min(maxScroll, Math.max(0, itemOffset - (floating.clientHeight - itemRect.height) / 2));
        alignedItemCenterRef.current = itemOffset - floating.scrollTop + itemRect.height / 2;
        update();
    }, [isOpen, itemAligned, selectedValue, refs, update, labelsVersion]);

    const click = Floater.useClick(floatingContext, { enabled: !referenceIsInput && !inline });
    const dismiss = Floater.useDismiss(floatingContext, { enabled: !inline });
    const role = Floater.useRole(floatingContext, {
        role: grid ? 'grid' : 'listbox'
    });

    function handleTypeaheadMatch(index: number | null) {
        if (index === null || isUnavailable(index)) return;
        if (isOpen) {
            pointerIndexRef.current = null;
            setActiveIndex(index);
        } else if (!multiple && !readOnly) {
            // Typing on a closed multi-select would toggle values unseen, so it only selects for single.
            handleSelect(index);
        }
    }

    const handleSelect = React.useCallback(
        (index: number | null, event?: Event) => {
            if (index === null || isUnavailable(index) || disabled || readOnly) return;
            const details = createValueChangeDetails('item-press', event);
            if (multiple) {
                // Toggle and stay open so several values can be picked in a row.
                const item = elementsRef.current[index];
                const value = item?.getAttribute('data-value') || valuesRef.current[index];
                if (!value) return;
                const label = itemValues.labelOf(value) || item?.getAttribute('data-label') || displayLabelsRef.current[index] || labelsRef.current[index];
                if (label) displayLabelsByValueRef.current[value] = label;
                setSelectedIndex(index);
                setMultipleValue((current) => {
                    const values = current ?? EMPTY_VALUES;
                    return values.includes(value) ? values.filter((entry) => entry !== value) : [...values, value];
                }, details);
                return;
            }
            if (!inline) {
                setIsOpen(false, 'item-press', event);
                focusFinal(finalFocusRef.current, refs.reference.current as HTMLElement | null);
            }
            const item = elementsRef.current[index];
            const value = item?.getAttribute('data-value') || valuesRef.current[index];
            const label = (value && itemValues.labelOf(value)) || item?.getAttribute('data-label') || displayLabelsRef.current[index] || labelsRef.current[index];
            if (value) {
                // Cancelled: the trigger keeps showing the option it had.
                if (!setSelectedValue(value, details)) return;
                if (label) displayLabelsByValueRef.current[value] = label;
            }
            setSelectedIndex(index);
            if (label) setSelectedLabel(label);
        },
        [isUnavailable, disabled, readOnly, inline, refs, setSelectedValue, setIsOpen, multiple, setMultipleValue, itemValues]
    );

    // A new object for the same option can bring a new label.
    const valueLabel = itemValues.labelOf(selectedValue);
    const valueLabels = selectedValues.map((entry) => itemValues.labelOf(entry)).join('\n');

    // Labels for every selected value, for the trigger and chips.
    const selectedLabels = React.useMemo(() => selectedValues.map((entry) => {
        if (virtualItems) return findStaticLabel(entry) || displayLabelsByValueRef.current[entry] || entry;
        const index = valuesRef.current.findIndex((itemValue) => itemValue === entry);
        return itemValues.labelOf(entry)
            || (index !== -1 ? elementsRef.current[index]?.getAttribute('data-label') || displayLabelsRef.current[index] || labelsRef.current[index] : null)
            || displayLabelsByValueRef.current[entry]
            || findStaticLabel(entry)
            || entry;
    }), [selectedValues, valueLabels, labelsVersion, virtualItems ? null : children, items]);

    const removeValue = React.useCallback((entry: string, event?: Event) => {
        if (disabled || readOnly) return false;
        return setMultipleValue((current) => (current ?? EMPTY_VALUES).filter((item) => item !== entry), createValueChangeDetails('chip-remove-press', event));
    }, [setMultipleValue, disabled, readOnly]);

    useLayoutEffect(() => {
        if (virtualItems) {
            const label = findStaticLabel(selectedValue) || displayLabelsByValueRef.current[selectedValue] || selectedValue;
            if (selectedValue) displayLabelsByValueRef.current[selectedValue] = label;
            setSelectedLabel(label);
            return;
        }
        const valueIndex = valuesRef.current.findIndex(itemValue => itemValue === selectedValue);

        if (valueIndex === -1) {
            setSelectedIndex(null);
            setSelectedLabel(
                displayLabelsByValueRef.current[selectedValue]
                || (selectedValue ? findStaticLabel(selectedValue) : null)
                || selectedValue
            );
            return;
        }

        setSelectedIndex(valueIndex);
        const label = itemValues.labelOf(selectedValue) || elementsRef.current[valueIndex]?.getAttribute('data-label') || displayLabelsRef.current[valueIndex] || labelsRef.current[valueIndex] || selectedValue;
        displayLabelsByValueRef.current[selectedValue] = label;
        setSelectedLabel(label);
    }, [labelsVersion, selectedValue, valueLabel, virtualItems ? null : children, items]);

    // When virtualized, the selected option's position moves as the list is filtered. Navigation
    // starts from it on open and would jump back to it each time it moved, so it's held while open.
    const virtualSelectedIndex = virtualItems ? virtualItems.indexByKey.get(selectedValue) ?? null : null;
    const heldSelectedIndexRef = React.useRef<number | null>(virtualSelectedIndex);
    if (!isOpen) heldSelectedIndexRef.current = virtualSelectedIndex;
    const navigationSelectedIndex = virtualItems ? heldSelectedIndexRef.current : selectedIndex;

    // The option the pointer highlighted last, which must not scroll under it.
    const pointerIndexRef = React.useRef<number | null>(null);
    const isPointerMoveRef = React.useRef(false);
    if (!isOpen) pointerIndexRef.current = null;
    const onItemHighlightedRef = React.useRef(onItemHighlighted);
    onItemHighlightedRef.current = onItemHighlighted;
    const handleNavigate = React.useCallback((index: number | null) => {
        pointerIndexRef.current = isPointerMoveRef.current ? index : null;
        setActiveIndex(index);
        const highlighted = index == null
            ? undefined
            : valuesRef.current[index] ?? elementsRef.current[index]?.getAttribute('data-value') ?? undefined;
        onItemHighlightedRef.current?.(highlighted === undefined ? undefined : valueOf(highlighted), { index });
    }, [valueOf]);

    // The highlighted option keeps focus only while it's rendered, and an inline list without a
    // search input is a single tab stop; both keep focus in one place and point at the option.
    const usesVirtualFocus = hasSearch || virtualized || inline;

    const listNav = Floater.useListNavigation(floatingContext, {
        listRef: elementsRef,
        activeIndex,
        selectedIndex: navigationSelectedIndex,
        onNavigate: handleNavigate,
        loop,
        focusItemOnHover: highlightItemOnHover,
        virtual: usesVirtualFocus,
        virtualItemRef,
        // An inline list is open from the start; highlighting its selected option would scroll the page.
        focusItemOnOpen: inline ? false : 'auto',
        disabledIndices: virtualItems ? isUnavailable : totalDisabledIndices
    });

    // Rows as rendered (or by `columns`), without options that are filtered out or disabled.
    const rowIdsRef = React.useRef<(string | undefined)[]>([]);
    const getGridRows = () => {
        const rows: GridCell[][] = [];
        const count = virtualItems ? virtualItems.count : elementsRef.current.length;
        const hidden = new Set(hiddenIndices);
        let shown = 0;
        let column = 0;
        let previousRow: string | number | undefined;
        for (let index = 0; index < count; index++) {
            if (hidden.has(index) || (!virtualItems && !elementsRef.current[index])) continue;
            const row = columns ? Math.floor(shown / columns) : rowIdsRef.current[index];
            shown += 1;
            if (row === undefined || row !== previousRow) {
                rows.push([]);
                column = 0;
            }
            previousRow = row;
            if (!isUnavailable(index)) rows[rows.length - 1].push({ index, column });
            column += 1;
        }
        return rows.filter((row) => row.length > 0);
    };
    const gridKeyDownRef = React.useRef<(event: React.KeyboardEvent) => boolean>(() => false);
    gridKeyDownRef.current = (event) => {
        if (!grid || !isOpen || event.defaultPrevented || event.nativeEvent.isComposing) return false;
        if (event.shiftKey || event.altKey || event.metaKey) return false;
        const isBoundaryKey = event.key === 'Home' || event.key === 'End';
        if (event.ctrlKey && !isBoundaryKey) return false;
        // Keys that would move the caret of a text input that anchors the list stay with it.
        if (isBoundaryKey && referenceIsInput) return false;
        const isHorizontalKey = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
        if (isHorizontalKey && hasSearch && activeIndex === null) return false;
        const next = getGridIndex({ key: event.key, ctrlKey: event.ctrlKey, rtl: dir === 'rtl', loop, current: activeIndex, rows: getGridRows() });
        if (next === null) return false;
        event.preventDefault();
        // The popup around the input runs Floating UI's one-dimensional navigation for the same key.
        event.stopPropagation();
        handleNavigate(next);
        elementsRef.current[next]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        return true;
    };
    const handleGridKeyDown = React.useCallback((event: React.KeyboardEvent) => gridKeyDownRef.current(event), []);

    const typeahead = Floater.useTypeahead(floatingContext, {
        listRef: labelsRef,
        activeIndex,
        selectedIndex: virtualItems ? virtualSelectedIndex : selectedIndex,
        enabled: !hasSearch,
        onMatch: handleTypeaheadMatch,
        onTypingChange(isTyping) {
            isTypingRef.current = isTyping;
        }
    });

    // Merge all the interactions into prop getters
    const { getReferenceProps, getFloatingProps, getItemProps } = Floater.useInteractions([
        click,
        dismiss,
        role,
        listNav,
        typeahead
    ]);

    const transition = useTransitionStatus(isOpen, () => refs.floating.current, onOpenChangeComplete);
    const clearValue = React.useCallback((event?: Event) => {
        const details = () => createValueChangeDetails('clear-press', event);
        if (multiple) setMultipleValue(EMPTY_VALUES, details());
        setSelectedValue('', details());
        setSearch('', details());
        (refs.reference.current as HTMLElement | null)?.focus();
    }, [setSelectedValue, setSearch, refs, multiple, setMultipleValue]);

    const values = React.useMemo(() => ({
        itemValues,
        setContentPlacement,
        transitionMounted: transition.mounted,
        transitionStatus: transition.status,
        isOpen,
        inline,
        grid,
        columns,
        virtualItems,
        usesVirtualFocus,
        mountedItemsStore,
        pointerIndexRef,
        handleGridKeyDown,
        getFirstAvailableIndex,
        handleNavigate,
        setIsOpen,
        handleSelect,
        floatingContext,
        refs,
        isPositioned,
        updatePosition: update,
        middlewareData,
        placedPlacement,
        getFloatingProps,
        getReferenceProps,
        floatingStyles,
        getItemProps,
        activeIndexStore,
        selectedIndex,
        elementsRef,
        labelsRef,
        displayLabelsRef,
        valuesRef,
        disabledIndices,
        setDisabledIndices,
        setActiveIndex,
        selectedLabel,
        selectedValue,
        isTypingRef,
        virtualItemRef,
        hasSearch,
        setHasSearch,
        search,
        setSearch,
        hiddenIndices,
        selectedItemRef,
        labelsVersion,
        bumpLabelsVersion,
        idPrefix,
        disabled,
        dir,
        multiple,
        selectedValues,
        selectedLabels,
        removeValue,
        referenceIsInput,
        setReferenceIsInput,
        clearValue,
        modal,
        readOnly,
        finalFocus
    }), [
        isOpen,
        inline,
        grid,
        columns,
        virtualItems,
        usesVirtualFocus,
        mountedItemsStore,
        handleGridKeyDown,
        getFirstAvailableIndex,
        handleNavigate,
        handleSelect,
        floatingContext,
        refs,
        isPositioned,
        update,
        middlewareData,
        placedPlacement,
        getFloatingProps,
        getReferenceProps,
        floatingStyles,
        getItemProps,
        selectedIndex,
        disabledIndices,
        selectedLabel,
        selectedValue,
        hasSearch,
        search,
        hiddenIndices,
        labelsVersion,
        idPrefix,
        disabled,
        setIsOpen,
        setSearch,
        dir,
        multiple,
        selectedValues,
        selectedLabels,
        removeValue,
        referenceIsInput,
        transition.mounted,
        transition.status,
        clearValue,
        modal,
        readOnly,
        finalFocus
    ]);

    const itemContext = React.useMemo(() => ({
        virtualItems,
        elementsRef,
        mountedItemsStore,
        isPointerMoveRef,
        rowIdsRef,
        grid,
        columns,
        usesVirtualFocus,
        itemValues,
        handleSelect,
        isTypingRef,
        getItemProps,
        activeIndexStore,
        selectedIndex,
        selectedValue,
        selectedItemRef,
        hasSearch,
        search,
        hiddenIndices,
        disabledIndices,
        setDisabledIndices,
        labelsRef,
        displayLabelsRef,
        valuesRef,
        bumpLabelsVersion,
        idPrefix,
        multiple,
        selectedValues
    }), [
        virtualItems,
        mountedItemsStore,
        grid,
        columns,
        usesVirtualFocus,
        itemValues,
        handleSelect,
        getItemProps,
        activeIndexStore,
        selectedIndex,
        selectedValue,
        hasSearch,
        search,
        hiddenIndices,
        disabledIndices,
        setDisabledIndices,
        bumpLabelsVersion,
        idPrefix,
        multiple,
        selectedValues
    ]);

    const hostRef = Floater.useMergeRefs([rootRef, forwardedRef]);
    const content = (
        <>
            {children}
            {/* Native select mirrors the value for form submission, validation, and reset. */}
            {
                (isFormChild || Boolean(name) || Boolean(form)) && (
                    <select
                        ref={mergedSelectRef}
                        name={name}
                        form={form}
                        autoComplete={autoComplete}
                        multiple={multiple || undefined}
                        value={multiple ? selectedValues : selectedValue}
                        required={required}
                        disabled={disabled}
                        aria-hidden="true"
                        tabIndex={-1}
                        onChange={() => {}}
                        // When native validation focuses this control, hand focus to the trigger.
                        onFocus={() => (refs.reference.current as HTMLElement | null)?.focus()}
                        style={{
                            position: 'absolute',
                            width: 1,
                            height: 1,
                            margin: 0,
                            padding: 0,
                            border: 0,
                            opacity: 0,
                            pointerEvents: 'none',
                            overflow: 'hidden'
                        }}
                    >
                        {multiple
                            ? selectedValues.map((entry) => <option key={entry} value={entry}>{entry}</option>)
                            : <option value={selectedValue}>{selectedValue}</option>}
                    </select>
                )
            }
        </>
    );

    return (
        <ComboboxPrimitiveContext.Provider value={values}>
        <ComboboxItemContext.Provider value={itemContext}>
        <ComboboxFilteredItemsContext.Provider value={listItems}>
            {wrapper
                ? (
                    <Primitive.div
                        {...props}
                        className={className}
                        ref={hostRef}
                        {...stateData(isOpen ? 'open' : 'closed')}
                        data-disabled={disabled ? '' : undefined}
                        data-readonly={readOnly ? '' : undefined}
                    >
                        {content}
                    </Primitive.div>
                )
                : content}
        </ComboboxFilteredItemsContext.Provider>
        </ComboboxItemContext.Provider>
        </ComboboxPrimitiveContext.Provider>
    );
});

ComboboxPrimitiveRoot.displayName = 'ComboboxPrimitiveRoot';

export default ComboboxPrimitiveRoot;
