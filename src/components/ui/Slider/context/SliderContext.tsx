import { createContext, RefObject } from 'react';
import type { ValueChangeDetails, ValueCommitDetails } from '~/core/utils/changeDetails';

type SliderContextType = {
    rootClass: string;
    value: number | number[];
    /** Returns false when `onValueChange` cancelled the change. */
    setValue: (value: number | number[], details: ValueChangeDetails) => boolean;
    /** Reports the current value to `onValueCommit`. */
    commitValue: (details: ValueCommitDetails) => void;
    minValue: number;
    maxValue: number;
    step: number;
    name?: string;
    isDragging: boolean;
    setDragging: (dragging: boolean) => void;
    disabled: boolean;
    orientation: 'horizontal' | 'vertical';
    /** True when the slider lays out right-to-left, so horizontal positions are mirrored. */
    isRtl: boolean;
    /** `edge` keeps thumbs inside the track at the ends. */
    thumbAlignment: 'center' | 'edge';
    pageStepMultiplier: number;
    /** Smallest gap between neighbouring thumbs, in steps. */
    minStepsBetweenValues: number;
    showStepMarks: boolean;
    formatValue?: (value: number) => string;
    rootRef: RefObject<HTMLDivElement>;
    thumbRefs?: RefObject<HTMLDivElement>[];
    registerThumbRef?: (index: number, thumbRef: RefObject<HTMLDivElement>) => void;
    getCollisionBehavior?: () => 'none' | 'push' | 'swap';
    /** Tells the root about a thumb's own `disabled`. */
    setThumbDisabled?: (index: number, disabled: boolean) => void;
    form?: string;
    focusThumb?: (index: number) => void;
    /** Id of a mounted Slider.Label; the root and thumbs point aria-labelledby at it. */
    labelId?: string;
    setLabelId?: (id: string | undefined) => void;
};

export const SliderContext = createContext<SliderContextType>({
    rootClass: '',
    value: 0,
    setValue: () => false,
    commitValue: () => {},
    minValue: 0,
    maxValue: 100,
    step: 1,
    name: undefined,
    isDragging: false,
    setDragging: () => {},
    disabled: false,
    orientation: 'horizontal',
    isRtl: false,
    thumbAlignment: 'center',
    pageStepMultiplier: 10,
    minStepsBetweenValues: 0,
    showStepMarks: false,
    formatValue: undefined,
    rootRef: { current: null },
    thumbRefs: undefined,
    registerThumbRef: undefined
});
