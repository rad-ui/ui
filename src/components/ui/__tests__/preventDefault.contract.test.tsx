import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import CheckboxGroup from '../CheckboxGroup/CheckboxGroup';
import Collapsible from '../Collapsible/Collapsible';
import Combobox from '../Combobox/Combobox';
import Command from '../Command/Command';
import Dialog from '../Dialog/Dialog';
import Toggle from '../Toggle/Toggle';

const stop = (event: React.SyntheticEvent) => event.preventDefault();

// One rule everywhere: your handler runs first, and preventDefault() keeps ours from running.
describe('preventDefault in a consumer handler', () => {
    const cases: Array<[string, (onChange: jest.Mock, onClick: React.MouseEventHandler<any> | undefined) => React.ReactElement]> = [
        ['Collapsible.Trigger', (onChange, onClick) => <Collapsible.Root onOpenChange={onChange}><Collapsible.Trigger onClick={onClick} data-testid="part">T</Collapsible.Trigger></Collapsible.Root>],
        ['CheckboxGroup.Trigger', (onChange, onClick) => <CheckboxGroup.Root onValueChange={onChange}><CheckboxGroup.Trigger value="a" aria-label="A" onClick={onClick} data-testid="part" /></CheckboxGroup.Root>],
        ['Command.Item', (onChange, onClick) => <Command><Command.List><Command.Item value="a" onSelect={onChange} onClick={onClick} data-testid="part">A</Command.Item></Command.List></Command>],
        ['Combobox.Item', (onChange, onClick) => <Combobox.Root defaultOpen onValueChange={onChange}><Combobox.Trigger aria-label="L" /><Combobox.Content><Combobox.Item value="a" onClick={onClick} data-testid="part">A</Combobox.Item></Combobox.Content></Combobox.Root>],
        ['Dialog.Close', (onChange, onClick) => <Dialog.Root defaultOpen onOpenChange={onChange}><Dialog.Portal><Dialog.Content aria-label="D"><Dialog.Close onClick={onClick} data-testid="part">x</Dialog.Close></Dialog.Content></Dialog.Portal></Dialog.Root>],
        ['Toggle', (onChange, onClick) => <Toggle onPressedChange={onChange} onClick={onClick} data-testid="part">B</Toggle>]
    ];
    test.each(cases)('%s', (_name, make) => {
        const onChange = jest.fn();
        const { unmount } = render(make(onChange, undefined));
        fireEvent.click(screen.getByTestId('part'));
        expect(onChange).toHaveBeenCalledTimes(1);
        unmount();

        onChange.mockClear();
        render(make(onChange, stop));
        fireEvent.click(screen.getByTestId('part'));
        expect(onChange).not.toHaveBeenCalled();
    });

    test('Command.Input: a prevented Enter picks nothing', () => {
        const onSelect = jest.fn();
        render(<Command><Command.Input onKeyDown={stop} /><Command.List><Command.Item value="a" onSelect={onSelect}>A</Command.Item></Command.List></Command>);
        fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
        expect(onSelect).not.toHaveBeenCalled();
    });
});

test('Toggle on an element that is not a button toggles by key next to a consumer onKeyDown', () => {
    const onPressedChange = jest.fn();
    const onKeyDown = jest.fn();
    render(<Toggle asChild onPressedChange={onPressedChange} onKeyDown={onKeyDown}><div tabIndex={0}>B</div></Toggle>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onPressedChange).toHaveBeenCalledTimes(1);
});
