import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useVirtualizer } from '@tanstack/react-virtual';
import * as axe from 'axe-core';
import Combobox from '../Combobox/Combobox';
import Select from '../Select/Select';
import Autocomplete from '../Autocomplete/Autocomplete';

// Lists that render only the rows in view, with a real virtualizer. jsdom has no layout, so the
// virtualizer is given a 200px viewport and `scrollTo` moves scrollTop and reports it later, like a browser.

const ROW = 20;
const VIEWPORT = 200;
const COUNT = 10_000;

const scrollTo = HTMLElement.prototype.scrollTo;
beforeAll(() => {
    HTMLElement.prototype.scrollTo = function(this: HTMLElement, options?: ScrollToOptions | number) {
        this.scrollTop = typeof options === 'object' ? options.top ?? 0 : 0;
        setTimeout(() => act(() => { this.dispatchEvent(new Event('scroll')); }), 0);
    } as typeof scrollTo;
});
const sizes = ['scrollHeight', 'clientHeight'].map((name) => [name, Object.getOwnPropertyDescriptor(Element.prototype, name)] as const);
beforeAll(() => {
    const contentHeight = (element: Element) => parseFloat((element.firstElementChild as HTMLElement | null)?.style.height ?? '') || 0;
    Object.defineProperty(Element.prototype, 'scrollHeight', { configurable: true, get() { return contentHeight(this); } });
    Object.defineProperty(Element.prototype, 'clientHeight', { configurable: true, get() { return VIEWPORT; } });
});
afterAll(() => {
    HTMLElement.prototype.scrollTo = scrollTo;
    sizes.forEach(([name, descriptor]) => { if (descriptor) Object.defineProperty(Element.prototype, name, descriptor); });
});

type Person = { id: number; name: string };
const people: Person[] = Array.from({ length: COUNT }, (_, id) => ({ id, name: `Person ${id}` }));
const words = Array.from({ length: COUNT }, (_, index) => `Word ${index}`);

type ListParts = Pick<typeof Combobox, 'Item' | 'useFilteredItems' | 'useScrollToHighlighted'>;

function Rows({ parts, disabled }: { parts: ListParts; disabled?: (item: any) => boolean }) {
    const items = parts.useFilteredItems<any>();
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => ROW,
        overscan: 2,
        initialRect: { width: 200, height: VIEWPORT },
        observeElementRect: (_instance, callback) => callback({ width: 200, height: VIEWPORT })
    });
    parts.useScrollToHighlighted((index) => virtualizer.scrollToIndex(index));
    return (
        <div ref={scrollRef} data-testid="scroller" style={{ height: VIEWPORT, overflow: 'auto' }}>
            <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
                {virtualizer.getVirtualItems().map((row) => {
                    const item = items[row.index];
                    return (
                        <parts.Item key={row.key} value={item} disabled={disabled?.(item)} style={{ position: 'absolute', top: row.start, height: ROW }}>
                            {typeof item === 'string' ? item : item.name}
                        </parts.Item>
                    );
                })}
            </div>
        </div>
    );
}

const personProps = {
    virtualized: true,
    items: people,
    itemToStringLabel: (person: Person) => person.name,
    itemToStringValue: (person: Person) => String(person.id)
} as const;

const active = (element: HTMLElement) => document.getElementById(element.getAttribute('aria-activedescendant') ?? '');
const expectActive = (element: HTMLElement, name: string) => waitFor(() => expect(active(element)).toHaveTextContent(name));

function PeopleCombobox(props: Record<string, any>) {
    return (
        <Combobox.Root {...personProps} {...props}>
            <Combobox.Trigger aria-label="Person"><Combobox.Value placeholder="Pick" /></Combobox.Trigger>
            <Combobox.Portal><Combobox.Content aria-label="People">
                <Combobox.Search aria-label="Search" />
                <Rows parts={Combobox} />
                <Combobox.Empty>Nobody</Combobox.Empty>
                <Combobox.Status />
            </Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    );
}

async function openPeople(props: Record<string, any> = {}) {
    const user = userEvent.setup();
    const result = render(<PeopleCombobox {...props} />);
    await user.click(screen.getByRole('combobox', { name: 'Person', hidden: true }));
    const search = await screen.findByRole('combobox', { name: 'Search' });
    await waitFor(() => expect(search).toHaveFocus());
    return { user, search, ...result };
}

describe('Combobox virtualized', () => {
    test('renders only the rows in view, with their place in the whole list', async() => {
        const { search } = await openPeople();
        const options = screen.getAllByRole('option');
        expect(options.length).toBeLessThan(20);
        expect(options[3]).toHaveAttribute('aria-posinset', '4');
        expect(options[3]).toHaveAttribute('aria-setsize', String(COUNT));
        await expectActive(search, 'Person 0');
        expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
    });

    test('arrow keys, Home and End reach rows that were not rendered', async() => {
        const { user, search } = await openPeople();
        await user.keyboard('{End}');
        await expectActive(search, 'Person 9999');
        expect(active(search)).toHaveAttribute('aria-posinset', String(COUNT));
        await user.keyboard('{ArrowUp}');
        await expectActive(search, 'Person 9998');
        await user.keyboard('{Home}');
        await expectActive(search, 'Person 0');
        await user.keyboard('{ArrowDown>30/}');
        await expectActive(search, 'Person 30');
    });

    test('filters by the text of rows that were never rendered, and picks one', async() => {
        const onValueChange = jest.fn();
        const { user, search } = await openPeople({ onValueChange });
        await user.type(search, '987');
        const expected = people.filter((person) => person.name.includes('987'));
        await waitFor(() => expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-setsize', String(expected.length)));
        expect(screen.getByText(`${expected.length} results`)).toBeInTheDocument();
        await expectActive(search, 'Person 987');
        await user.keyboard('{ArrowDown}');
        await expectActive(search, expected[1].name);
        await user.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenLastCalledWith(expected[1]);
        expect(screen.getByRole('combobox', { name: 'Person', hidden: true })).toHaveTextContent(expected[1].name);
    });

    test('shows the empty state when nothing matches', async() => {
        const { user, search } = await openPeople();
        await user.type(search, 'zzz');
        expect(await screen.findByText('Nobody')).toBeVisible();
        expect(screen.queryAllByRole('option')).toHaveLength(0);
        await user.clear(search);
        await expectActive(search, 'Person 0');
    });

    test('shows the label of an unrendered value, and opens scrolled to it', async() => {
        // Not the same instance as the one in `items`.
        const { search } = await openPeople({ defaultValue: { id: 7000, name: 'ignored' } });
        expect(screen.getByRole('combobox', { name: 'Person', hidden: true })).toHaveTextContent('Person 7000');
        await expectActive(search, 'Person 7000');
        expect(active(search)).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByTestId('scroller').scrollTop).toBeGreaterThan(6900 * ROW);
    });

    test('the pointer highlights without scrolling, and focus stays in the search', async() => {
        const { user, search } = await openPeople({ multiple: true });
        const scroller = screen.getByTestId('scroller');
        const spy = jest.spyOn(scroller, 'scrollTo');
        await user.hover(screen.getByRole('option', { name: 'Person 6' }));
        await expectActive(search, 'Person 6');
        expect(spy).not.toHaveBeenCalled();
        await user.click(screen.getByRole('option', { name: 'Person 6' }));
        expect(search).toHaveFocus();
        expect(screen.getByRole('option', { name: 'Person 6' })).toHaveAttribute('aria-selected', 'true');
    });

    test('the highlight points nowhere while its row is scrolled out, and comes back with a key', async() => {
        const { user, search } = await openPeople();
        await expectActive(search, 'Person 0');
        act(() => { screen.getByTestId('scroller').scrollTo({ top: 5000 * ROW }); });
        await waitFor(() => expect(screen.queryByRole('option', { name: 'Person 0' })).toBeNull());
        await waitFor(() => expect(search).not.toHaveAttribute('aria-activedescendant'));
        await user.keyboard('{ArrowDown}');
        await expectActive(search, 'Person 1');
    });

    test('submits values whose rows are not rendered, and deselecting keeps the place in the list', async() => {
        const user = userEvent.setup();
        const { container } = render(
            <form><PeopleCombobox name="people" multiple defaultValue={[people[5], people[8000]]} /></form>
        );
        const values = () => new FormData(container.querySelector('form') as HTMLFormElement).getAll('people');
        expect(values()).toEqual(['5', '8000']);
        expect(screen.getByRole('combobox', { name: 'Person', hidden: true })).toHaveTextContent('Person 8000');
        await user.click(screen.getByRole('combobox', { name: 'Person', hidden: true }));
        const search = await screen.findByRole('combobox', { name: 'Search' });
        await expectActive(search, 'Person 8000');
        await user.keyboard('{Enter}');
        expect(values()).toEqual(['5']);
        await expectActive(search, 'Person 8000');
    });

    test('an option keeps its own handlers', async() => {
        const calls: string[] = [];
        const onValueChange = jest.fn();
        const user = userEvent.setup();
        render(
            <Combobox.Root virtualized items={['a', 'b']} onValueChange={onValueChange}>
                <Combobox.Trigger aria-label="Letter" />
                <Combobox.Portal><Combobox.Content>
                    <Combobox.Search aria-label="Search" />
                    <Combobox.Item value="b" onClick={() => calls.push('click')} onMouseMove={() => calls.push('move')} onMouseDown={() => calls.push('down')}>b</Combobox.Item>
                </Combobox.Content></Combobox.Portal>
            </Combobox.Root>
        );
        await user.click(screen.getByRole('combobox', { name: 'Letter' }));
        const search = await screen.findByRole('combobox', { name: 'Search' });
        await user.hover(screen.getByRole('option', { name: 'b' }));
        await expectActive(search, 'b');
        await user.click(screen.getByRole('option', { name: 'b' }));
        expect(calls).toEqual(expect.arrayContaining(['move', 'down', 'click']));
        expect(onValueChange).toHaveBeenLastCalledWith('b');
    });

    test('keys skip disabled entries that are not rendered', async() => {
        const { user, search } = await openPeople({ isItemDisabled: (person: Person) => person.id === 0 || person.id > 9990 });
        await expectActive(search, 'Person 1');
        await user.keyboard('{End}');
        await expectActive(search, 'Person 9990');
    });

    test('a new but equal `items` array keeps the highlight', async() => {
        const { user, search, rerender } = await openPeople();
        await user.keyboard('{ArrowDown}{ArrowDown}');
        await expectActive(search, 'Person 2');
        rerender(<PeopleCombobox items={people.map((person) => ({ ...person }))} />);
        await expectActive(search, 'Person 2');
    });

    test('isItemEqualToValue matches the selected value without comparing every pair', async() => {
        const isItemEqualToValue = jest.fn((item: Person, value: Person) => item.id === value.id);
        await openPeople({ defaultValue: { id: 42, name: 'x', extra: true }, itemToStringValue: undefined, isItemEqualToValue });
        expect(screen.getByRole('combobox', { name: 'Person', hidden: true })).toHaveTextContent('Person 42');
        expect(isItemEqualToValue.mock.calls.length).toBeLessThan(COUNT * 5);
    });
});

describe('Select virtualized', () => {
    const open = async(props: Record<string, any> = {}) => {
        const user = userEvent.setup();
        render(
            <Select.Root virtualized items={words} {...props}>
                <Select.Trigger aria-label="Word"><Select.Value placeholder="Pick" /></Select.Trigger>
                <Select.Portal><Select.Content aria-label="Words"><Rows parts={Select} /></Select.Content></Select.Portal>
            </Select.Root>
        );
        const trigger = screen.getByRole('combobox', { name: 'Word' });
        return { user, trigger };
    };

    test('typeahead finds unrendered options; the list keeps focus and picks with Enter', async() => {
        const onValueChange = jest.fn();
        const { user, trigger } = await open({ onValueChange });
        await user.click(trigger);
        const list = await screen.findByRole('listbox');
        await waitFor(() => expect(list).toHaveFocus());
        await user.keyboard('Word 4321');
        await expectActive(list, 'Word 4321');
        expect(list).toHaveFocus();
        await user.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenLastCalledWith('Word 4321');
        expect(trigger).toHaveTextContent('Word 4321');
        expect(trigger).toHaveFocus();
    });

    test('typing on the closed trigger selects an unrendered option', async() => {
        const onValueChange = jest.fn();
        const { user, trigger } = await open({ onValueChange });
        trigger.focus();
        await user.keyboard('Word 77');
        expect(onValueChange).toHaveBeenLastCalledWith('Word 77');
        expect(trigger).toHaveTextContent('Word 77');
    });

    test('{ value, label, disabled } entries pick their value', async() => {
        const items = words.map((label, index) => ({ value: `w${index}`, label, disabled: index === 1 }));
        const onValueChange = jest.fn();
        const user = userEvent.setup();
        const PairRows = () => {
            const entries = Select.useFilteredItems<(typeof items)[number]>();
            return <>{entries.slice(0, 5).map((entry) => <Select.Item key={entry.value} value={entry.value}>{entry.label}</Select.Item>)}</>;
        };
        render(
            <Select.Root virtualized items={items} onValueChange={onValueChange}>
                <Select.Trigger aria-label="Word"><Select.Value /></Select.Trigger>
                <Select.Portal><Select.Content><PairRows /></Select.Content></Select.Portal>
            </Select.Root>
        );
        await user.click(screen.getByRole('combobox', { name: 'Word' }));
        const list = await screen.findByRole('listbox');
        await waitFor(() => expect(list).toHaveFocus());
        expect(screen.getByRole('option', { name: 'Word 1' })).toHaveAttribute('aria-disabled', 'true');
        await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
        expect(onValueChange).toHaveBeenLastCalledWith('w2');
    });
});

describe('Autocomplete virtualized', () => {
    test('moves through suggestions that are not rendered, previews and fills one in', async() => {
        const user = userEvent.setup();
        render(
            <Autocomplete.Root virtualized items={words} mode="both">
                <Autocomplete.Input aria-label="Word" />
                <Autocomplete.Portal><Autocomplete.Content><Rows parts={Autocomplete} /></Autocomplete.Content></Autocomplete.Portal>
            </Autocomplete.Root>
        );
        const input = screen.getByRole('combobox', { name: 'Word' });
        await user.type(input, 'word 99');
        // For styles that hide an empty popup: options can't tell, as none render before it's measured.
        const popup = () => screen.getByRole('listbox', { hidden: true }).closest('[data-slot="autocomplete-content"]');
        expect(popup()).toHaveAttribute('data-virtualized', '');
        expect(popup()).not.toHaveAttribute('data-empty');
        await user.keyboard('{ArrowDown>60/}');
        await expectActive(input, 'Word 9948');
        expect(input).toHaveValue('Word 9948');
        await user.keyboard('{Enter}');
        expect(input).toHaveValue('Word 9948');
        expect(input).toHaveFocus();
        await user.type(input, 'zzz');
        expect(popup()).toHaveAttribute('data-empty', '');
    });
});

test('useFilteredItems also works when every match is rendered', async() => {
    const user = userEvent.setup();
    const List = () => <>{Combobox.useFilteredItems<string>().map((item) => <Combobox.Item key={item} value={item}>{item}</Combobox.Item>)}</>;
    render(
        <Combobox.Root items={['Apple', 'Banana', 'Apricot']}>
            <Combobox.Trigger aria-label="Fruit" />
            <Combobox.Portal><Combobox.Content><Combobox.Search aria-label="Search" /><List /></Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    );
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }));
    await user.type(await screen.findByRole('combobox', { name: 'Search' }), 'ap');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Apple', 'Apricot']);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('combobox', { name: 'Fruit' })).toHaveTextContent('Apricot');
});
