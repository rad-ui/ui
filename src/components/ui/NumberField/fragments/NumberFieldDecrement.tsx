import createStepper, { NumberFieldStepperElement, NumberFieldStepperProps } from './NumberFieldStepper';

export type NumberFieldDecrementElement = NumberFieldStepperElement;
export type NumberFieldDecrementProps = NumberFieldStepperProps;

const NumberFieldDecrement = createStepper('decrement', 'NumberFieldDecrement');

export default NumberFieldDecrement;
