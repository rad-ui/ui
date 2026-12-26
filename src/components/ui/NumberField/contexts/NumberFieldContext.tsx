import React from 'react';
import type { ValueCommitDetails } from '~/core/utils/changeDetails';

export type NumberFieldStepDirection = 'increment' | 'decrement';
/** `small` is the regular step, `large` is Shift (or PageUp/PageDown) and `fine` is Alt/Option. */
export type NumberFieldStepType = 'small' | 'large' | 'fine';

/** The step type a key or pointer event asks for: Shift for `largeStep`, Alt/Option for `smallStep`. */
export const getStepType = (event: { shiftKey: boolean; altKey: boolean }): NumberFieldStepType => {
    if (event.shiftKey) return 'large';
    if (event.altKey) return 'fine';
    return 'small';
};

/** Where a change came from, for the `details` of `onValueChange` and `onValueCommit`. */
export type NumberFieldChangeSource = ValueCommitDetails;

export type NumberFieldStep = NumberFieldChangeSource & {
    direction: NumberFieldStepDirection;
    type: NumberFieldStepType;
    /** How many steps to take at once. Defaults to 1. */
    count?: number;
};

export type NumberFieldContextType = {
  inputValue: number|'';
  handleOnChange: (input: number|'', source: NumberFieldChangeSource) => void;
  /** Returns whether the value changed. */
  handleStep: (step: NumberFieldStep) => boolean;
  /** Clamps the current value into [min, max] (and rounds typed text to the format's precision), then reports it. */
  commitValue: (source: NumberFieldChangeSource, typed?: boolean) => void;
  /** Jumps to min (`'min'`) or max (`'max'`) when that bound is defined. */
  setToBound: (bound: 'min' | 'max', source: NumberFieldChangeSource) => void;
  /** Reports the value to `onValueCommit` if it changed since the last report. */
  notifyCommit: (source: NumberFieldChangeSource) => void;
  /** Goes up each time something other than typing sets the value, so the input can drop typed text. */
  syncCount: number;
  canIncrement: boolean;
  canDecrement: boolean;
  id?: string;
  name?: string;
  min?: number;
  max?: number;
  step: number | 'any';
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  rootClass?: string;
  format?: Intl.NumberFormatOptions;
  locale?: Intl.LocalesArgument;
  allowWheelScrub?: boolean;
  allowOutOfRange?: boolean;
  form?: string;
  inputRef?: React.Ref<HTMLInputElement>;
  /** The visible input, for the parts that move focus to it. */
  visibleInputRef: React.MutableRefObject<HTMLInputElement | null>;
  /** Focuses the visible input, so the keyboard carries on where the pointer left off. */
  focusInput: () => void;
  /** Inside Field.Root: the field's data-* state, for the input. */
  fieldStateAttributes?: Record<string, string> | null;
  /** True while a ScrubArea is being dragged. */
  scrubbing?: boolean;
  setScrubbing?: (scrubbing: boolean) => void;
};

const NumberFieldContext = React.createContext<NumberFieldContextType | null>(null);

export default NumberFieldContext;
