import React from 'react';
import Combobox from '@radui/ui/Combobox';
import Select from '@radui/ui/Select';
import Autocomplete from '@radui/ui/Autocomplete';
import DropdownMenu from '@radui/ui/DropdownMenu';
import ContextMenu from '@radui/ui/ContextMenu';

type Plan = { id: number; name: string };
const plans: Plan[] = [{ id: 1, name: 'Free' }];

const Rows = () => {
    const items = Combobox.useFilteredItems<Plan>();
    Combobox.useScrollToHighlighted((index) => { index.toFixed(); });
    // @ts-expect-error Entries have the type that was asked for.
    items[0].missing;
    return <>{items.map((plan) => <Combobox.Item key={plan.id} value={plan}>{plan.name}</Combobox.Item>)}</>;
};
<Combobox.Root virtualized items={plans} defaultValue={plans[0]} itemToStringLabel={(plan) => plan.name} isItemDisabled={(plan: Plan) => plan.id > 1}>
    <Combobox.Content><Rows /></Combobox.Content>
</Combobox.Root>;
<Combobox.Root inline grid columns={4}><Combobox.Row index={0}><Combobox.Item value="a">A</Combobox.Item></Combobox.Row></Combobox.Root>;
<Combobox.Root multiple defaultValue={['a']}>
    <Combobox.Chips>{(chip) => <Combobox.Chip>{chip.label}<Combobox.ChipRemove aria-label="Remove" /></Combobox.Chip>}</Combobox.Chips>
    <Combobox.Chips><Combobox.Chip value="a" /></Combobox.Chips>
</Combobox.Root>;
<Select.Root virtualized items={['a']}><Select.Content><Select.Search aria-label="Search" /><Select.Empty>None</Select.Empty></Select.Content></Select.Root>;
<Autocomplete.Root virtualized items={['a']}><Autocomplete.Row /></Autocomplete.Root>;
<DropdownMenu.Content>
    <DropdownMenu.Search value="" onValueChange={(text) => { text.trim(); }} filter={(label, query) => label.startsWith(query)} autoHighlight="always" />
    <DropdownMenu.Empty>None</DropdownMenu.Empty>
</DropdownMenu.Content>;
<ContextMenu.Content><ContextMenu.Search filter={null} /><ContextMenu.Empty /></ContextMenu.Content>;
