'use client';
import React from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { composeRefs } from '~/core/utils/mergeProps';
import { useDirection } from '~/core/hooks/useDirection';
import { DataGridWidthsContext, useDataGridColumn, useDataGridContext } from '../context/DataGridContext';
import { columnLabel, columnWidth, DEFAULT_MIN_COLUMN_WIDTH } from '../utils/columnLayout';
import { resizeKeyDelta } from '../utils/useGridKeyboard';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';

const COMPONENT_NAME = 'DataGridResizeHandle';

export type DataGridResizeHandleProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.div>, 'children'>;

/**
 * Resizes its column: drag it, or move to it with F2 on the header and use the arrow keys.
 * It sits at the column's trailing edge, or the leading one for a column pinned to the end.
 */
const DataGridResizeHandle = React.forwardRef<HTMLDivElement, DataGridResizeHandleProps>(({
    className, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onMouseDown, onKeyDown, onClick, style, 'aria-label': ariaLabel, ...props
}, forwardedRef) => {
    const { rootClass, focus, resizeColumn, commitColumnWidths, measureColumn } = useDataGridContext();
    const widths = React.useContext(DataGridWidthsContext);
    const { column, pin } = useDataGridColumn('ResizeHandle');
    const atStart = pin === 'end';
    const handleRef = React.useRef<HTMLElement | null>(null);
    const ref = React.useMemo(() => composeRefs<HTMLElement>(handleRef, forwardedRef as React.Ref<HTMLElement>), [forwardedRef]);
    const dragRef = React.useRef<{ pointerId: number; x: number; width: number; previous: number | undefined; sign: number; stop: () => void } | null>(null);
    const [dragging, setDragging] = React.useState(false);
    const rtl = useDirection() === 'rtl';
    const isRtl = () => {
        const handle = handleRef.current;
        return handle ? handle.ownerDocument.defaultView?.getComputedStyle(handle).direction === 'rtl' : rtl;
    };

    // Registered before the column header looks for its controls: the handle never takes the
    // place of the sort trigger as what the header focuses.
    useLayoutEffect(() => {
        const handle = handleRef.current;
        if (!handle) return;
        focus.resizeHandles.add(handle);
        focus.managed.add(handle);
    }, [focus]);
    React.useEffect(() => () => dragRef.current?.stop(), []);

    const endDrag = () => {
        dragRef.current?.stop();
        dragRef.current = null;
        setDragging(false);
    };

    const finishDrag = (event: React.PointerEvent) => {
        if (dragRef.current?.pointerId !== event.pointerId) return;
        endDrag();
        commitColumnWidths(column.id, 'drag', event.nativeEvent);
    };

    const width = Math.round(columnWidth(column, widths));
    return (
        <Primitive.div
            {...props}
            ref={ref}
            role="separator"
            tabIndex={-1}
            aria-orientation="vertical"
            aria-label={ariaLabel ?? `Resize ${columnLabel(column)}`}
            aria-valuenow={width}
            aria-valuemin={column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH}
            aria-valuemax={column.maxWidth}
            // Without this a screen reader may read the width as a percentage.
            aria-valuetext={`${width} px`}
            data-slot="data-grid-resize-handle"
            data-edge={atStart ? 'start' : 'end'}
            data-dragging={dragging ? '' : undefined}
            className={clsx(rootClass && `${rootClass}-resize-handle`, className) || undefined}
            style={{ touchAction: 'none', userSelect: 'none', ...style }}
            onPointerDown={composeEventHandlers(onPointerDown, (event: React.PointerEvent) => {
                if (event.button !== 0 || dragRef.current) return;
                const handle = event.currentTarget as HTMLElement;
                handle.setPointerCapture?.(event.pointerId);
                const previous = widths[column.id];
                const document = handle.ownerDocument;
                const cancel = (keyEvent: KeyboardEvent) => {
                    if (keyEvent.key !== KEYBOARD_KEYS.ESCAPE) return;
                    keyEvent.preventDefault();
                    // The drag took it, so it must not also close a dialog around the grid.
                    keyEvent.stopPropagation();
                    resizeColumn(column.id, previous, 'escape-key', keyEvent);
                    endDrag();
                };
                document.addEventListener('keydown', cancel, true);
                dragRef.current = {
                    pointerId: event.pointerId,
                    x: event.clientX,
                    width: measureColumn(column.id),
                    previous,
                    sign: isRtl() !== atStart ? -1 : 1,
                    stop: () => document.removeEventListener('keydown', cancel, true)
                };
                setDragging(true);
            })}
            onPointerMove={composeEventHandlers(onPointerMove, (event: React.PointerEvent) => {
                const drag = dragRef.current;
                if (!drag || drag.pointerId !== event.pointerId) return;
                // A press that hasn't moved must not turn a growing column into a fixed one.
                const delta = (event.clientX - drag.x) * drag.sign;
                if (delta || widths[column.id] !== drag.previous) resizeColumn(column.id, drag.width + delta, 'drag', event.nativeEvent);
            })}
            onPointerUp={composeEventHandlers(onPointerUp, finishDrag)}
            onPointerCancel={composeEventHandlers(onPointerCancel, finishDrag)}
            // Keeps focus where it was, and the press from selecting text.
            onMouseDown={composeEventHandlers(onMouseDown, (event: React.MouseEvent) => event.preventDefault())}
            // A click here isn't a click on whatever the header does.
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => event.stopPropagation())}
            onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent) => {
                const delta = event.altKey || event.ctrlKey || event.metaKey ? 0 : resizeKeyDelta(event, isRtl(), atStart);
                if (delta) {
                    resizeColumn(column.id, measureColumn(column.id) + delta, 'keyboard', event.nativeEvent);
                } else if (event.key === KEYBOARD_KEYS.HOME) {
                    resizeColumn(column.id, column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH, 'keyboard', event.nativeEvent);
                } else if (event.key === KEYBOARD_KEYS.END && column.maxWidth !== undefined) {
                    resizeColumn(column.id, column.maxWidth, 'keyboard', event.nativeEvent);
                } else if (event.key === KEYBOARD_KEYS.ENTER) {
                    // Done: back to the header.
                    const cell = focus.cellOf(event.target);
                    if (cell) focus.focusTargetOf(cell.element).focus({ preventScroll: true });
                } else {
                    return;
                }
                event.preventDefault();
                commitColumnWidths(column.id, 'keyboard', event.nativeEvent);
            })}
        />
    );
});

DataGridResizeHandle.displayName = COMPONENT_NAME;

export default DataGridResizeHandle;
