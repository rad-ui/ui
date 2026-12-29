/** A cell that can be highlighted: its position in the list and its column. */
export type GridCell = { index: number; column: number };

type GridMove = {
    key: string;
    ctrlKey?: boolean;
    rtl?: boolean;
    loop?: boolean;
    current: number | null;
    /** Rows top to bottom, without disabled cells and without rows that have no cell left. */
    rows: GridCell[][];
};

const clampOrWrap = (next: number, count: number, loop: boolean) => {
    if (next >= 0 && next < count) return next;
    if (loop) return (next + count) % count;
    return next < 0 ? 0 : count - 1;
};

/**
 * Where a key moves the highlight in a grid. Left and right follow reading order, on to the next row
 * at a row's end; up and down keep the column, or take the nearest one in a shorter row.
 * Returns `null` for keys that don't move it.
 */
export const getGridIndex = ({ key, ctrlKey = false, rtl = false, loop = false, current, rows }: GridMove): number | null => {
    const isMove = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key);
    if (!isMove || !rows.length) return null;
    const cells = rows.flat();
    const forward = key === 'ArrowDown' || key === 'Home' || key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const first = cells[0].index;
    const last = cells[cells.length - 1].index;

    const rowIndex = rows.findIndex((row) => row.some((cell) => cell.index === current));
    if (rowIndex === -1) return forward ? first : last;
    const row = rows[rowIndex];

    if (key === 'Home') return ctrlKey ? first : row[0].index;
    if (key === 'End') return ctrlKey ? last : row[row.length - 1].index;

    if (key === 'ArrowUp' || key === 'ArrowDown') {
        const nextRow = rows[clampOrWrap(rowIndex + (forward ? 1 : -1), rows.length, loop)];
        const { column } = row.find((cell) => cell.index === current) as GridCell;
        if (nextRow === row) return current;
        return nextRow.reduce((best, cell) => (
            Math.abs(cell.column - column) < Math.abs(best.column - column) ? cell : best
        )).index;
    }
    const position = cells.findIndex((cell) => cell.index === current);
    return cells[clampOrWrap(position + (forward ? 1 : -1), cells.length, loop)].index;
};
