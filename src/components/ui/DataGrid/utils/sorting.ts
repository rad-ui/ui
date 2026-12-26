import type { AnyColumn, DataGridColumn, DataGridSort } from '../types';

export const cellValue = (column: AnyColumn, row: any): unknown => {
    if (column.accessor === undefined) return undefined;
    return typeof column.accessor === 'function' ? column.accessor(row) : row?.[column.accessor];
};

const isEmpty = (value: unknown) => value === null || value === undefined || Number.isNaN(value);

const createDefaultCompare = (locale?: string) => {
    // Numeric, so "Item 2" comes before "Item 10".
    const collator = new Intl.Collator(locale, { numeric: true });
    return (a: unknown, b: unknown): number => {
        if (typeof a === 'string' && typeof b === 'string') return collator.compare(a, b);
        if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
        if (typeof a === typeof b && typeof a !== 'object') {
            const [x, y] = [a as number, b as number];
            if (x === y) return 0;
            return x < y ? -1 : 1;
        }
        return collator.compare(String(a), String(b));
    };
};

/** The order `sort` puts `rows` in, as indexes into `rows`, or null when nothing sorts them. */
export const sortOrder = (rows: readonly unknown[], columns: readonly AnyColumn[], sort: DataGridSort, locale?: string): number[] | null => {
    const keys = sort.flatMap(({ columnId, direction }) => {
        const column = columns.find(({ id }) => id === columnId);
        return column?.accessor === undefined ? [] : [{ column, sign: direction === 'ascending' ? 1 : -1 }];
    });
    if (!keys.length) return null;
    const defaultCompare = createDefaultCompare(locale);
    // Read every value once, rather than on each of the n log n comparisons.
    const values = keys.map(({ column }) => rows.map((row) => cellValue(column, row)));
    return rows.map((_, index) => index).sort((a, b) => {
        for (let key = 0; key < keys.length; key += 1) {
            const [x, y] = [values[key][a], values[key][b]];
            const [emptyX, emptyY] = [isEmpty(x), isEmpty(y)];
            if (emptyX || emptyY) {
                if (emptyX !== emptyY) return emptyX ? 1 : -1;
                continue;
            }
            const result = (keys[key].column.compare ?? defaultCompare)(x, y);
            if (result) return result * keys[key].sign;
        }
        return a - b;
    });
};

/**
 * The rows in the order the grid shows them, for paging or exporting them yourself. Ties keep
 * their original order, and empty values go last in both directions.
 */
export const sortRows = <Row, >(
    rows: readonly Row[],
    columns: readonly DataGridColumn<Row>[],
    sort: DataGridSort,
    locale?: string
): readonly Row[] => sortOrder(rows, columns as readonly AnyColumn[], sort, locale)?.map((index) => rows[index]) ?? rows;

/** The sort after a press on a column: ascending, then descending, then off. */
export const nextSort = (sort: DataGridSort, columnId: string, additive: boolean): DataGridSort => {
    const current = sort.find((entry) => entry.columnId === columnId);
    const next: DataGridSort = current?.direction === 'descending'
        ? []
        : [{ columnId, direction: current ? 'descending' : 'ascending' }];
    if (!additive) return next;
    // In place, so changing a column's direction keeps its priority.
    return current
        ? sort.flatMap((entry) => (entry.columnId === columnId ? next : [entry]))
        : [...sort, ...next];
};
