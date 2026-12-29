// The same shape as `~/core/utils/changeDetails` in #2385, which main doesn't have yet. When both
// are in, import `ChangeDetails` and `createChangeDetails` from there and delete them here.

/** Second argument of the grid's change callbacks: why the change happens, and a way to refuse it. */
export type DataGridChangeDetails<Reason extends string = string> = {
    reason: Reason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

export type DataGridSortChangeDetails = DataGridChangeDetails<'trigger-press'> & { columnId: string };
export type DataGridSelectionChangeDetails = DataGridChangeDetails<'row-press' | 'checkbox-press' | 'select-all' | 'keyboard'>;
export type DataGridResizeChangeDetails = DataGridChangeDetails<'drag' | 'keyboard' | 'escape-key'> & { columnId: string };
/** For `onColumnWidthsCommit`, which reports a finished resize: there is nothing left to cancel. */
export type DataGridResizeCommitDetails = { reason: 'drag' | 'keyboard'; event?: Event; columnId: string };
export type DataGridVisibilityChangeDetails = DataGridChangeDetails<'imperative-action'> & { columnId: string };

export const createChangeDetails = <Reason extends string>(reason: Reason, event?: Event): DataGridChangeDetails<Reason> => {
    let canceled = false;
    return {
        reason,
        event,
        cancel: () => { canceled = true; },
        get isCanceled() { return canceled; }
    };
};

/** Details of a change to one column. Assigned, not spread: a spread would freeze `isCanceled` at false. */
export const createColumnChangeDetails = <Reason extends string>(reason: Reason, event: Event | undefined, columnId: string) => (
    Object.assign(createChangeDetails(reason, event), { columnId })
);
