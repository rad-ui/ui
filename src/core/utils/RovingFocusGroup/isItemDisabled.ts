/**
 * Whether an item can't take focus: its child was given `disabled`, or the element itself is
 * natively disabled (by a prop further down, or by a `<fieldset disabled>` around it).
 */
export const isItemDisabled = (node: HTMLElement) => (
    node.getAttribute('data-child-disabled') === 'true' || node.matches(':disabled')
);
