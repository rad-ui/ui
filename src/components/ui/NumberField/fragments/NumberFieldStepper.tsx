import React, { useContext, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import NumberFieldContext, { NumberFieldStepDirection } from '../contexts/NumberFieldContext';
import clsx from 'clsx';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useStepperButton } from './useStepperButton';

export type NumberFieldStepperElement = ElementRef<'button'>;
export type NumberFieldStepperProps = ComponentPropsWithoutRef<'button'>;

const DEFAULT_LABELS = { increment: 'Increase', decrement: 'Decrease' };

/** Whether the children hold any text, which then names the button. An icon alone doesn't. */
const hasText = (children: React.ReactNode): boolean => React.Children.toArray(children).some((child) => (
    React.isValidElement<{ children?: React.ReactNode }>(child) ? hasText(child.props.children) : String(child).trim() !== ''
));

/** The increment and decrement buttons, which differ only in direction and names. */
const createStepper = (direction: NumberFieldStepDirection, displayName: string) => {
    const Stepper = forwardRef<NumberFieldStepperElement, NumberFieldStepperProps>(({
        children, className, style, disabled: disabledProp,
        onMouseDown, onPointerDown, onPointerMove, onPointerLeave, onContextMenu, onClick,
        ...props
    }, ref) => {
        const context = useContext(NumberFieldContext);
        const canStep = direction === 'increment' ? context?.canIncrement : context?.canDecrement;
        const enabled = !disabledProp && Boolean(canStep);
        const stepper = useStepperButton(direction, enabled, context);
        if (!context) {
            console.error(`${displayName} must be used within a NumberField`);
            return null;
        }
        const { rootClass, id, readOnly } = context;

        return (
            <button
                ref={ref}
                type="button"
                className={clsx(rootClass && `${rootClass}-${direction}`, className)}
                disabled={!enabled}
                aria-label={props['aria-labelledby'] || hasText(children) ? undefined : DEFAULT_LABELS[direction]}
                aria-controls={id}
                {...props}
                // Holding must not select text or open the iOS callout.
                style={{ userSelect: 'none', WebkitUserSelect: 'none', ...style }}
                data-slot={`number-field-${direction}`}
                data-disabled={enabled ? undefined : ''}
                data-readonly={readOnly ? '' : undefined}
                // The arrow keys do this in the input, so the buttons stay out of the tab order.
                tabIndex={-1}
                onPointerDown={composeEventHandlers(onPointerDown, stepper.onPointerDown)}
                onPointerMove={composeEventHandlers(onPointerMove, stepper.onPointerMove)}
                onPointerLeave={composeEventHandlers(onPointerLeave, stepper.onPointerLeave, { checkForDefaultPrevented: false })}
                onContextMenu={composeEventHandlers(onContextMenu, stepper.onContextMenu)}
                onClick={composeEventHandlers(onClick, stepper.onClick)}
                // A press moves focus to the input, not to the button.
                onMouseDown={composeEventHandlers(onMouseDown, (event: React.MouseEvent) => event.preventDefault())}
            >
                {children}
            </button>
        );
    });
    Stepper.displayName = displayName;
    return Stepper;
};

export default createStepper;
