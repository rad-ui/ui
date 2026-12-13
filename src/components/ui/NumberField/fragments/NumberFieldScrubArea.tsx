import React, { useContext, useRef, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import ScrubAreaContext from '../contexts/ScrubAreaContext';
import clsx from 'clsx';
import NumberFieldContext, { getStepType } from '../contexts/NumberFieldContext';
import Primitive from '~/core/primitives/Primitive';

export type NumberFieldScrubAreaElement = ElementRef<typeof Primitive.span>;
export type NumberFieldScrubAreaProps = ComponentPropsWithoutRef<typeof Primitive.span> & {
    /** Which pointer movement changes the value. Up and right increment. Defaults to `'horizontal'`. */
    direction?: 'horizontal' | 'vertical';
    /** Pixels the pointer must travel for each step. Defaults to 2. */
    pixelSensitivity?: number;
};

/**
 * Drag over this area (often the field's label) to change the value, like the
 * scrubbable inputs in design tools. Holding Shift uses `largeStep`.
 *
 * With a NumberField.ScrubAreaCursor inside, the pointer is locked while
 * scrubbing (so it never hits the screen edge) and the custom cursor is drawn
 * in its place. Safari skips the lock: its lock banner shifts the page.
 */
const NumberFieldScrubArea = forwardRef<NumberFieldScrubAreaElement, NumberFieldScrubAreaProps>(({
    children,
    className,
    direction = 'horizontal',
    pixelSensitivity = 2,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ...props
}, ref) => {
    const context = useContext(NumberFieldContext);
    const lastPointRef = useRef<number | null>(null);
    const remainderRef = useRef(0);
    const lockedRef = useRef(false);
    // Where the custom cursor is drawn, in viewport pixels.
    const cursorPointRef = useRef({ x: 0, y: 0 });
    const cursorElementRef = useRef<HTMLElement | null>(null);
    const [cursorMounted, setCursorMounted] = React.useState(false);
    const [localScrubbing, setLocalScrubbing] = React.useState(false);

    const placeCursor = React.useCallback(() => {
        const element = cursorElementRef.current;
        if (!element) return;
        const { x, y } = cursorPointRef.current;
        element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }, []);
    const registerCursor = React.useCallback((element: HTMLElement | null) => {
        cursorElementRef.current = element;
        if (element) placeCursor();
    }, [placeCursor]);
    const scrubAreaContext = React.useMemo(() => ({
        scrubbing: localScrubbing,
        direction,
        registerCursor,
        setCursorMounted
    }), [localScrubbing, direction, registerCursor]);

    // Leaving the lock any other way (Escape, a lost window) ends the scrub too.
    React.useEffect(() => {
        if (!localScrubbing) return;
        const ownerDocument = document;
        const onLockChange = () => {
            if (lockedRef.current && !ownerDocument.pointerLockElement) {
                lockedRef.current = false;
                setLocalScrubbing(false);
                context?.setScrubbing?.(false);
                context?.notifyCommit();
            }
        };
        ownerDocument.addEventListener('pointerlockchange', onLockChange);
        return () => ownerDocument.removeEventListener('pointerlockchange', onLockChange);
    }, [localScrubbing, context]);

    if (!context) {
        console.error('NumberFieldScrubArea must be used within a NumberField');
        return null;
    }
    const { rootClass, handleStep, disabled, readOnly, notifyCommit, setScrubbing } = context;
    const sensitivity = pixelSensitivity > 0 ? pixelSensitivity : 2;
    const pointFor = (event: React.PointerEvent) => direction === 'vertical' ? event.clientY : event.clientX;

    const stop = (event: React.PointerEvent) => {
        if (!localScrubbing) return;
        setLocalScrubbing(false);
        setScrubbing?.(false);
        notifyCommit();
        lastPointRef.current = null;
        remainderRef.current = 0;
        if (lockedRef.current) {
            lockedRef.current = false;
            event.currentTarget.ownerDocument.exitPointerLock?.();
        }
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    };

    return (
        <ScrubAreaContext.Provider value={scrubAreaContext}>
            <Primitive.span
                ref={ref}
                className={clsx(rootClass && `${rootClass}-scrub-area`, className)}
                {...props}
                data-slot="number-field-scrub-area"
                data-direction={direction}
                data-scrubbing={localScrubbing ? '' : undefined}
                data-disabled={disabled ? '' : undefined}
                onPointerDown={(event) => {
                    onPointerDown?.(event);
                    if (event.defaultPrevented || disabled || readOnly || event.button !== 0) return;
                    // Stop the drag from selecting text.
                    event.preventDefault();
                    const target = event.currentTarget;
                    cursorPointRef.current = { x: event.clientX, y: event.clientY };
                    placeCursor();
                    const pointerId = event.pointerId;
                    // Capture keeps the drag going outside the area. A locked pointer already sends
                    // every event here, and capturing while a lock is pending throws, so capture only
                    // without a lock, or once the browser refuses it.
                    const capture = () => {
                        try {
                            target.setPointerCapture?.(pointerId);
                        } catch {
                            // The pointer is gone (released before the lock was refused).
                        }
                    };
                    if (cursorMounted && canLockPointer(target)) {
                        lockedRef.current = true;
                        const refuse = () => {
                            lockedRef.current = false;
                            capture();
                        };
                        try {
                            const request = target.requestPointerLock() as unknown;
                            // Newer browsers return a promise that rejects when the lock is refused.
                            if (request && typeof (request as Promise<void>).catch === 'function') {
                                (request as Promise<void>).catch(refuse);
                            }
                        } catch {
                            refuse();
                        }
                    } else {
                        capture();
                    }
                    lastPointRef.current = pointFor(event);
                    remainderRef.current = 0;
                    setLocalScrubbing(true);
                    setScrubbing?.(true);
                }}
                onPointerMove={(event) => {
                    onPointerMove?.(event);
                    const last = lastPointRef.current;
                    if (!localScrubbing || last === null) return;
                    // A locked pointer stays put: read how far it moved instead of where it is.
                    const locked = lockedRef.current && event.currentTarget.ownerDocument.pointerLockElement === event.currentTarget;
                    const movementX = locked ? event.movementX : event.clientX - cursorPointRef.current.x;
                    const movementY = locked ? event.movementY : event.clientY - cursorPointRef.current.y;
                    const view = event.currentTarget.ownerDocument.defaultView;
                    cursorPointRef.current = locked && view
                        ? { x: wrap(cursorPointRef.current.x + movementX, view.innerWidth), y: wrap(cursorPointRef.current.y + movementY, view.innerHeight) }
                        : { x: event.clientX, y: event.clientY };
                    placeCursor();
                    // Screen y grows downward, so moving up increments.
                    const delta = direction === 'vertical' ? -movementY : movementX;
                    lastPointRef.current = locked ? last + delta : pointFor(event);
                    remainderRef.current += delta;
                    const steps = Math.trunc(remainderRef.current / sensitivity);
                    if (steps === 0) return;
                    remainderRef.current -= steps * sensitivity;
                    const type = getStepType(event);
                    const stepDirection = steps > 0 ? 'increment' : 'decrement';
                    for (let i = 0; i < Math.abs(steps); i++) {
                        if (!handleStep({ direction: stepDirection, type })) break;
                    }
                }}
                onPointerUp={(event) => {
                    onPointerUp?.(event);
                    stop(event);
                }}
                onPointerCancel={(event) => {
                    onPointerCancel?.(event);
                    stop(event);
                }}
            >
                {children}
            </Primitive.span>
        </ScrubAreaContext.Provider>
    );
});

/** Keeps the drawn cursor on screen: past one edge it comes back at the other, like the locked pointer. */
const wrap = (value: number, size: number) => (size > 0 ? ((value % size) + size) % size : value);

export const isWebKitSafari = () => typeof navigator !== 'undefined' &&
    /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

const canLockPointer = (element: HTMLElement) => typeof element.requestPointerLock === 'function' && !isWebKitSafari();

NumberFieldScrubArea.displayName = 'NumberFieldScrubArea';

export default NumberFieldScrubArea;
