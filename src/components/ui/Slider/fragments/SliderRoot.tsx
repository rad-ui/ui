'use client';
import React, { forwardRef, ElementRef, ComponentPropsWithoutRef, useRef, useCallback } from 'react';
import clsx from 'clsx';

import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import { SliderContext } from '../context/SliderContext';
import useControllableState from '~/core/hooks/useControllableState';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useDirection } from '~/core/hooks/useDirection';
import { clampValue, moveThumb, snapToStep, ThumbCollisionBehavior } from '../utils/sliderMath';
import { useFormReset } from '~/core/hooks/useFormReset';
import { callWithDetails, createValueChangeDetails, ValueChangeDetails, ValueCommitDetails } from '~/core/utils/changeDetails';

const COMPONENT_NAME = 'Slider';

export type SliderRootElement = ElementRef<'div'>;
export type SliderRootProps = {
    children?: React.ReactNode;
    className?: string;
    customRootClass?: string;
    defaultValue?: number | number[];
    value?: number | number[];
    /** Called with the new value; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onValueChange?: (value: number | number[], details: ValueChangeDetails) => void;
    /** Called with the settled value when a drag ends or a key changes it. A two-parameter handler also gets the `reason` and DOM `event`. */
    onValueCommit?: (value: number | number[], details: ValueCommitDetails) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
    orientation?: 'horizontal' | 'vertical';
    /** `center` (default) lets a thumb's centre reach the track ends; `edge` keeps the whole thumb inside the track. */
    thumbAlignment?: 'center' | 'edge';
    pageStepMultiplier?: number;
    /** In a range slider, the smallest number of steps kept between neighbouring thumbs. */
    minStepsBetweenValues?: number;
    showStepMarks?: boolean;
    formatValue?: (value: number) => string;
    /** Number format for the value text (screen readers, `Slider.Value`), when there's no `formatValue`. */
    format?: Intl.NumberFormatOptions;
    /** Locale for `format`. */
    locale?: Intl.LocalesArgument;
    /** Step for Page Up / Page Down and Shift + arrows. Same as `step * pageStepMultiplier`. */
    largeStep?: number;
    /**
     * When a dragged or keyed thumb meets another: `none` stops at it, `push` moves it along,
     * `swap` passes it. Defaults to `none`.
     */
    thumbCollisionBehavior?: ThumbCollisionBehavior;
    /** `id` of a `<form>` elsewhere in the page that the value submits with. */
    form?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'value' | 'defaultValue' | 'onValueChange'>;

const SliderRoot = forwardRef<SliderRootElement, SliderRootProps>(({
    children,
    className = '',
    customRootClass = '',
    defaultValue,
    value: valueProp,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    name,
    orientation = 'horizontal',
    thumbAlignment = 'center',
    pageStepMultiplier = 10,
    minStepsBetweenValues = 0,
    showStepMarks = false,
    formatValue: formatValueProp,
    format,
    locale,
    largeStep,
    thumbCollisionBehavior = 'none',
    form,
    onPointerDown,
    ...props
}, ref) => {
    const formatKey = JSON.stringify(format ?? null) + String(locale ?? '');
    const formatValue = React.useMemo(() => {
        if (formatValueProp) return formatValueProp;
        if (!format && !locale) return undefined;
        const formatter = new Intl.NumberFormat(locale as string | string[] | undefined, format);
        return (value: number) => formatter.format(value);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [formatValueProp, formatKey]);
    const effectivePageStepMultiplier = largeStep !== undefined && step > 0 ? largeStep / step : pageStepMultiplier;
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);

    const [value, setValue] = useControllableState<number | number[]>(
        valueProp,
        defaultValue ?? (Array.isArray(valueProp) ? valueProp : 0),
        onValueChange
    );
    const [isDragging, setDragging] = React.useState(false);
    const activeThumbIndexRef = React.useRef<number | null>(null);
    const internalRef = React.useRef<HTMLDivElement>(null);
    const thumbRefsArray = useRef<Array<React.RefObject<HTMLDivElement>>>([]);
    
    const mergedRef = React.useMemo(() => {
        return (node: HTMLDivElement | null) => {
            (internalRef as any).current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) (ref as any).current = node;
        };
    }, [ref]);

    // Follow the resolved CSS direction (a dir attribute anywhere above, or CSS), so the
    // thumb, range, marks and pointer all mirror together in right-to-left layouts.
    const [cssIsRtl, setIsRtl] = React.useState(false);
    const contextDir = useDirection();
    const isRtl = contextDir ? contextDir === 'rtl' : cssIsRtl;
    useLayoutEffect(() => {
        const node = internalRef.current;
        if (!node || typeof window === 'undefined') return;
        const next = window.getComputedStyle(node).direction === 'rtl';
        if (next !== cssIsRtl) setIsRtl(next);
    });

    const clamp = (val: number) => clampValue(val, min, max);

    // Latest value, readable synchronously from document-level pointer listeners.
    const latestValueRef = React.useRef(value);
    latestValueRef.current = value;

    /** Returns false when `onValueChange` cancelled the change. */
    const updateValue = useCallback((next: number | number[], details: ValueChangeDetails) => {
        if (!setValue(next, details)) return false;
        latestValueRef.current = next;
        return true;
    }, [setValue]);

    // Return to the default value when the owning form resets, like a native range input.
    const initialValueRef = useRef(defaultValue ?? value);
    useFormReset(
        () => (form ? document.getElementById(form) as HTMLFormElement | null : internalRef.current?.closest('form')),
        () => updateValue(initialValueRef.current, createValueChangeDetails('form-reset')),
        [form, updateValue]
    );

    const commitValue = useCallback((details: ValueCommitDetails) => {
        callWithDetails(onValueCommit, latestValueRef.current, details);
    }, [onValueCommit]);

    // Thumbs with their own `disabled`. They stay put, so nothing may push or swap past them.
    const disabledThumbsRef = useRef(new Set<number>());
    const setThumbDisabled = useCallback((index: number, thumbDisabled: boolean) => {
        if (thumbDisabled) disabledThumbsRef.current.add(index);
        else disabledThumbsRef.current.delete(index);
    }, []);
    const getCollisionBehavior = () => (disabledThumbsRef.current.size > 0 ? 'none' : thumbCollisionBehavior);

    // Callback to register thumb refs
    const registerThumbRef = useCallback((index: number, thumbRef: React.RefObject<HTMLDivElement>) => {
        thumbRefsArray.current[index] = thumbRef;
    }, []);

    const getValueFromPointer = (e: React.PointerEvent<HTMLDivElement> | PointerEvent): number | null => {
        const rootElement = internalRef.current;
        if (!rootElement) return null;

        const rect = rootElement.getBoundingClientRect();
        const fullSize = orientation === 'vertical' ? rect.height : rect.width;
        // With edge alignment a thumb's centre only travels between half a thumb from each end.
        const thumbNode = thumbRefsArray.current[0]?.current;
        const inset = thumbAlignment === 'edge' && thumbNode
            ? (orientation === 'vertical' ? thumbNode.offsetHeight : thumbNode.offsetWidth) / 2
            : 0;
        const size = fullSize - inset * 2;
        if (!size || size <= 0) return null;

        const relative = orientation === 'vertical'
            ? (rect.bottom - inset - e.clientY) / size
            : isRtl
                ? (rect.right - inset - e.clientX) / size
                : (e.clientX - rect.left - inset) / size;

        const rawValue = min + clampValue(relative, 0, 1) * (max - min);
        return clamp(snapToStep(rawValue, step, min));
    };

    const setFromPosition = (e: React.PointerEvent<HTMLDivElement> | PointerEvent, details: ValueChangeDetails) => {
        const newValue = getValueFromPointer(e);
        if (newValue === null) return;
        const current = latestValueRef.current;
        // The thumb can be disabled in the middle of its drag.
        const draggedIndex = Array.isArray(current) ? activeThumbIndexRef.current : 0;
        if (draggedIndex !== null && disabledThumbsRef.current.has(draggedIndex)) return;

        if (Array.isArray(current)) {
            if (current.length === 0) return;
            let indexToUpdate = activeThumbIndexRef.current;

            // If no active thumb (e.g. click on track), pick the nearest one. When
            // several thumbs are equally close (stacked), pick by direction so the
            // thumb can actually move.
            if (indexToUpdate === null) {
                let best = 0;
                let bestDistance = Infinity;
                current.forEach((thumbValue, index) => {
                    if (disabledThumbsRef.current.has(index)) return;
                    const distance = Math.abs(thumbValue - newValue);
                    if (distance < bestDistance || (distance === bestDistance && newValue > thumbValue)) {
                        best = index;
                        bestDistance = distance;
                    }
                });
                if (bestDistance === Infinity) return;
                // Pointer is exactly on stacked thumbs: wait for movement to pick one.
                if (bestDistance === 0 && current.filter((thumbValue) => thumbValue === newValue).length > 1) {
                    return;
                }
                indexToUpdate = best;
                activeThumbIndexRef.current = indexToUpdate;
                thumbRefsArray.current[indexToUpdate]?.current?.focus();
            }

            // Neighbours stop, get pushed along, or swap places, per thumbCollisionBehavior.
            const moved = moveThumb(current, indexToUpdate, newValue, min, max, minStepsBetweenValues * step, getCollisionBehavior());
            if (moved.values.every((entry, i) => entry === current[i])) return;
            if (!updateValue(moved.values, details)) return;
            if (moved.index !== indexToUpdate) {
                activeThumbIndexRef.current = moved.index;
                thumbRefsArray.current[moved.index]?.current?.focus();
            }
        } else if (newValue !== current) {
            updateValue(newValue, details);
        }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(e);
        if (disabled || e.defaultPrevented || e.button > 0) return;
        // A press on the label or the value readout isn't a press on the track.
        if ((e.target as Element).closest?.('[data-slot="slider-label"], [data-slot="slider-value"]')) return;
        e.stopPropagation();

        // Check if we pressed a thumb (thumbs are registered by ref).
        const target = e.target as Node;
        const pressedThumbIndex = thumbRefsArray.current.findIndex((thumbRef) => {
            const node = thumbRef?.current;
            return !!node && (node === target || node.contains(target));
        });

        const currentValue = latestValueRef.current;
        // Without this the press can start a text selection, or a native drag of one that covers the
        // slider, and the browser then cancels the pointer mid-drag.
        e.preventDefault();
        // A disabled thumb doesn't move, and neither does a slider whose only thumb is disabled.
        if (disabledThumbsRef.current.has(pressedThumbIndex === -1 && !Array.isArray(currentValue) ? 0 : pressedThumbIndex)) return;
        const pressedThumbIsStacked = pressedThumbIndex !== -1 && Array.isArray(currentValue) &&
            currentValue.some((thumbValue, index) => index !== pressedThumbIndex && thumbValue === currentValue[pressedThumbIndex]);

        if (pressedThumbIndex !== -1 && Array.isArray(currentValue) && !pressedThumbIsStacked) {
            activeThumbIndexRef.current = pressedThumbIndex;
            thumbRefsArray.current[pressedThumbIndex]?.current?.focus();
        } else {
            // Track press, or a press on stacked thumbs: the thumb is chosen by
            // proximity/direction in setFromPosition.
            activeThumbIndexRef.current = null;
            if (!Array.isArray(currentValue)) {
                thumbRefsArray.current[0]?.current?.focus();
            }
        }

        setDragging(true);
        setFromPosition(e, createValueChangeDetails('track-press', e.nativeEvent));

        const handleGlobalPointerMove = (event: PointerEvent) => {
            event.preventDefault();
            setFromPosition(event, createValueChangeDetails('drag', event));
        };

        const handleGlobalPointerUp = (event: PointerEvent) => {
            setDragging(false);
            activeThumbIndexRef.current = null;
            document.removeEventListener('pointermove', handleGlobalPointerMove);
            document.removeEventListener('pointerup', handleGlobalPointerUp);
            document.removeEventListener('pointercancel', handleGlobalPointerUp);
            commitValue({ reason: 'drag', event });
        };

        document.addEventListener('pointermove', handleGlobalPointerMove);
        document.addEventListener('pointerup', handleGlobalPointerUp);
        document.addEventListener('pointercancel', handleGlobalPointerUp);
    };

    const [labelId, setLabelId] = React.useState<string | undefined>(undefined);

    const contextValues = {
        labelId,
        setLabelId,
        rootClass,
        value,
        setValue: updateValue,
        commitValue,
        minValue: min,
        maxValue: max,
        step,
        name,
        isDragging,
        setDragging,
        disabled,
        orientation,
        isRtl,
        thumbAlignment,
        pageStepMultiplier: effectivePageStepMultiplier,
        getCollisionBehavior,
        setThumbDisabled,
        form,
        focusThumb: (index: number) => thumbRefsArray.current[index]?.current?.focus(),
        minStepsBetweenValues,
        showStepMarks,
        formatValue,
        rootRef: internalRef,
        thumbRefs: thumbRefsArray.current,
        registerThumbRef
    };

    return (
        <SliderContext.Provider value={contextValues}>
            <div
                ref={mergedRef}
                className={clsx(rootClass, className)}
                data-slider-root={rootClass}
                data-disabled={disabled || undefined}
                data-orientation={orientation}
                data-dragging={isDragging ? '' : undefined}
                // With a Slider.Label the root is a group named by it, so the label and thumbs read together.
                role={labelId ? 'group' : undefined}
                aria-labelledby={labelId}
                {...props}
                onPointerDown={handlePointerDown}
            >
                {children}
            </div>
        </SliderContext.Provider>
    );
});

SliderRoot.displayName = COMPONENT_NAME;

export default SliderRoot;
