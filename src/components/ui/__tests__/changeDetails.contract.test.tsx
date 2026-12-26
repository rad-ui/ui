import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Accordion from '../Accordion/Accordion';
import Autocomplete from '../Autocomplete/Autocomplete';
import Checkbox from '../Checkbox/Checkbox';
import CheckboxGroup from '../CheckboxGroup/CheckboxGroup';
import Collapsible from '../Collapsible/Collapsible';
import Combobox from '../Combobox/Combobox';
import DropdownMenu from '../DropdownMenu/DropdownMenu';
import NumberField from '../NumberField/NumberField';
import OTPField from '../OTPField/OTPField';
import RadioGroup from '../RadioGroup/RadioGroup';
import Select from '../Select/Select';
import Slider from '../Slider/Slider';
import Switch from '../Switch/Switch';
import Tabs from '../Tabs/Tabs';
import Toggle from '../Toggle/Toggle';
import ToggleGroup from '../ToggleGroup/ToggleGroup';
import Toolbar from '../Toolbar/Toolbar';
import { ChangeDetails } from '~/core/utils/changeDetails';

// Every value callback gives a two-parameter handler `{ reason, event, cancel }`,
// `cancel()` keeps the state, and a one-parameter handler still gets the value alone.

type Handler = (value: any, details: ChangeDetails) => void;
type Case = {
    render: (onChange: Handler) => React.ReactElement;
    act: () => Promise<void> | void;
    reason: string;
    value: unknown;
    /** Whether the control shows the new value. */
    changed: () => boolean;
};

const byRole = (role: string, name: string) => screen.getByRole(role, { name });
const isAttribute = (element: () => HTMLElement, attribute: string, value: string) => () => element().getAttribute(attribute) === value;
const click = (element: () => HTMLElement) => () => userEvent.click(element());

const cases: Record<string, Case> = {
    Accordion: {
        render: (onChange) => (
            <Accordion.Root onValueChange={onChange}>
                <Accordion.Item value="a"><Accordion.Header><Accordion.Trigger>A</Accordion.Trigger></Accordion.Header><Accordion.Content>Body</Accordion.Content></Accordion.Item>
            </Accordion.Root>
        ),
        act: click(() => byRole('button', 'A')),
        reason: 'item-press',
        value: 'a',
        changed: isAttribute(() => byRole('button', 'A'), 'aria-expanded', 'true')
    },
    Autocomplete: {
        render: (onChange) => <Autocomplete.Root onValueChange={onChange}><Autocomplete.Input aria-label="City" /></Autocomplete.Root>,
        act: () => userEvent.type(byRole('combobox', 'City'), 'p'),
        reason: 'input-change',
        value: 'p',
        changed: () => (byRole('combobox', 'City') as HTMLInputElement).value === 'p'
    },
    Checkbox: {
        render: (onChange) => <Checkbox.Root aria-label="Agree" onCheckedChange={onChange}><Checkbox.Indicator /></Checkbox.Root>,
        act: click(() => byRole('checkbox', 'Agree')),
        reason: 'item-press',
        value: true,
        changed: isAttribute(() => byRole('checkbox', 'Agree'), 'aria-checked', 'true')
    },
    CheckboxGroup: {
        render: (onChange) => <CheckboxGroup.Root onValueChange={onChange}><CheckboxGroup.Trigger value="a" aria-label="A" /></CheckboxGroup.Root>,
        act: click(() => byRole('checkbox', 'A')),
        reason: 'item-press',
        value: ['a'],
        changed: isAttribute(() => byRole('checkbox', 'A'), 'aria-checked', 'true')
    },
    Collapsible: {
        render: (onChange) => <Collapsible.Root onOpenChange={onChange}><Collapsible.Trigger>More</Collapsible.Trigger><Collapsible.Content>Body</Collapsible.Content></Collapsible.Root>,
        act: click(() => byRole('button', 'More')),
        reason: 'trigger-press',
        value: true,
        changed: isAttribute(() => byRole('button', 'More'), 'aria-expanded', 'true')
    },
    Combobox: {
        render: (onChange) => (
            <Combobox.Root multiple defaultValue={['go']} onValueChange={onChange}>
                <Combobox.Chips /><Combobox.Trigger />
                <Combobox.Content><Combobox.Item value="go">Go</Combobox.Item></Combobox.Content>
            </Combobox.Root>
        ),
        act: click(() => byRole('button', 'Remove Go')),
        reason: 'chip-remove-press',
        value: [],
        changed: () => screen.queryByRole('listitem') === null
    },
    'DropdownMenu.CheckboxItem': {
        render: (onChange) => (
            <DropdownMenu.Root open>
                <DropdownMenu.Trigger>View</DropdownMenu.Trigger>
                <DropdownMenu.Content><DropdownMenu.CheckboxItem onCheckedChange={onChange}>Grid</DropdownMenu.CheckboxItem></DropdownMenu.Content>
            </DropdownMenu.Root>
        ),
        act: click(() => byRole('menuitemcheckbox', 'Grid')),
        reason: 'item-press',
        value: true,
        changed: isAttribute(() => byRole('menuitemcheckbox', 'Grid'), 'aria-checked', 'true')
    },
    'DropdownMenu.RadioGroup': {
        render: (onChange) => (
            <DropdownMenu.Root open>
                <DropdownMenu.Trigger>View</DropdownMenu.Trigger>
                <DropdownMenu.Content><DropdownMenu.RadioGroup onValueChange={onChange}><DropdownMenu.RadioItem value="name">Name</DropdownMenu.RadioItem></DropdownMenu.RadioGroup></DropdownMenu.Content>
            </DropdownMenu.Root>
        ),
        act: click(() => byRole('menuitemradio', 'Name')),
        reason: 'item-press',
        value: 'name',
        changed: isAttribute(() => byRole('menuitemradio', 'Name'), 'aria-checked', 'true')
    },
    NumberField: {
        render: (onChange) => <NumberField.Root defaultValue={1} onValueChange={onChange}><NumberField.Input aria-label="Qty" /></NumberField.Root>,
        act: () => { fireEvent.keyDown(byRole('spinbutton', 'Qty'), { key: 'ArrowUp' }); },
        reason: 'keyboard',
        value: 2,
        changed: () => (byRole('spinbutton', 'Qty') as HTMLInputElement).value === '2'
    },
    OTPField: {
        render: (onChange) => <OTPField.Root length={2} onValueChange={onChange}><OTPField.Input aria-label="1" /><OTPField.Input aria-label="2" /></OTPField.Root>,
        act: () => userEvent.type(byRole('textbox', '1'), '7'),
        reason: 'input-change',
        value: '7',
        changed: () => (byRole('textbox', '1') as HTMLInputElement).value === '7'
    },
    RadioGroup: {
        render: (onChange) => <RadioGroup.Root onValueChange={onChange}><RadioGroup.Item value="a" aria-label="A" /></RadioGroup.Root>,
        act: click(() => byRole('radio', 'A')),
        reason: 'item-press',
        value: 'a',
        changed: isAttribute(() => byRole('radio', 'A'), 'aria-checked', 'true')
    },
    Select: {
        render: (onChange) => (
            <Select.Root defaultOpen defaultValue="a" onValueChange={onChange}>
                <Select.Trigger /><Select.Content><Select.Item value="a">Apple</Select.Item><Select.Item value="b">Banana</Select.Item></Select.Content>
            </Select.Root>
        ),
        act: async() => { await userEvent.click(await screen.findByRole('option', { name: 'Banana' })); },
        reason: 'item-press',
        value: 'b',
        changed: () => Boolean(screen.getByRole('combobox').textContent?.includes('Banana'))
    },
    Slider: {
        render: (onChange) => <Slider.Root defaultValue={5} onValueChange={onChange}><Slider.Thumb aria-label="Volume" /></Slider.Root>,
        act: () => { fireEvent.keyDown(byRole('slider', 'Volume'), { key: 'ArrowRight' }); },
        reason: 'keyboard',
        value: 6,
        changed: isAttribute(() => byRole('slider', 'Volume'), 'aria-valuenow', '6')
    },
    Switch: {
        render: (onChange) => <Switch.Root aria-label="Wifi" onCheckedChange={onChange}><Switch.Thumb /></Switch.Root>,
        act: click(() => byRole('switch', 'Wifi')),
        reason: 'item-press',
        value: true,
        changed: isAttribute(() => byRole('switch', 'Wifi'), 'aria-checked', 'true')
    },
    Tabs: {
        render: (onChange) => <Tabs.Root defaultValue="a" onValueChange={onChange}><Tabs.List><Tabs.Trigger value="a">A</Tabs.Trigger><Tabs.Trigger value="b">B</Tabs.Trigger></Tabs.List></Tabs.Root>,
        act: () => { fireEvent.click(byRole('tab', 'B')); },
        reason: 'item-press',
        value: 'b',
        changed: isAttribute(() => byRole('tab', 'B'), 'aria-selected', 'true')
    },
    Toggle: {
        render: (onChange) => <Toggle onPressedChange={onChange}>Bold</Toggle>,
        act: click(() => byRole('button', 'Bold')),
        reason: 'item-press',
        value: true,
        changed: isAttribute(() => byRole('button', 'Bold'), 'aria-pressed', 'true')
    },
    ToggleGroup: {
        render: (onChange) => <ToggleGroup.Root onValueChange={onChange}><ToggleGroup.Item value="b">Bold</ToggleGroup.Item></ToggleGroup.Root>,
        act: click(() => byRole('button', 'Bold')),
        reason: 'item-press',
        value: ['b'],
        changed: isAttribute(() => byRole('button', 'Bold'), 'aria-pressed', 'true')
    },
    'Toolbar.ToggleGroup': {
        render: (onChange) => <Toolbar.Root><Toolbar.ToggleGroup type="multiple" onValueChange={onChange}><Toolbar.ToggleItem value="b">Bold</Toolbar.ToggleItem></Toolbar.ToggleGroup></Toolbar.Root>,
        act: click(() => byRole('button', 'Bold')),
        reason: 'item-press',
        value: ['b'],
        changed: isAttribute(() => byRole('button', 'Bold'), 'aria-pressed', 'true')
    }
};

describe.each(Object.entries(cases))('%s change details', (_name, { render: element, act, reason, value, changed }) => {
    test('a two-parameter handler gets the reason and event', async() => {
        const calls: Array<[unknown, ChangeDetails]> = [];
        render(element((next, details) => { calls.push([next, details]); }));
        await act();
        expect(calls).toHaveLength(1);
        expect(calls[0][0]).toEqual(value);
        expect(calls[0][1].reason).toBe(reason);
        expect(calls[0][1].event).toBeInstanceOf(Event);
        await waitFor(() => expect(changed()).toBe(true));
    });

    test('cancel() keeps the state', async() => {
        render(element((_next, details) => details.cancel()));
        await act();
        expect(changed()).toBe(false);
    });

    test('a one-parameter handler gets the value alone', async() => {
        const onChange = jest.fn();
        render(element(onChange));
        await act();
        expect(onChange.mock.calls).toEqual([[value]]);
    });
});
