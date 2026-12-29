'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef, ForwardRefExoticComponent, RefAttributes } from 'react';
import SliderRoot from './fragments/SliderRoot';
import SliderTrack from './fragments/SliderTrack';
import SliderThumb from './fragments/SliderThumb';
import SliderRange from './fragments/SliderRange';
import SliderMarks from './fragments/SliderMarks';
import SliderRangeSlider from './fragments/SliderRangeSlider';
import SliderValue from './fragments/SliderValue';
import SliderLabel from './fragments/SliderLabel';
import type { ValueChangeDetails, ValueCommitDetails } from '~/core/utils/changeDetails';

export type SliderElement = ElementRef<'div'>;

const getThumbName = (index: number, count: number) => {
    if (count === 2) return index === 0 ? 'minimum' : 'maximum';
    return `${index + 1} of ${count}`;
};
export type SliderProps = {
    defaultValue?: number | number[];
    value?: number | number[];
    onValueChange?: (value: number | number[], details: ValueChangeDetails) => void;
    onValueCommit?: (value: number | number[], details: ValueCommitDetails) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    name?: string;
    orientation?: 'horizontal' | 'vertical';
    /** `edge` keeps the whole thumb inside the track at the ends. */
    thumbAlignment?: 'center' | 'edge';
    pageStepMultiplier?: number;
    /** In a range slider, the smallest number of steps kept between neighbouring thumbs. */
    minStepsBetweenValues?: number;
    showStepMarks?: boolean;
    formatValue?: (value: number) => string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
} & Omit<ComponentPropsWithoutRef<'div'>, 'value' | 'defaultValue' | 'onValueChange'>;

type SliderComponent = ForwardRefExoticComponent<SliderProps & RefAttributes<SliderElement>> & {
    Root: typeof SliderRoot;
    Track: typeof SliderTrack;
    Range: typeof SliderRange;
    Thumb: typeof SliderThumb;
    Marks: typeof SliderMarks;
    RangeSlider: typeof SliderRangeSlider;
    Value: typeof SliderValue;
    Label: typeof SliderLabel;
};

const Slider = forwardRef<SliderElement, SliderProps>((props, ref) => {
    // Provide a sensible default implementation
    const {
        defaultValue,
        min = 0,
        max = 100,
        step = 1,
        orientation = 'horizontal',
        formatValue,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledby,
        ...restProps
    } = props;

    // An array value renders one thumb per entry (e.g. `[20, 80]` is a two-thumb range).
    const initialValue = props.value ?? defaultValue;
    const thumbCount = Array.isArray(initialValue) ? Math.max(initialValue.length, 1) : 1;

    return (
        <Slider.Root
            ref={ref}
            defaultValue={defaultValue}
            min={min}
            max={max}
            step={step}
            orientation={orientation}
            formatValue={formatValue}
            {...restProps}
        >
            {thumbCount > 1 ? (
                <>
                    <Slider.Track>
                        <Slider.Range />
                    </Slider.Track>
                    {Array.from({ length: thumbCount }, (_, index) => (
                        <Slider.Thumb
                            key={index}
                            index={index}
                            aria-label={ariaLabel ? `${ariaLabel} ${getThumbName(index, thumbCount)}` : undefined}
                            aria-labelledby={ariaLabelledby}
                        />
                    ))}
                </>
            ) : (
                <Slider.Track>
                    <Slider.Range>
                        <Slider.Thumb
                            aria-label={ariaLabel}
                            aria-labelledby={ariaLabelledby}
                        />
                    </Slider.Range>
                </Slider.Track>
            )}
        </Slider.Root>
    );
}) as SliderComponent;

Slider.displayName = 'Slider';

Slider.Root = SliderRoot;
Slider.Track = SliderTrack;
Slider.Range = SliderRange;
Slider.Thumb = SliderThumb;
Slider.Marks = SliderMarks;
Slider.RangeSlider = SliderRangeSlider;
Slider.Value = SliderValue;
Slider.Label = SliderLabel;

export type { SliderRootProps } from './fragments/SliderRoot';
export type { SliderTrackProps } from './fragments/SliderTrack';
export type { SliderRangeProps } from './fragments/SliderRange';
export type { SliderThumbProps } from './fragments/SliderThumb';
export type { SliderMarksProps } from './fragments/SliderMarks';
export type { SliderRangeSliderProps } from './fragments/SliderRangeSlider';
export type { SliderValueProps } from './fragments/SliderValue';
export type { SliderLabelProps } from './fragments/SliderLabel';
// Named part exports let React Server Components use `import * as Slider from '@radui/ui/Slider'`;
// property access on the default export is undefined across the client boundary.
export {
    SliderRoot as Root,
    SliderTrack as Track,
    SliderRange as Range,
    SliderThumb as Thumb,
    SliderMarks as Marks,
    SliderRangeSlider as RangeSlider,
    SliderValue as Value,
    SliderLabel as Label
};

export default Slider;
