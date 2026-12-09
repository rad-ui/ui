'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import PopupBackdrop, { PopupBackdropProps } from '~/core/primitives/PopupBackdrop';
import HoverCardContext from '../contexts/HoverCardContext';

export type HoverCardBackdropProps = PopupBackdropProps;

/**
 * A layer under the hover card, for dimming or blurring the page behind it. Place it
 * inside HoverCard.Portal, before the content. It follows the hover card's open and exit
 * states; pressing it counts as a press outside, which closes the hover card. It lets the pointer through, so moving off the trigger still closes the card.
 */
const HoverCardBackdrop = React.forwardRef<HTMLDivElement, HoverCardBackdropProps>(({ className, ...props }, ref) => {
    const { rootClass, isOpen } = useContext(HoverCardContext);
    return (
        <PopupBackdrop
            ref={ref}
            open={isOpen}
            passThrough={true}
            className={clsx(rootClass && `${rootClass}-backdrop`, className) || undefined}
            data-slot="hover-card-backdrop"
            {...props}
        />
    );
});

HoverCardBackdrop.displayName = 'HoverCardBackdrop';

export default HoverCardBackdrop;
