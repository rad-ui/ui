/** What every change callback's `details` has: why it changed, the event behind it, and a veto. */
export type ChangeDetails<Reason extends string = string> = {
    reason: Reason;
    /** The DOM event behind the change, when there is one. */
    event?: Event;
    /** Keep the current state: the change is ignored. */
    cancel: () => void;
    readonly isCanceled: boolean;
};

/** Why a value changed, passed to `onValueChange` and similar callbacks as part of their second argument. */
export type ValueChangeReason =
    /** Typing. */
    | 'input-change'
    /** The text was cleared. */
    | 'input-clear'
    | 'input-paste'
    /** The typed value was clamped or rounded when the field was left (or Enter was pressed). */
    | 'input-blur'
    /** A key such as an arrow, Home, End, Page Up or Page Down. */
    | 'keyboard'
    | 'increment-press'
    | 'decrement-press'
    | 'wheel'
    | 'scrub'
    /** A press on a slider's track or thumb. */
    | 'track-press'
    | 'drag'
    /** An item, tab, toggle, checkbox, radio or option was picked. */
    | 'item-press'
    | 'clear-press'
    | 'chip-remove-press'
    /** The owning form was reset. */
    | 'form-reset'
    | 'none';

export type ValueChangeDetails = ChangeDetails<ValueChangeReason>;

/** Details for callbacks that report a settled value, which there's no point in cancelling. */
export type ValueCommitDetails = {
    reason: ValueChangeReason;
    /** The DOM event that settled the value, when there is one. */
    event?: Event;
};

export const createChangeDetails = <Reason extends string>(reason: Reason, event?: Event): ChangeDetails<Reason> => {
    let canceled = false;
    return {
        reason,
        event,
        cancel: () => { canceled = true; },
        get isCanceled() { return canceled; }
    };
};

export const createValueChangeDetails = (reason: ValueChangeReason = 'none', event?: Event): ValueChangeDetails => (
    createChangeDetails(reason, event)
);

/**
 * Calls a consumer's change handler. Handlers that take one argument get just
 * the value, as before, so existing code and exact-argument test assertions
 * keep working; two-argument handlers also get the details.
 */
export const callWithDetails = <T, D>(
    handler: ((value: T, details: D) => void) | undefined,
    value: T,
    details: D
) => {
    if (!handler) return;
    if (handler.length <= 1) (handler as (value: T) => void)(value);
    else handler(value, details);
};
