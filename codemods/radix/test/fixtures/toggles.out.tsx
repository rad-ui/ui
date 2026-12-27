import * as Checkbox from '@radui/ui/Checkbox';
import * as RadioGroup from '@radui/ui/RadioGroup';
import * as Switch from '@radui/ui/Switch';
import * as ToggleGroup from '@radui/ui/ToggleGroup';
import { useState } from 'react';

export const Settings = () => {
    const [checked, setChecked] = useState<boolean | "indeterminate">(false);
    const [align, setAlign] = useState('left');
    return (
        <form>
            <Checkbox.Root checked={checked} onCheckedChange={setChecked}>
                <Checkbox.Indicator>✓</Checkbox.Indicator>
            </Checkbox.Root>
            <Checkbox.Root onCheckedChange={(next: boolean) => console.log(next)} />
            <RadioGroup.Root defaultValue="a" onValueChange={(value: 'a' | 'b') => console.log(value)}>
                <RadioGroup.Item value="a"><RadioGroup.Indicator /></RadioGroup.Item>
            </RadioGroup.Root>
            <Switch.Root name="on"><Switch.Thumb /></Switch.Root>
            <ToggleGroup.Root type="single" value={align} onValueChange={([value = ""]) => value && setAlign(value)}>
                <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
            </ToggleGroup.Root>
            <ToggleGroup.Root type="multiple" onValueChange={(values) => values.join()}>
                <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
            </ToggleGroup.Root>
        </form>
    );
};
