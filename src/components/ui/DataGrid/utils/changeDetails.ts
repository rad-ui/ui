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
export type DataGridVisibilityChangeDetails = DataGridChangeDetails<'imperative-action'> & { columnId: string };

export const createChangeDetails = <Reason extends string, Extra extends object>(
    reason: Reason,
    event: Event | undefined,
    extra: Extra
): DataGridChangeDetails<Reason> & Extra => {
    let canceled = false;
    // Assigned onto the object with the getter: spreading it would freeze `isCanceled` at false.
    return Object.assign({
        reason,
        event,
        cancel: () => { canceled = true; },
        get isCanceled() { return canceled; }
    }, extra);
};
