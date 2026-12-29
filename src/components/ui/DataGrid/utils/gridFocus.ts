import { collectWidgets, needsArrowKeys } from './widgets';
import type { PlacedColumn } from './columnLayout';

/** A cell by ids, so it stays the same cell when rows are sorted. `rowId: null` is the header row. */
export type CellPosition = { rowId: string | null; columnId: string };

type Model = {
    rowIds: readonly string[];
    indexById: Map<string, number>;
    columns: readonly PlacedColumn[];
    hasHeader: boolean;
};

const cellKey = ({ rowId, columnId }: CellPosition) => JSON.stringify([rowId, columnId]);
const sameCell = (a: CellPosition | null, b: CellPosition | null) => (
    a === b || (a !== null && b !== null && a.rowId === b.rowId && a.columnId === b.columnId)
);

const FALLBACK_PAGE = 10;

/**
 * Where focus is in the grid, and how it moves.
 *
 * The grid is one tab stop. The active cell holds it: on the cell itself, or on the widget
 * inside when the cell has exactly one that doesn't need arrow keys (a checkbox, a button, a
 * link), so users don't meet an extra step for the common case. Everything else focusable in
 * the grid is taken out of the tab order.
 *
 * It lives outside React state so an arrow key re-renders two cells, not the grid. Cells
 * subscribe to "am I active?".
 */
export class GridFocus {
    root: HTMLElement | null = null;
    header: HTMLElement | null = null;
    stickyHeader = true;
    /** Set while the grid has focus; survives the focused element being removed. */
    hasFocus = false;
    /** From a pointer press until the focus it causes: scrolling then would move the grid under the pointer. */
    pressing = false;

    private model: Model = { rowIds: [], indexById: new Map(), columns: [], hasHeader: true };
    private active: CellPosition | null = null;
    /** Where the active cell was, to pick a neighbour when its row or column goes away. */
    private lastIndex = { row: -1, column: 0 };
    private pending: CellPosition | null = null;
    /** Keep this cell on screen while heights around it are still being measured. */
    private following: CellPosition | null = null;
    private readonly listeners = new Set<() => void>();
    private readonly cells = new Map<string, HTMLElement>();
    private readonly positions = new WeakMap<Element, CellPosition>();
    readonly managed = new WeakSet<Element>();
    readonly resizeHandles = new WeakSet<Element>();

    subscribe = (listener: () => void) => {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    };

    /** The active cell; before any interaction, the first cell of the grid. */
    getActive = (): CellPosition | null => {
        if (this.active) return this.active;
        const column = this.model.columns[0];
        if (!column) return null;
        if (this.model.hasHeader) return this.at(-1, 0);
        return this.model.rowIds.length ? this.at(0, 0) : null;
    };

    getActiveRowId = () => this.active?.rowId ?? null;

    isActive = (rowId: string | null, columnId: string) => {
        const active = this.getActive();
        return active !== null && active.rowId === rowId && active.columnId === columnId;
    };

    /** Takes the rows and columns to move through; called while rendering, so cells read the current ones. */
    setModel(model: Model) {
        this.model = model;
    }

    /** After rows or columns changed: if the active cell is gone, move to its nearest neighbour. */
    reconcile() {
        const { active, model } = this;
        if (active) {
            const { row, column } = this.indexOf(active);
            const missingRow = row < (model.hasHeader ? -1 : 0);
            if (missingRow || column < 0) {
                const next = this.clamp(missingRow ? this.lastIndex.row : row, column < 0 ? this.lastIndex.column : column);
                this.setActive(next);
            } else {
                this.lastIndex = { row, column };
            }
        }
        // The default tab stop depends on the rows and columns, not only on the active cell.
        this.notify();
        this.recoverFocus();
    }

    /** The focused element was removed, or disabled, while the grid had focus: focus the active cell. */
    private recoverFocus() {
        const document = this.root?.ownerDocument;
        if (!this.hasFocus || !document) return;
        const focused = document.activeElement;
        // A control that was just disabled or hidden still counts as focused until the browser's next frame.
        const losing = focused !== null && this.root?.contains(focused) && (focused.matches(':disabled') || focused.closest('[hidden], [inert]') !== null);
        if (focused && focused !== document.body && !losing) return;
        const next = this.getActive();
        if (next) this.focusCell(next);
    }

    setActive(position: CellPosition | null) {
        if (position) {
            const { row, column } = this.indexOf(position);
            this.lastIndex = { row, column };
        }
        if (sameCell(position, this.active)) return;
        this.active = position;
        this.notify();
    }

    private notify() {
        this.listeners.forEach((listener) => listener());
    }

    registerCell(position: CellPosition, element: HTMLElement) {
        const key = cellKey(position);
        this.cells.set(key, element);
        this.positions.set(element, position);
        return () => {
            if (this.cells.get(key) === element) this.cells.delete(key);
            this.positions.delete(element);
        };
    }

    /** Brings the tab order inside a cell in line with whether it is active, then takes any focus meant for it. */
    syncCell(element: HTMLElement) {
        const position = this.positions.get(element);
        if (!position) return;
        const active = this.isActive(position.rowId, position.columnId);
        const widgets = collectWidgets(element, this.managed);
        const direct = this.directWidget(widgets);
        widgets.forEach((widget) => {
            this.managed.add(widget);
            this.setTabIndex(widget, active && widget === direct ? 0 : -1);
        });
        this.setTabIndex(element, active && !direct ? 0 : -1);
        if (active && sameCell(this.pending, position)) {
            this.pending = null;
            this.focusElement(element);
        }
    }

    private setTabIndex(element: HTMLElement, value: number) {
        if (element.getAttribute('tabindex') !== String(value)) element.setAttribute('tabindex', String(value));
    }

    private directWidget(widgets: HTMLElement[]) {
        const candidates = widgets.filter((widget) => !this.resizeHandles.has(widget));
        return candidates.length === 1 && !needsArrowKeys(candidates[0]) ? candidates[0] : undefined;
    }

    /** The cell an element belongs to. */
    cellOf(target: EventTarget | null): { element: HTMLElement; position: CellPosition } | null {
        let node = target as HTMLElement | null;
        while (node && node !== this.root) {
            const position = this.positions.get(node);
            if (position) return { element: node, position };
            node = node.parentElement;
        }
        return null;
    }

    columnOf(columnId: string) {
        return this.model.columns.find(({ column }) => column.id === columnId);
    }

    /** Width on screen of a column, from its header or any rendered cell. 0 when nothing is rendered. */
    cellWidth(columnId: string) {
        const cell = this.cells.get(cellKey({ rowId: null, columnId })) ??
            [...this.cells.values()].find((element) => this.positions.get(element)?.columnId === columnId);
        return cell?.offsetWidth ?? 0;
    }

    /**
     * Keeps the tab order right when cell content changes on its own: a control that mounts, or
     * becomes enabled, without its cell rendering again.
     */
    observe(root: HTMLElement) {
        if (typeof MutationObserver === 'undefined') return;
        const observer = new MutationObserver((records) => {
            const changed = new Set<HTMLElement>();
            records.forEach(({ target }) => {
                const cell = this.cellOf(target);
                if (cell) changed.add(cell.element);
            });
            changed.forEach((cell) => this.syncCell(cell));
            if (changed.size) this.recoverFocus();
        });
        observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['tabindex', 'disabled', 'hidden', 'href'] });
        root.addEventListener('wheel', this.stopFollowing, { passive: true });
        root.addEventListener('touchmove', this.stopFollowing, { passive: true });
        return () => {
            observer.disconnect();
            root.removeEventListener('wheel', this.stopFollowing);
            root.removeEventListener('touchmove', this.stopFollowing);
        };
    }

    widgetsOf(cell: HTMLElement) {
        return collectWidgets(cell, this.managed);
    }

    /** What receives focus when the user moves to the cell. */
    focusTargetOf(cell: HTMLElement) {
        return this.directWidget(this.widgetsOf(cell)) ?? cell;
    }

    focusCell(position: CellPosition, scroll = true) {
        const { row, column } = this.indexOf(position);
        // Not in the grid: making it active would leave the grid without a tab stop.
        if (column < 0 || row < (this.model.hasHeader ? -1 : 0)) return;
        this.following = position;
        const element = this.cells.get(cellKey(position));
        // Not rendered yet (virtualized): making it active renders it, and syncCell then focuses it.
        this.pending = element ? null : position;
        this.setActive(position);
        if (element) this.focusElement(element, scroll);
    }

    private focusElement(cell: HTMLElement, scroll = true) {
        // Ours, whatever press led here: the focus handler needn't scroll as well.
        this.pressing = true;
        this.focusTargetOf(cell).focus({ preventScroll: true });
        this.pressing = false;
        if (!scroll) return;
        this.scrollIntoView(cell);
        // The grid may itself be partly outside the window, or taller than it.
        cell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }

    /** Set by a virtualized body: where a row that isn't rendered is, from the top of the body. */
    rowOffset: ((index: number) => number) | null = null;
    body: HTMLElement | null = null;

    scrollToRow(rowId: string) {
        const { root, body, model } = this;
        const index = model.indexById.get(rowId);
        const columnId = model.columns[0]?.column.id;
        if (!root || index === undefined || columnId === undefined) return;
        this.stopFollowing();
        const position = { rowId, columnId };
        const cell = this.cells.get(cellKey(position));
        if (cell) {
            // Vertically only: the first column needn't come into view.
            const { scrollLeft } = root;
            this.scrollIntoView(cell);
            root.scrollLeft = scrollLeft;
            return;
        }
        if (!body || !this.rowOffset) return;
        const top = body.getBoundingClientRect().top + this.rowOffset(index);
        root.scrollTop += top - root.getBoundingClientRect().top - root.clientTop - (this.stickyHeader ? this.headerHeight() : 0);
    }

    /** The user scrolled or pressed something: stop holding the last keyboard target on screen. */
    stopFollowing = () => {
        this.following = null;
    };

    follow() {
        const cell = this.following && this.cells.get(cellKey(this.following));
        if (cell) this.scrollIntoView(cell);
    }

    /** Scrolls the grid, and only the grid, until the header and pinned columns don't cover the cell. */
    scrollIntoView(cell: HTMLElement) {
        const { root } = this;
        const position = this.positions.get(cell);
        if (!root || !position) return;
        const view = root.getBoundingClientRect();
        const box = cell.getBoundingClientRect();
        const top = view.top + root.clientTop;
        const bottom = top + root.clientHeight;
        const left = view.left + root.clientLeft;
        const right = left + root.clientWidth;

        if (position.rowId !== null) {
            const visibleTop = top + (this.stickyHeader ? this.headerHeight() : 0);
            if (box.top < visibleTop || box.height > bottom - visibleTop) root.scrollTop += box.top - visibleTop;
            else if (box.bottom > bottom) root.scrollTop += box.bottom - bottom;
        } else if (!this.stickyHeader && box.top < top) {
            root.scrollTop += box.top - top;
        }

        if (this.model.columns[this.indexOf(position).column]?.pin) return;
        const rtl = root.ownerDocument.defaultView?.getComputedStyle(root).direction === 'rtl';
        const pinned = this.pinnedWidths(position.rowId);
        const visibleLeft = left + (rtl ? pinned.end : pinned.start);
        const visibleRight = right - (rtl ? pinned.start : pinned.end);
        const tooWide = box.width > visibleRight - visibleLeft;
        // A cell wider than the space shows its start.
        if (rtl ? box.right > visibleRight || tooWide : box.right > visibleRight && !tooWide) root.scrollLeft += box.right - visibleRight;
        else if (box.left < visibleLeft || (tooWide && !rtl)) root.scrollLeft += box.left - visibleLeft;
    }

    headerHeight() {
        return this.header?.offsetHeight ?? 0;
    }

    private pinnedWidths(rowId: string | null) {
        const widths = { start: 0, end: 0 };
        this.model.columns.forEach(({ column, pin }) => {
            if (pin) widths[pin] += this.cells.get(cellKey({ rowId, columnId: column.id }))?.offsetWidth ?? 0;
        });
        return widths;
    }

    /** Row -1 is the header. */
    private indexOf({ rowId, columnId }: CellPosition) {
        return {
            row: rowId === null ? -1 : this.model.indexById.get(rowId) ?? -2,
            column: this.model.columns.findIndex(({ column }) => column.id === columnId)
        };
    }

    private at(row: number, column: number): CellPosition | null {
        const placed = this.model.columns[column];
        const rowId = row < 0 ? null : this.model.rowIds[row];
        return placed && rowId !== undefined ? { rowId, columnId: placed.column.id } : null;
    }

    private clamp(row: number, column: number): CellPosition | null {
        const { rowIds, columns, hasHeader } = this.model;
        if (!hasHeader && !rowIds.length) return null;
        return this.at(
            Math.max(hasHeader ? -1 : 0, Math.min(rowIds.length - 1, row)),
            Math.max(0, Math.min(columns.length - 1, column))
        );
    }

    /** The cell a navigation key leads to, or null when the key isn't one. */
    destination(from: CellPosition, key: string, { edge, rtl }: { edge: boolean; rtl: boolean }): CellPosition | null {
        const { row, column } = this.indexOf(from);
        const lastRow = this.model.rowIds.length - 1;
        const lastColumn = this.model.columns.length - 1;
        const firstRow = Math.min(0, lastRow);
        switch (key) {
        case 'ArrowUp': return this.clamp(row - 1, column);
        case 'ArrowDown': return this.clamp(row + 1, column);
        case 'ArrowLeft': return this.clamp(row, column + (rtl ? 1 : -1));
        case 'ArrowRight': return this.clamp(row, column + (rtl ? -1 : 1));
        case 'Home': return edge ? this.clamp(firstRow, 0) : this.clamp(row, 0);
        case 'End': return edge ? this.clamp(lastRow, lastColumn) : this.clamp(row, lastColumn);
        case 'PageDown': return this.clamp(this.pageFrom(Math.max(row, firstRow), 1), column);
        // From the first row the next page up is the header.
        case 'PageUp': return this.clamp(row <= 0 ? -1 : Math.max(0, this.pageFrom(row, -1)), column);
        default: return null;
        }
    }

    /** The row one screen away. Sums the heights of rendered rows and assumes their average for the rest. */
    private pageFrom(row: number, direction: 1 | -1) {
        const { root, model } = this;
        const columnId = model.columns[0]?.column.id;
        // A grid without a height of its own is as tall as its rows: a page is then a window's worth.
        const space = Math.min(root?.clientHeight ?? 0, root?.ownerDocument.defaultView?.innerHeight ?? Infinity) - this.headerHeight();
        if (row < 0 || space <= 0 || columnId === undefined) return row + direction * FALLBACK_PAGE;
        const heightOf = (index: number) => this.cells.get(cellKey({ rowId: model.rowIds[index], columnId }))?.offsetHeight;
        let used = heightOf(row) ?? 0;
        if (!used) return row + direction * FALLBACK_PAGE;
        let seen = 1;
        let next = row;
        while (model.rowIds[next + direction] !== undefined) {
            const height = heightOf(next + direction);
            if (height === undefined) {
                next += direction * Math.max(0, Math.floor((space - used) / (used / seen)));
                break;
            }
            if (used + height > space) break;
            used += height;
            seen += 1;
            next += direction;
        }
        // Rows taller than the grid still move by one.
        return next === row ? row + direction : next;
    }
}
