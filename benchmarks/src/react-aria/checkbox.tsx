import { Checkbox } from 'react-aria-components';

export default function CheckboxFixture() {
    return (
        <Checkbox aria-label="Accept terms">
            {({ isSelected }) => isSelected && <span aria-hidden>✓</span>}
        </Checkbox>
    );
}
