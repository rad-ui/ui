'use client';
import React from 'react';
import { flushSync } from 'react-dom';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';

type Offset = { horizontal: number; vertical: number };

const label = (value: number, positive: string, negative: string) => {
    if (value > 5) return positive;
    if (value < -5) return negative;
    return '';
};

/** Which way the pointer moved between the two triggers, e.g. `"right "` or `"left down"`. */
export const getActivationDirection = (offset: Offset | null) => (
    offset ? `${label(offset.horizontal, 'right', 'left')} ${label(offset.vertical, 'down', 'up')}` : undefined
);

const relativePosition = (from: Element, to: Element): Offset => {
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    return {
        horizontal: (b.left + b.width / 2) - (a.left + a.width / 2),
        vertical: (b.top + b.height / 2) - (a.top + a.height / 2)
    };
};

/** Runs `done` once every animation and transition under `element` has finished (at once when none). */
const whenAnimationsFinish = (element: HTMLElement | null, signal: AbortSignal, done: () => void) => {
    const animations = typeof element?.getAnimations === 'function' ? element.getAnimations({ subtree: true }) : [];
    const finite = animations.filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
    if (!finite.length) {
        done();
        return;
    }
    Promise.all(finite.map((animation) => animation.finished)).then(
        () => { if (!signal.aborted) done(); },
        () => { if (!signal.aborted) done(); }
    );
};

/**
 * Content transitions for a popup that several triggers share. When the active trigger
 * changes while the popup is open, the old content stays on screen as an inert DOM
 * snapshot (`data-previous`, then `data-ending-style`) while the new content enters
 * (`data-current`, with `data-starting-style` for one frame). The snapshot is removed
 * once the new content's animations finish.
 *
 * The snapshot is a clone of the DOM, not the React tree, so stateful content never
 * runs twice.
 */
export const usePopupViewport = ({ open, activeTrigger, children }: {
    open: boolean;
    activeTrigger: Element | null;
    children: React.ReactNode;
}) => {
    const currentRef = React.useRef<HTMLDivElement | null>(null);
    const previousRef = React.useRef<HTMLDivElement | null>(null);
    const capturedRef = React.useRef<{ node: HTMLDivElement; width: number; height: number } | null>(null);
    const [previous, setPrevious] = React.useState<{ node: HTMLDivElement; width: number; height: number } | null>(null);
    const [offset, setOffset] = React.useState<Offset | null>(null);
    const [starting, setStarting] = React.useState(false);
    const [contentKey, setContentKey] = React.useState(0);
    const lastTriggerRef = React.useRef<Element | null>(open ? activeTrigger : null);
    const controllerRef = React.useRef<AbortController | null>(null);

    // A switch of trigger while open starts a transition from the last snapshot.
    useLayoutEffect(() => {
        const last = lastTriggerRef.current;
        lastTriggerRef.current = open ? activeTrigger : null;
        if (!open || !activeTrigger || !last || last === activeTrigger || !capturedRef.current) return;
        setPrevious(capturedRef.current);
        setOffset(relativePosition(last, activeTrigger));
        setStarting(true);
        setContentKey((key) => key + 1);
    }, [open, activeTrigger]);

    // One frame of starting style, then watch the entry finish and drop the snapshot.
    useLayoutEffect(() => {
        if (!previous) return;
        controllerRef.current?.abort();
        const controller = new AbortController();
        controllerRef.current = controller;
        const frame = requestAnimationFrame(() => {
            flushSync(() => setStarting(false));
            whenAnimationsFinish(currentRef.current, controller.signal, () => {
                setPrevious(null);
                setOffset(null);
            });
        });
        return () => {
            cancelAnimationFrame(frame);
            controller.abort();
        };
    }, [previous, contentKey]);

    // Snapshot the current content after every render, so the next switch has the latest.
    useLayoutEffect(() => {
        const source = currentRef.current;
        if (!source) return;
        const wrapper = source.ownerDocument.createElement('div');
        Array.from(source.childNodes).forEach((child) => wrapper.appendChild(child.cloneNode(true)));
        const box = source.getBoundingClientRect();
        capturedRef.current = { node: wrapper, width: box.width, height: box.height };
    });

    // Fill the previous container with the snapshot.
    useLayoutEffect(() => {
        const container = previousRef.current;
        if (!container || !previous) return;
        container.replaceChildren(...Array.from(previous.node.cloneNode(true).childNodes));
    }, [previous]);

    const transitioning = previous !== null;
    const rendered = (
        <>
            {transitioning && (
                <div
                    key="previous"
                    ref={previousRef}
                    data-previous=""
                    // The snapshot is only a picture: no focus, no clicks, not read out.
                    {...{ inert: '' }}
                    aria-hidden="true"
                    data-ending-style={starting ? undefined : ''}
                    style={{
                        position: 'absolute',
                        ['--popup-width' as string]: `${previous.width}px`,
                        ['--popup-height' as string]: `${previous.height}px`
                    }}
                />
            )}
            <div
                key={contentKey}
                ref={currentRef}
                data-current=""
                data-starting-style={transitioning && starting ? '' : undefined}
            >
                {children}
            </div>
        </>
    );

    return {
        children: rendered,
        transitioning,
        activationDirection: getActivationDirection(offset)
    };
};

export default usePopupViewport;
