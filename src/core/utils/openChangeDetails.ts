import { callWithDetails, ChangeDetails, createChangeDetails } from './changeDetails';

/** Why a popup is opening or closing, passed to `onOpenChange` as its second argument. */
export type OpenChangeReason =
    | 'trigger-press'
    | 'trigger-hover'
    | 'trigger-focus'
    | 'outside-press'
    | 'escape-key'
    | 'focus-out'
    | 'close-press'
    | 'item-press'
    | 'list-navigation'
    | 'imperative-action'
    | 'none';

export type OpenChangeDetails = ChangeDetails<OpenChangeReason>;

export const createOpenChangeDetails = (reason: OpenChangeReason, event?: Event): OpenChangeDetails => (
    createChangeDetails(reason, event)
);

/** Maps Floating UI's open-change reasons onto the public ones. */
export const fromFloatingReason = (reason?: string): OpenChangeReason => {
    switch (reason) {
    case 'click':
    case 'reference-press':
        return 'trigger-press';
    case 'hover':
    case 'safe-polygon':
        return 'trigger-hover';
    case 'focus':
        return 'trigger-focus';
    case 'outside-press':
        return 'outside-press';
    case 'escape-key':
        return 'escape-key';
    case 'focus-out':
        return 'focus-out';
    case 'list-navigation':
        return 'list-navigation';
    default:
        return 'none';
    }
};

/** Calls a consumer's onOpenChange; only handlers that take two arguments get the details. */
export const callOpenChange = callWithDetails<boolean, OpenChangeDetails>;
