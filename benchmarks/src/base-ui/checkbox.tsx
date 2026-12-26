import { Checkbox } from '@base-ui/react/checkbox';

export default function CheckboxFixture() {
    return (
        <Checkbox.Root aria-label="Accept terms">
            <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>
    );
}
