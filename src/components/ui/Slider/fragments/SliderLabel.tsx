'use client';
import React, { forwardRef, useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { SliderContext } from '../context/SliderContext';

export type SliderLabelProps = React.ComponentPropsWithoutRef<typeof Primitive.div>;

/**
 * A visible label for the slider. It names the slider group and every thumb,
 * and clicking it focuses the first thumb.
 */
const SliderLabel = forwardRef<HTMLDivElement, SliderLabelProps>(({ className, id: idProp, onClick, ...props }, ref) => {
    const { rootClass, setLabelId, focusThumb, disabled, orientation } = useContext(SliderContext);
    const generatedId = React.useId();
    const id = idProp ?? generatedId;

    useLayoutEffect(() => {
        setLabelId?.(id);
        return () => setLabelId?.(undefined);
    }, [id, setLabelId]);

    return (
        <Primitive.div
            ref={ref}
            id={id}
            className={clsx(rootClass && `${rootClass}-label`, className)}
            data-slot="slider-label"
            data-disabled={disabled ? '' : undefined}
            data-orientation={orientation}
            {...props}
            onClick={(event: React.MouseEvent<HTMLDivElement>) => {
                onClick?.(event);
                if (!event.defaultPrevented && !disabled) focusThumb?.(0);
            }}
        />
    );
});

SliderLabel.displayName = 'SliderLabel';

export default SliderLabel;
