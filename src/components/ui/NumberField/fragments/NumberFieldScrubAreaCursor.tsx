'use client';
import React, { useContext, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { useMergeRefs } from '@floating-ui/react';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import NumberFieldContext from '../contexts/NumberFieldContext';
import ScrubAreaContext from '../contexts/ScrubAreaContext';
import { isWebKitSafari } from './NumberFieldScrubArea';

export type NumberFieldScrubAreaCursorElement = ElementRef<typeof Primitive.span>;
export type NumberFieldScrubAreaCursorProps = ComponentPropsWithoutRef<typeof Primitive.span>;

/**
 * A custom cursor drawn in place of the pointer while scrubbing, for example
 * a double arrow. Place it inside NumberField.ScrubArea. It renders in a portal
 * at the pointer's position, and only while scrubbing. Not shown in Safari,
 * where the scrub area keeps the native cursor.
 */
const NumberFieldScrubAreaCursor = forwardRef<NumberFieldScrubAreaCursorElement, NumberFieldScrubAreaCursorProps>(({ className, style, ...props }, ref) => {
    const numberField = useContext(NumberFieldContext);
    const scrubArea = useContext(ScrubAreaContext);
    const setCursorMounted = scrubArea?.setCursorMounted;
    const supported = typeof document !== 'undefined' && !isWebKitSafari();

    useLayoutEffect(() => {
        if (!supported || !setCursorMounted) return;
        setCursorMounted(true);
        return () => setCursorMounted(false);
    }, [supported, setCursorMounted]);

    const mergedRef = useMergeRefs([ref, scrubArea?.registerCursor]);

    if (!scrubArea) {
        console.error('NumberFieldScrubAreaCursor must be used within a NumberField.ScrubArea');
        return null;
    }
    if (!supported || !scrubArea.scrubbing) return null;

    const rootClass = numberField?.rootClass;
    return createPortal(
        <Primitive.span
            ref={mergedRef}
            role="presentation"
            aria-hidden="true"
            className={clsx(rootClass && `${rootClass}-scrub-area-cursor`, className)}
            {...props}
            style={{ position: 'fixed', top: 0, left: 0, pointerEvents: 'none', ...style }}
            data-slot="number-field-scrub-area-cursor"
            data-scrubbing=""
            data-direction={scrubArea.direction}
        />,
        document.body
    );
});

NumberFieldScrubAreaCursor.displayName = 'NumberFieldScrubAreaCursor';

export default NumberFieldScrubAreaCursor;
