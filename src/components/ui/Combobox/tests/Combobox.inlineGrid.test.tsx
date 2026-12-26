import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as axe from 'axe-core';
import Combobox from '../Combobox';

const active = (element: HTMLElement) => document.getElementById(element.getAttribute('aria-activedescendant') ?? '')?.textContent;
const expectClean = async() => expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);

describe('Combobox inline', () => {
    const fruits = ['Apple', 'Banana', 'Cherry'];

    test('shows the list in the page, filters it and keeps it after a selection', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const onOpenChange = jest.fn();
        const { container } = render(
            <Combobox.Root inline onValueChange={onValueChange} onOpenChange={onOpenChange} name="fruit">
                <Combobox.Search aria-label="Fruit" />
                <Combobox.Content aria-label="Fruits">
                    {fruits.map((fruit) => <Combobox.Item key={fruit} value={fruit}>{fruit}</Combobox.Item>)}
                </Combobox.Content>
            </Combobox.Root>
        );
        const input = screen.getByRole('combobox', { name: 'Fruit' });
        const list = screen.getByRole('listbox', { name: 'Fruits' });
        expect(container).toContainElement(list);
        expect(input).toHaveAttribute('aria-expanded', 'true');
        expect(input).toHaveAttribute('aria-controls', list.id);
        expect(list.style.position).toBe('');
        expect(list.style.visibility).toBe('');
        await expectClean();

        await user.type(input, 'an');
        expect(screen.getAllByRole('option')).toHaveLength(1);
        await user.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenLastCalledWith('Banana');
        expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('aria-selected', 'true');
        expect(input).toHaveFocus();
        await user.keyboard('{Escape}');
        await user.click(document.body);
        expect(screen.getByRole('listbox')).toBeVisible();
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(document.documentElement).not.toHaveAttribute('data-rad-ui-overlay-open');
    });

    test('clicking an option keeps focus in the search', async() => {
        const user = userEvent.setup();
        render(
            <Combobox.Root inline multiple>
                <Combobox.Content>
                    <Combobox.Search aria-label="Fruit" />
                    {fruits.map((fruit) => <Combobox.Item key={fruit} value={fruit}>{fruit}</Combobox.Item>)}
                </Combobox.Content>
            </Combobox.Root>
        );
        const input = screen.getByRole('combobox', { name: 'Fruit' });
        await user.click(input);
        await user.click(screen.getByRole('option', { name: 'Cherry' }));
        expect(input).toHaveFocus();
        expect(screen.getByRole('option', { name: 'Cherry' })).toHaveAttribute('aria-selected', 'true');
    });

    test('without a search the list is one tab stop with arrow keys and typeahead', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(
            <Combobox.Root inline defaultValue="Banana" onValueChange={onValueChange}>
                <Combobox.Content aria-label="Fruits">
                    {fruits.map((fruit) => <Combobox.Item key={fruit} value={fruit}>{fruit}</Combobox.Item>)}
                </Combobox.Content>
            </Combobox.Root>
        );
        const list = screen.getByRole('listbox');
        expect(document.body).toHaveFocus();
        await user.tab();
        expect(list).toHaveFocus();
        expect(active(list)).toBe('Banana');
        await user.keyboard('{ArrowDown}');
        expect(active(list)).toBe('Cherry');
        await user.keyboard('a');
        await waitFor(() => expect(active(list)).toBe('Apple'));
        await user.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenLastCalledWith('Apple');
        expect(list).toHaveFocus();
        await expectClean();
        await user.tab();
        expect(document.body).toHaveFocus();
    });

    test('disabled and read-only lists cannot change', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const list = (props: Record<string, unknown>) => (
            <Combobox.Root inline onValueChange={onValueChange} {...props}>
                <Combobox.Search aria-label="Fruit" />
                <Combobox.Content><Combobox.Item value="a">A</Combobox.Item></Combobox.Content>
            </Combobox.Root>
        );
        const { rerender } = render(list({ disabled: true }));
        expect(screen.getByRole('combobox')).toBeDisabled();
        await user.click(screen.getByRole('option'));
        rerender(list({ readOnly: true }));
        await user.click(screen.getByRole('option'));
        await user.type(screen.getByRole('combobox'), '{Enter}');
        expect(onValueChange).not.toHaveBeenCalled();
    });
});

describe('Combobox grid', () => {
    // 1 2 3
    // 4 5(disabled) 6
    // 7 8
    const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8']];
    const Grid = (props: Record<string, unknown>) => (
        <Combobox.Root grid {...props}>
            <Combobox.Trigger aria-label="Number" />
            <Combobox.Portal><Combobox.Content>
                {props['data-search'] !== false && <Combobox.Search aria-label="Search" />}
                {rows.map((row) => (
                    <Combobox.Row key={row[0]}>
                        {row.map((cell) => <Combobox.Item key={cell} value={cell} disabled={cell === '5'}>{cell}</Combobox.Item>)}
                    </Combobox.Row>
                ))}
            </Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    );
    const open = async(props: Record<string, unknown> = {}) => {
        const user = userEvent.setup();
        render(<Grid {...props} />);
        await user.click(screen.getByRole('combobox', { name: 'Number' }));
        const grid = await screen.findByRole('grid');
        await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
        return { user, grid };
    };
    const press = async(user: ReturnType<typeof userEvent.setup>, search: HTMLElement, moves: [string, string][]) => {
        for (const [key, expected] of moves) {
            await user.keyboard(`{${key}}`);
            expect([key, active(search)]).toEqual([key, expected]);
        }
    };

    test('has grid roles', async() => {
        const { grid } = await open({ multiple: true });
        expect(within(grid).getAllByRole('row')).toHaveLength(3);
        expect(within(grid).getAllByRole('gridcell')).toHaveLength(8);
        const search = screen.getByRole('combobox', { name: 'Search' });
        expect(search).toHaveAttribute('aria-haspopup', 'grid');
        expect(grid).not.toHaveAttribute('aria-orientation');
        await expectClean();
    });

    test('moves in two dimensions, past disabled cells and into shorter rows', async() => {
        const { user } = await open();
        const search = screen.getByRole('combobox', { name: 'Search' });
        expect(active(search)).toBe('1');
        await press(user, search, [
            ['ArrowRight', '2'], ['ArrowDown', '4'], ['ArrowRight', '6'], ['ArrowDown', '8'], ['ArrowDown', '8'],
            ['ArrowRight', '8'], ['ArrowUp', '4'], ['ArrowUp', '1'], ['ArrowUp', '1'], ['End', '3'], ['ArrowRight', '4'], ['Home', '4'],
            ['ArrowLeft', '3']
        ]);
        await user.keyboard('{Control>}{End}{/Control}');
        expect(active(search)).toBe('8');
        await user.keyboard('{Enter}');
        expect(screen.getByRole('combobox', { name: 'Number' })).toHaveTextContent('8');
    });

    test('flips left and right in RTL and wraps with loop', async() => {
        const { user } = await open({ dir: 'rtl', loop: true });
        const search = screen.getByRole('combobox', { name: 'Search' });
        await press(user, search, [['ArrowLeft', '2'], ['ArrowRight', '1'], ['ArrowRight', '8'], ['ArrowLeft', '1'], ['ArrowUp', '7'], ['ArrowDown', '1']]);
    });

    test('rows close up and hide as the text narrows them', async() => {
        const { user, grid } = await open({ filter: (label: string, query: string) => query.includes(label) });
        const search = screen.getByRole('combobox', { name: 'Search' });
        await user.type(search, '168');
        expect(within(grid).getAllByRole('row')).toHaveLength(3);
        await press(user, search, [['ArrowDown', '6'], ['ArrowDown', '8'], ['ArrowLeft', '6']]);
        await user.clear(search);
        await user.type(search, '78');
        expect(within(grid).getAllByRole('row')).toHaveLength(1);
    });

    test('without a search, focus moves between the cells', async() => {
        const { user } = await open({ 'data-search': false });
        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(screen.getByRole('gridcell', { name: '1' })).toHaveFocus());
        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(screen.getByRole('gridcell', { name: '4' })).toHaveFocus());
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(screen.getByRole('gridcell', { name: '6' })).toHaveFocus());
    });

    test('virtualized: columns place cells that are not rendered', async() => {
        const user = userEvent.setup();
        const items = Array.from({ length: 1000 }, (_, index) => `n${index}`);
        const Rows = () => {
            const shown = Combobox.useFilteredItems<string>();
            const [top, setTop] = React.useState(0);
            Combobox.useScrollToHighlighted((index) => setTop(Math.floor(index / 10)));
            return <>{[top, top + 1].map((row) => (
                <Combobox.Row key={row} index={row}>
                    {shown.slice(row * 10, row * 10 + 10).map((item) => <Combobox.Item key={item} value={item}>{item}</Combobox.Item>)}
                </Combobox.Row>
            ))}</>;
        };
        render(
            <Combobox.Root inline grid virtualized columns={10} items={items}>
                <Combobox.Search aria-label="Search" />
                <Combobox.Content><Rows /></Combobox.Content>
            </Combobox.Root>
        );
        expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '100');
        const search = screen.getByRole('combobox');
        await user.click(search);
        await user.keyboard('{ArrowRight}{ArrowDown>40/}');
        await waitFor(() => expect(active(search)).toBe('n401'));
        const cell = screen.getByRole('gridcell', { name: 'n401' });
        expect(cell).toHaveAttribute('aria-colindex', '2');
        expect(cell.closest('[role="row"]')).toHaveAttribute('aria-rowindex', '41');
    });
});
