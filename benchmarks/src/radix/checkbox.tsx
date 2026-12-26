import { Checkbox } from 'radix-ui';

export default function CheckboxFixture() {
    return (
        <Checkbox.Root aria-label="Accept terms">
            <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>
    );
}
