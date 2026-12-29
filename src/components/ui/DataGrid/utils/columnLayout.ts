import type { CSSProperties } from 'react';
import type { AnyColumn, DataGridColumnWidths, DataGridPin } from '../types';

export const DEFAULT_COLUMN_WIDTH = 150;
export const DEFAULT_MIN_COLUMN_WIDTH = 48;

/** A visible column and its place. Holds no width, so resizing doesn't re-render cells. */
export type PlacedColumn = {
    column: AnyColumn;
    index: number;
    pin?: DataGridPin;
    /** The pinned column next to the scrolling ones. */
    pinEdge: boolean;
    pinStyle?: CSSProperties;
};

export const columnLabel = (column: AnyColumn): string => (
    column.label ?? (typeof column.header === 'string' ? column.header : column.id)
);

export const clampWidth = (column: AnyColumn, width: number): number => {
    const min = column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH;
    return Math.max(min, Math.min(column.maxWidth ?? Infinity, width));
};

export const columnWidth = (column: AnyColumn, widths: DataGridColumnWidths): number => (
    clampWidth(column, widths[column.id] ?? column.width ?? DEFAULT_COLUMN_WIDTH)
);

/** Visible columns in display order: pinned to the start, scrolling, pinned to the end. */
export const placeColumns = (columns: readonly AnyColumn[], hidden: readonly string[]): PlacedColumn[] => {
    const visible = columns.filter((column) => !hidden.includes(column.id));
    const start = visible.filter((column) => column.pin === 'start');
    const end = visible.filter((column) => column.pin === 'end');
    const ordered = [...start, ...visible.filter((column) => !column.pin), ...end];
    return ordered.map((column, index) => ({
        column,
        index,
        pin: column.pin,
        pinEdge: (column.pin === 'start' && index === start.length - 1) ||
            (column.pin === 'end' && index === ordered.length - end.length),
        // Logical insets, so pinning follows the reading direction.
        pinStyle: column.pin && {
            position: 'sticky',
            zIndex: 1,
            [column.pin === 'start' ? 'insetInlineStart' : 'insetInlineEnd']: `var(--data-grid-pin-${index})`
        }
    }));
};

/**
 * The widths as CSS variables for the grid element: the track list every row shares, the total,
 * and each pinned column's offset. Changing a width touches this one style and no cell.
 */
export const layoutVariables = (placed: readonly PlacedColumn[], widths: DataGridColumnWidths): Record<string, string> => {
    const sizes = placed.map(({ column }) => columnWidth(column, widths));
    const tracks = placed.map(({ column, pin }, index) => {
        const grows = Boolean(column.grow) && !pin && widths[column.id] === undefined;
        return grows ? `minmax(${sizes[index]}px, ${column.grow}fr)` : `${sizes[index]}px`;
    });
    const variables: Record<string, string> = {
        '--data-grid-columns': tracks.join(' ') || 'none',
        '--data-grid-width': `${sizes.reduce((sum, size) => sum + size, 0)}px`
    };
    let start = 0;
    placed.forEach(({ pin }, index) => {
        if (pin === 'start') variables[`--data-grid-pin-${index}`] = `${start}px`;
        start += sizes[index];
    });
    let end = 0;
    for (let index = placed.length - 1; index >= 0; index -= 1) {
        if (placed[index].pin === 'end') variables[`--data-grid-pin-${index}`] = `${end}px`;
        end += sizes[index];
    }
    return variables;
};
