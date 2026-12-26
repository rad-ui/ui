import createStepper, { NumberFieldStepperElement, NumberFieldStepperProps } from './NumberFieldStepper';

export type NumberFieldIncrementElement = NumberFieldStepperElement;
export type NumberFieldIncrementProps = NumberFieldStepperProps;

const NumberFieldIncrement = createStepper('increment', 'NumberFieldIncrement');

export default NumberFieldIncrement;
