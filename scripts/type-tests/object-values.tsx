import React from 'react';
import Select from '@radui/ui/Select';
import Combobox from '@radui/ui/Combobox';

type Plan = { id: number; name: string };
const plans: Plan[] = [{ id: 1, name: 'Free' }];

// Object values: the callbacks get the object, or null once cleared.
const [plan, setPlan] = React.useState<Plan | null>(null);
<Select.Root value={plan} onValueChange={setPlan} itemToStringLabel={(item) => item.name} itemToStringValue={(item) => String(item.id)}>
    <Select.Trigger renderValue={(value: Plan, label: string) => `${value.name} ${label}`} />
    <Select.Item value={plans[0]}>Free</Select.Item>
</Select.Root>;
<Select.Root defaultValue={plans[0]} onValueChange={(value, details) => { value?.name.trim(); details.cancel(); }} />;
// @ts-expect-error The value can be null.
<Select.Root defaultValue={plans[0]} onValueChange={(value) => { value.name.trim(); }} />;
<Combobox.Root multiple defaultValue={plans} onValueChange={(values) => { values.map((value) => value.name); }} isItemEqualToValue={(a, b) => a.id === b.id} />;
<Combobox.Root defaultValue={1} onValueChange={(value) => { value?.toFixed(); }} />;

// Strings keep their types, inline and through wrappers.
const [text, setText] = React.useState('');
<Select.Root value={text} onValueChange={setText} />;
<Select.Root value={text} onValueChange={(value) => { value.toUpperCase(); }} />;
<Combobox.Root multiple defaultValue={['a']} onValueChange={(values: string[]) => { values.join(); }} />;
const Wrapper = (props: React.ComponentProps<typeof Select.Root>) => <Select.Root {...props} />;
<Wrapper value="a" onValueChange={(value: string) => { value.trim(); }} />;
