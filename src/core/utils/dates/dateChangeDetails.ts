import type { ChangeDetails } from '~/core/utils/changeDetails';

/** Why a date changed, passed to `onValueChange` as part of its second argument. */
export type DateChangeReason =
    /** A day was picked in the calendar. */
    | 'item-press'
    /** Typing in a segment. */
    | 'input-change'
    /** A segment was emptied, so there's no full date any more. */
    | 'input-clear'
    | 'input-paste'
    /** A year still being typed settled when its segment was left (or Enter was pressed). */
    | 'input-blur'
    /** An arrow, Home, End, Page Up or Page Down in a segment. */
    | 'keyboard'
    | 'clear-press'
    /** The owning form was reset. */
    | 'form-reset';

export type DateChangeDetails = ChangeDetails<DateChangeReason>;
