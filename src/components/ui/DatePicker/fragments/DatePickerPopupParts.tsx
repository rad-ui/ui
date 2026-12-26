'use client';

import React, { forwardRef } from 'react';
import clsx from 'clsx';
import PopoverPrimitive from '~/core/primitives/Popover';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerPortalProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Portal>;

/** Renders the popup at the end of the theme's container, or in `container`. */
export const DatePickerPortal = (props: DatePickerPortalProps) => <PopoverPrimitive.Portal {...props} />;
DatePickerPortal.displayName = 'DatePickerPortal';

export type DatePickerArrowProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Arrow>;

/** An arrow pointing from the popup to the picker. */
export const DatePickerArrow = forwardRef<React.ElementRef<typeof PopoverPrimitive.Arrow>, DatePickerArrowProps>(({ className, ...props }, ref) => {
    const { rootClass } = useDatePickerContext('Arrow');
    return <PopoverPrimitive.Arrow ref={ref} className={clsx(rootClass && `${rootClass}-arrow`, className) || undefined} data-slot="date-picker-arrow" {...props} />;
});
DatePickerArrow.displayName = 'DatePickerArrow';

export type DatePickerCloseProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Close>;

/** Closes the popup, keeping the date. */
export const DatePickerClose = forwardRef<React.ElementRef<typeof PopoverPrimitive.Close>, DatePickerCloseProps>(({ className, ...props }, ref) => {
    const { rootClass } = useDatePickerContext('Close');
    return <PopoverPrimitive.Close ref={ref} className={clsx(rootClass && `${rootClass}-close`, className) || undefined} data-slot="date-picker-close" {...props} />;
});
DatePickerClose.displayName = 'DatePickerClose';
