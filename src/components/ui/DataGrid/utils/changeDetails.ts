import { ChangeDetails, createChangeDetails } from '~/core/utils/changeDetails';

/** Second argument of the grid's change callbacks: why the change happens, and a way to refuse it. */
export type DataGridChangeDetails<Reason extends string = string> = ChangeDetails<Reason>;

export type DataGridSortChangeDetails = DataGridChangeDetails<'trigger-press'> & { columnId: string };
export type DataGridSelectionChangeDetails = DataGridChangeDetails<'row-press' | 'checkbox-press' | 'select-all' | 'keyboard'>;
export type DataGridResizeChangeDetails = DataGridChangeDetails<'drag' | 'keyboard' | 'escape-key'> & { columnId: string };
/** For `onColumnWidthsCommit`, which reports a finished resize: there is nothing left to cancel. */
export type DataGridResizeCommitDetails = { reason: 'drag' | 'keyboard'; event?: Event; columnId: string };
export type DataGridVisibilityChangeDetails = DataGridChangeDetails<'imperative-action'> & { columnId: string };

/** Details of a change to one column. Assigned, not spread: a spread would freeze `isCanceled` at false. */
export const createColumnChangeDetails = <Reason extends string>(reason: Reason, event: Event | undefined, columnId: string) => (
    Object.assign(createChangeDetails(reason, event), { columnId })
);
