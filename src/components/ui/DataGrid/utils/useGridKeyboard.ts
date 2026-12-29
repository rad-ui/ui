import type * as React from 'react';
import type { DataGridSelectionMode } from '../types';
import type { DataGridContextValue } from '../context/DataGridContext';
import type { CellPosition, GridFocus } from './gridFocus';
import type { useRowSelection } from './useRowSelection';
import { isInteractivePress, needsArrowKeys } from './widgets';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';

const RESIZE_STEP = 10;
const LARGE_RESIZE_STEP = 50;

type ResizeKey = { key: string; shiftKey: boolean };

/** Pixels an arrow key moves a column edge: the edge follows the arrow, whichever side it is on. */
export const resizeKeyDelta = ({ key, shiftKey }: ResizeKey, rtl: boolean, atStart: boolean): number => {
    if (key !== KEYBOARD_KEYS.ARROW_LEFT && key !== KEYBOARD_KEYS.ARROW_RIGHT) return 0;
    const forward = (key === KEYBOARD_KEYS.ARROW_RIGHT) !== rtl;
    return (forward !== atStart ? 1 : -1) * (shiftKey ? LARGE_RESIZE_STEP : RESIZE_STEP);
};

type Options = {
    focus: GridFocus;
    rtl: boolean;
    selectionMode: DataGridSelectionMode;
    selection: Pick<ReturnType<typeof useRowSelection>, 'pick' | 'extendFrom' | 'setAll'>;
} & Pick<DataGridContextValue, 'resizeColumn' | 'measureColumn' | 'commitColumnWidths'>;

/** The grid's own key, focus and press handling. Events from popups opened in a cell bubble here through React and are ignored. */
export const useGridKeyboard = ({ focus, rtl, selectionMode, selection, resizeColumn, measureColumn, commitColumnWidths }: Options) => {
    const inGrid = (event: React.SyntheticEvent) => event.currentTarget.contains(event.target as Node);

    /** Keys while focus is on a widget the user went into, not on the cell. */
    const handleInsideCell = (event: React.KeyboardEvent, cell: HTMLElement) => {
        const target = event.target as HTMLElement;
        const widgets = focus.widgetsOf(cell);
        const index = widgets.indexOf(target);
        const move = (step: number) => {
            const next = widgets[index + step];
            if (index < 0 || !next) return;
            event.preventDefault();
            next.focus();
        };
        switch (event.key) {
        case KEYBOARD_KEYS.ESCAPE:
        case 'F2':
            event.preventDefault();
            // The cell took it, so it must not also close a dialog around the grid.
            event.stopPropagation();
            focus.focusTargetOf(cell).focus({ preventScroll: true });
            break;
        // Past the last widget Tab leaves the grid, and before the first it returns to the cell.
        case KEYBOARD_KEYS.TAB:
            move(event.shiftKey ? -1 : 1);
            break;
        case KEYBOARD_KEYS.ARROW_DOWN:
        case KEYBOARD_KEYS.ARROW_UP:
        case KEYBOARD_KEYS.ARROW_LEFT:
        case KEYBOARD_KEYS.ARROW_RIGHT:
            // With a modifier they are the browser's: Alt+Left goes back.
            if (needsArrowKeys(target) || event.altKey || event.ctrlKey || event.metaKey) break;
            move(event.key === KEYBOARD_KEYS.ARROW_DOWN || event.key === (rtl ? KEYBOARD_KEYS.ARROW_LEFT : KEYBOARD_KEYS.ARROW_RIGHT) ? 1 : -1);
            break;
        }
    };

    const handleResizeShortcut = (event: React.KeyboardEvent, { columnId }: CellPosition) => {
        const placed = focus.columnOf(columnId);
        const delta = resizeKeyDelta(event, rtl, placed?.pin === 'end');
        if (!placed?.column.resizable || !delta) return;
        // Alt+Arrow is also the browser's Back and Forward.
        event.preventDefault();
        resizeColumn(columnId, measureColumn(columnId) + delta, 'keyboard', event.nativeEvent);
        commitColumnWidths(columnId, 'keyboard', event.nativeEvent);
    };

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (!inGrid(event)) return;
        const cell = focus.cellOf(event.target);
        if (!cell) return;
        const { element, position } = cell;
        const target = event.target as HTMLElement;
        const direct = focus.focusTargetOf(element);
        if (target !== element && target !== direct) {
            handleInsideCell(event, element);
            return;
        }
        const { key, shiftKey } = event;
        const edge = event.ctrlKey || event.metaKey;
        if (event.altKey) {
            if (position.rowId === null && !edge) handleResizeShortcut(event, position);
            return;
        }

        if (key === 'F2' || (key === KEYBOARD_KEYS.ENTER && target === element)) {
            const widgets = focus.widgetsOf(element);
            const next = widgets[widgets.indexOf(target) + 1];
            if (next) {
                event.preventDefault();
                next.focus();
            }
            return;
        }

        const { rowId } = position;
        if (selectionMode !== 'none' && rowId !== null && key === KEYBOARD_KEYS.SPACE && (shiftKey || target === element)) {
            event.preventDefault();
            selection.pick(rowId, false, 'keyboard', event.nativeEvent);
            return;
        }
        if (selectionMode === 'multiple' && edge && !shiftKey && key.toLowerCase() === 'a') {
            event.preventDefault();
            selection.setAll(true, 'keyboard', event.nativeEvent);
            return;
        }

        const vertical = key === KEYBOARD_KEYS.ARROW_DOWN || key === KEYBOARD_KEYS.ARROW_UP;
        // Ctrl+Arrow and Ctrl+Page keys belong to the browser and assistive technology.
        if (edge && key !== KEYBOARD_KEYS.HOME && key !== KEYBOARD_KEYS.END) return;
        const next = focus.destination(position, key, { edge, rtl });
        if (!next) return;
        event.preventDefault();
        if (vertical && shiftKey && selectionMode === 'multiple' && rowId !== null) {
            // A range stays in the rows; it doesn't run into the header.
            if (next.rowId === null || next.rowId === rowId) return;
            selection.extendFrom(rowId, next.rowId, event.nativeEvent);
        }
        focus.focusCell(next);
    };

    const onFocus = (event: React.FocusEvent) => {
        if (!inGrid(event)) return;
        focus.hasFocus = true;
        const { pressing } = focus;
        focus.pressing = false;
        const cell = focus.cellOf(event.target);
        if (!cell) {
            // The grid itself was focused, by a press on its empty space for example.
            const active = focus.getActive();
            if (event.target === event.currentTarget && active) focus.focusCell(active, !pressing);
            return;
        }
        focus.setActive(cell.position);
        const target = focus.focusTargetOf(cell.element);
        if (event.target === cell.element && target !== cell.element) target.focus({ preventScroll: true });
        // Tab leaves a cell under the sticky header or a pinned column where it is.
        if (!pressing) focus.scrollIntoView(cell.element);
    };

    const onBlur = (event: React.FocusEvent) => {
        if (!inGrid(event) || event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        focus.hasFocus = false;
        focus.pressing = false;
        focus.stopFollowing();
    };

    const onMouseDown = (event: React.MouseEvent) => {
        if (!inGrid(event)) return;
        focus.stopFollowing();
        focus.pressing = true;
        const cell = focus.cellOf(event.target);
        if (!cell || cell.position.rowId === null || !event.shiftKey || selectionMode !== 'multiple') return;
        if (isInteractivePress(event.target, cell.element, focus.managed)) return;
        // Shift+press selects rows; keep the browser from selecting the text between.
        // The row press reads the active row as its anchor, so focus moves after it, on click.
        event.preventDefault();
    };

    return { onKeyDown, onFocus, onBlur, onMouseDown };
};
