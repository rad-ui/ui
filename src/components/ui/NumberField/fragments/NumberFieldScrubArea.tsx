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
    /**
     * How far (px) the drawn cursor may move from the centre of the area before it comes back
     * at the other side. Without it, the cursor wraps at the edges of the window.
     */
    teleportDistance?: number;
};

/**
 * Drag over this area (often the field's label) to change the value, like the
 * scrubbable inputs in design tools. Holding Shift uses `largeStep`, Alt/Option
 * `smallStep`. A press without a drag still clicks what's inside, such as a label.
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
    teleportDistance,
    style,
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
    const movedRef = useRef(false);
    const pressTargetRef = useRef<HTMLElement | null>(null);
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
                context?.notifyCommit({ reason: 'scrub' });
            }
        };
        ownerDocument.addEventListener('pointerlockchange', onLockChange);
        return () => ownerDocument.removeEventListener('pointerlockchange', onLockChange);
    }, [localScrubbing, context]);

    // Removed mid-scrub: let go of the pointer and the field's scrubbing state.
    const setScrubbingRef = useRef(context?.setScrubbing);
    setScrubbingRef.current = context?.setScrubbing;
    React.useEffect(() => {
        if (!localScrubbing) return;
        return () => {
            setScrubbingRef.current?.(false);
            if (lockedRef.current) document.exitPointerLock?.();
            lockedRef.current = false;
        };
    }, [localScrubbing]);


    if (!context) {
        console.error('NumberFieldScrubArea must be used within a NumberField');
        return null;
    }
    const { rootClass, handleStep, disabled, readOnly, notifyCommit, setScrubbing, focusInput } = context;
    const sensitivity = pixelSensitivity > 0 ? pixelSensitivity : 2;
    const pointFor = (event: React.PointerEvent) => direction === 'vertical' ? event.clientY : event.clientX;

    const stop = (event: React.PointerEvent) => {
        if (!localScrubbing) return;
        setLocalScrubbing(false);
        setScrubbing?.(false);
        notifyCommit({ reason: 'scrub', event: event.nativeEvent });
        lastPointRef.current = null;
        remainderRef.current = 0;
        if (lockedRef.current) {
            lockedRef.current = false;
            // A locked pointer's click goes to this area, never to the label or button that was pressed.
            if (!movedRef.current && pressTargetRef.current !== event.currentTarget) pressTargetRef.current?.click?.();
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
                role="presentation"
                {...props}
                // A drag must neither scroll the page nor select text.
                style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', ...style }}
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
                    movedRef.current = false;
                    pressTargetRef.current = event.target as HTMLElement;
                    const isTouch = event.pointerType === 'touch';
                    // On a touch screen, focus would open the keyboard over the field.
                    if (!isTouch) focusInput();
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
                    if (cursorMounted && !isTouch && canLockPointer(target)) {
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
                    if (locked && view) {
                        const bounds = getCursorBounds(event.currentTarget, view, teleportDistance);
                        cursorPointRef.current = {
                            x: wrap(cursorPointRef.current.x + movementX, bounds.left, bounds.right),
                            y: wrap(cursorPointRef.current.y + movementY, bounds.top, bounds.bottom)
                        };
                    } else {
                        cursorPointRef.current = { x: event.clientX, y: event.clientY };
                    }
                    placeCursor();
                    // Screen y grows downward, so moving up increments.
                    const delta = direction === 'vertical' ? -movementY : movementX;
                    lastPointRef.current = locked ? last + delta : pointFor(event);
                    remainderRef.current += delta;
                    const steps = Math.trunc(remainderRef.current / sensitivity);
                    if (steps === 0) return;
                    remainderRef.current -= steps * sensitivity;
                    movedRef.current = true;
                    // One change for the whole movement, however many steps it covers.
                    handleStep({
                        direction: steps > 0 ? 'increment' : 'decrement',
                        type: getStepType(event),
                        count: Math.abs(steps),
                        reason: 'scrub',
                        event: event.nativeEvent
                    });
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

/** The box the drawn cursor stays in: the window, or `teleportDistance` around the centre of the area. */
const getCursorBounds = (area: Element, view: Window, teleportDistance?: number) => {
    if (teleportDistance === undefined) return { left: 0, right: view.innerWidth, top: 0, bottom: view.innerHeight };
    const rect = area.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    return { left: x - teleportDistance / 2, right: x + teleportDistance / 2, top: y - teleportDistance / 2, bottom: y + teleportDistance / 2 };
};

/** Past one end, the cursor comes back at the other, like the locked pointer. */
const wrap = (value: number, start: number, end: number) => {
    const size = end - start;
    return size > 0 ? start + ((((value - start) % size) + size) % size) : value;
};

export const isWebKitSafari = () => typeof navigator !== 'undefined' &&
    /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

const canLockPointer = (element: HTMLElement) => typeof element.requestPointerLock === 'function' && !isWebKitSafari();

NumberFieldScrubArea.displayName = 'NumberFieldScrubArea';

export default NumberFieldScrubArea;
