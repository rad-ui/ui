import React, { StrictMode, createRef } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as axe from 'axe-core';
import { ACCESSIBILITY_TEST_TAGS } from '~/setupTests';
import DataGrid, { sortRows, useDataGrid, type DataGridActions, type DataGridColumnDefinition, type DataGridRootProps } from '../DataGrid';

type Person = { id: string; name: string; age: number | null; city: string };
const people: Person[] = [
    { id: 'a', name: 'Item 10', age: 30, city: 'Oslo' },
    { id: 'b', name: 'Item 2', age: null, city: 'Lyon' },
    { id: 'c', name: 'Item 1', age: 41, city: 'Oslo' },
    { id: 'd', name: 'Item 3', age: 8, city: 'Lyon' }
];
const columns: DataGridColumnDefinition<Person>[] = [
    { id: 'name', header: 'Name', accessor: 'name', rowHeader: true, sortable: true, resizable: true, width: 100, maxWidth: 200 },
    { id: 'age', header: 'Age', accessor: 'age', sortable: true },
    { id: 'city', header: 'City', accessor: 'city', sortable: true }
];

type Props = Partial<DataGridRootProps<Person>>;
const Grid = ({ children, ...props }: Props) => (
    <DataGrid.Root aria-label="People" rows={people} columns={columns} {...props}>
        {children ?? <><DataGrid.Header /><DataGrid.Body /><DataGrid.Empty>No people</DataGrid.Empty><DataGrid.Loading>Loading</DataGrid.Loading></>}
    </DataGrid.Root>
);

const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);
const row = (name: string) => screen.getByRole('rowheader', { name }).parentElement as HTMLElement;
const header = (name: string) => screen.getByRole('columnheader', { name });
const sortBy = (name: string) => within(header(name)).getByRole('button', { name });
/** The first argument of a mock's last call. */
const last = (mock: jest.Mock) => mock.mock.calls[mock.mock.calls.length - 1][0];

describe('DataGrid sorting', () => {
    test('ascending, descending, off; text sorts by number and empty values stay last', async() => {
        const user = userEvent.setup();
        const onSortChange = jest.fn();
        render(<Grid onSortChange={onSortChange} />);
        expect(header('Name')).toHaveAttribute('aria-sort', 'none');
        await user.click(sortBy('Name'));
        expect(names()).toEqual(['Item 1', 'Item 2', 'Item 3', 'Item 10']);
        expect(header('Name')).toHaveAttribute('aria-sort', 'ascending');
        expect(onSortChange).toHaveBeenLastCalledWith([{ columnId: 'name', direction: 'ascending' }], expect.objectContaining({ reason: 'trigger-press', columnId: 'name', event: expect.any(Event) }));
        await user.click(sortBy('Age'));
        expect(names()).toEqual(['Item 3', 'Item 10', 'Item 1', 'Item 2']);
        await user.click(sortBy('Age'));
        expect(names()).toEqual(['Item 1', 'Item 10', 'Item 3', 'Item 2']);
        await user.click(sortBy('Age'));
        expect(names()).toEqual(people.map(({ name }) => name));
        expect(header('Age')).toHaveAttribute('aria-sort', 'none');
    });

    test('several columns only with sortMode multiple', async() => {
        const user = userEvent.setup();
        const { rerender } = render(<Grid />);
        await user.click(sortBy('City'));
        await user.keyboard('{Shift>}');
        await user.click(sortBy('Name'));
        await user.keyboard('{/Shift}');
        expect(header('City')).toHaveAttribute('aria-sort', 'none');
        rerender(<Grid key="multiple" sortMode="multiple" />);
        await user.click(sortBy('City'));
        await user.keyboard('{Shift>}');
        await user.click(sortBy('Name'));
        await user.keyboard('{/Shift}');
        expect(names()).toEqual(['Item 2', 'Item 3', 'Item 1', 'Item 10']);
        expect(sortBy('City').querySelector('[data-sort-priority]')).toHaveAttribute('data-sort-priority', '1');
    });

    test('cancel() keeps the sort; controlled and manual sorting leave the rows alone', async() => {
        const user = userEvent.setup();
        const { rerender } = render(<Grid onSortChange={(_, details) => details.cancel()} />);
        await user.click(sortBy('Name'));
        expect(header('Name')).toHaveAttribute('aria-sort', 'none');
        const onSortChange = jest.fn();
        rerender(<Grid key="manual" manualSorting sort={[{ columnId: 'name', direction: 'descending' }]} onSortChange={onSortChange} />);
        expect(names()).toEqual(people.map(({ name }) => name));
        expect(header('Name')).toHaveAttribute('aria-sort', 'descending');
        await user.click(sortBy('Name'));
        expect(last(onSortChange)).toEqual([]);
        expect(header('Name')).toHaveAttribute('aria-sort', 'descending');
    });

    test('sortRows gives the order the grid shows, without changing the rows', () => {
        const sorted = sortRows(people, columns, [{ columnId: 'age', direction: 'ascending' }]);
        expect(sorted.map(({ id }) => id)).toEqual(['d', 'a', 'c', 'b']);
        expect(sortRows(people, columns, [])).toBe(people);
    });
});

describe('DataGrid selection', () => {
    test('follows the row id through sorting and filtering', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { rerender } = render(<Grid selectionMode="multiple" onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 10' }));
        expect(onChange).toHaveBeenLastCalledWith(['a'], expect.objectContaining({ reason: 'row-press' }));
        await user.click(sortBy('Name'));
        expect(row('Item 10')).toHaveAttribute('aria-selected', 'true');
        expect(row('Item 1')).toHaveAttribute('aria-selected', 'false');
        rerender(<Grid selectionMode="multiple" onSelectedRowsChange={onChange} rows={people.filter(({ id }) => id !== 'c')} />);
        expect(screen.getAllByRole('row', { selected: true })).toEqual([row('Item 10')]);
    });

    test('single mode replaces, and has no aria-multiselectable; none mode has no aria-selected', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { rerender } = render(<Grid selectionMode="single" onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 10' }));
        await user.click(screen.getByRole('rowheader', { name: 'Item 2' }));
        expect(last(onChange)).toEqual(['b']);
        expect(screen.getByRole('grid')).not.toHaveAttribute('aria-multiselectable');
        rerender(<Grid />);
        expect(row('Item 2')).not.toHaveAttribute('aria-selected');
    });

    test('a disabled row is skipped by presses, ranges and select all', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(<Grid selectionMode="multiple" isRowDisabled={({ id }) => id === 'b'} onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 2' }));
        expect(onChange).not.toHaveBeenCalled();
        expect(row('Item 2')).toHaveAttribute('aria-disabled', 'true');
        await user.click(screen.getByRole('rowheader', { name: 'Item 10' }));
        await user.keyboard('{Shift>}');
        await user.click(screen.getByRole('rowheader', { name: 'Item 1' }));
        await user.keyboard('{/Shift}');
        expect(last(onChange)).toEqual(['a', 'c']);
        await user.keyboard('{Control>}a{/Control}');
        expect(last(onChange)).toEqual(['a', 'c', 'd']);
    });

    test('select all keeps rows that are not in `rows`, such as other pages', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        render(
            <Grid selectionMode="multiple" defaultSelectedRows={['elsewhere']} onSelectedRowsChange={onChange} columns={[{ id: 'pick', header: <DataGrid.SelectAllCheckbox />, cell: () => <DataGrid.RowCheckbox /> }, ...columns]} />
        );
        const all = screen.getByRole('checkbox', { name: 'Select all rows' });
        expect(all).toHaveAttribute('aria-checked', 'false');
        await user.click(all);
        expect(last(onChange)).toEqual(['elsewhere', 'a', 'b', 'c', 'd']);
        await user.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]);
        expect(all).toHaveAttribute('aria-checked', 'mixed');
        await user.click(all);
        await user.click(all);
        expect(last(onChange)).toEqual(['elsewhere']);
    });

    test('a range builds on the current selection when the app has changed it', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { rerender } = render(<Grid selectionMode="multiple" selectedRows={[]} onSelectedRowsChange={onChange} />);
        const select = (ids: string[]) => rerender(<Grid selectionMode="multiple" selectedRows={ids} onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 10' }));
        select(['a']);
        await user.click(screen.getByRole('rowheader', { name: 'Item 1' }));
        select(['a', 'c']);
        select([]);
        await user.keyboard('{Shift>}');
        await user.click(screen.getByRole('rowheader', { name: 'Item 3' }));
        await user.keyboard('{/Shift}');
        expect(last(onChange)).toEqual(['c', 'd']);
    });

    test('replace mode, and none', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const { rerender } = render(<Grid selectionMode="multiple" rowPressSelection="replace" onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 10' }));
        await user.click(screen.getByRole('rowheader', { name: 'Item 1' }));
        expect(last(onChange)).toEqual(['c']);
        await user.keyboard('{Control>}');
        await user.click(screen.getByRole('rowheader', { name: 'Item 3' }));
        await user.keyboard('{/Control}');
        expect(last(onChange)).toEqual(['c', 'd']);
        onChange.mockClear();
        rerender(<Grid selectionMode="multiple" rowPressSelection="none" onSelectedRowsChange={onChange} />);
        await user.click(screen.getByRole('rowheader', { name: 'Item 2' }));
        expect(onChange).not.toHaveBeenCalled();
    });
});

describe('DataGrid columns', () => {
    test('hiding a column renumbers the rest, and can be refused', () => {
        const actions = createRef<DataGridActions>();
        const onHidden = jest.fn();
        const { rerender } = render(<Grid actionsRef={actions} onHiddenColumnsChange={onHidden} />);
        act(() => actions.current!.setColumnHidden('age', true));
        expect(onHidden).toHaveBeenLastCalledWith(['age'], expect.objectContaining({ reason: 'imperative-action', columnId: 'age' }));
        expect(screen.queryByRole('columnheader', { name: 'Age' })).toBeNull();
        expect(header('City')).toHaveAttribute('aria-colindex', '2');
        expect(screen.getByRole('grid')).toHaveAttribute('aria-colcount', '2');
        rerender(<Grid key="refuse" actionsRef={actions} onHiddenColumnsChange={(_, details) => details.cancel()} />);
        act(() => actions.current!.setColumnHidden('age', true));
        expect(header('Age')).toBeInTheDocument();
    });

    test('pinned columns move to the edges and stick', () => {
        render(<Grid columns={[columns[0], { ...columns[1], pin: 'end' } as DataGridColumnDefinition<Person>, { ...columns[2], pin: 'start' } as DataGridColumnDefinition<Person>]} />);
        expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['City', 'Name', 'Age']);
        expect(header('City')).toHaveStyle({ position: 'sticky' });
        expect(header('City')).toHaveAttribute('data-pinned', 'start');
    });

    test('keyboard resize reports a change that can be cancelled, then a commit that cannot', () => {
        const onChange = jest.fn();
        const onCommit = jest.fn();
        const { rerender } = render(<Grid onColumnWidthsChange={onChange} onColumnWidthsCommit={onCommit} />);
        const handle = () => screen.getByRole('separator', { name: 'Resize Name' });
        fireEvent.keyDown(handle(), { key: 'ArrowRight' });
        expect(onChange).toHaveBeenCalledWith({ name: 110 }, expect.objectContaining({ reason: 'keyboard', columnId: 'name', cancel: expect.any(Function) }));
        expect(onCommit).toHaveBeenCalledTimes(1);
        expect(onCommit).toHaveBeenCalledWith({ name: 110 }, { reason: 'keyboard', columnId: 'name', event: expect.any(Event) });
        expect(handle()).toHaveAttribute('aria-valuenow', '110');
        onCommit.mockClear();
        rerender(<Grid key="refuse" onColumnWidthsChange={(_, details) => details.cancel()} onColumnWidthsCommit={onCommit} />);
        fireEvent.keyDown(handle(), { key: 'ArrowRight' });
        expect(handle()).toHaveAttribute('aria-valuenow', '100');
        expect(onCommit).not.toHaveBeenCalled();
    });
});

describe('DataGrid rows and states', () => {
    test('server paging: total count and row positions', () => {
        const { rerender } = render(<Grid rowCount={400} rowOffset={100} manualSorting />);
        expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '401');
        expect(row('Item 10')).toHaveAttribute('aria-rowindex', '102');
        rerender(<Grid rowCount={-1} />);
        expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '-1');
    });

    test('empty and loading describe the grid', () => {
        const { rerender } = render(<Grid rows={[]} aria-describedby="hint" />);
        expect(screen.getByRole('grid')).toHaveAccessibleDescription('No people');
        rerender(<Grid rows={[]} loading />);
        expect(screen.getByRole('grid')).toHaveAccessibleDescription('Loading');
        expect(screen.getByRole('grid')).toHaveAttribute('aria-busy', 'true');
        rerender(<Grid />);
        expect(screen.getByRole('grid')).not.toHaveAttribute('aria-describedby');
    });

    test('without a header there is still one tab stop, and rows start at 1', () => {
        render(<Grid><DataGrid.Body /></Grid>);
        expect(screen.getByRole('grid')).toHaveAttribute('aria-rowcount', '4');
        expect(row('Item 10')).toHaveAttribute('aria-rowindex', '1');
        expect(screen.getByRole('rowheader', { name: 'Item 10' })).toHaveAttribute('tabindex', '0');
    });

    test('custom parts read the grid through useDataGrid', async() => {
        const Count = () => {
            const { rows, selectedRows } = useDataGrid<Person>();
            return <span role="status">{selectedRows.length} of {rows.length}</span>;
        };
        const user = userEvent.setup();
        render(<Grid selectionMode="multiple"><DataGrid.Body /><Count /></Grid>);
        await user.click(screen.getByRole('rowheader', { name: 'Item 2' }));
        expect(screen.getByRole('status')).toHaveTextContent('1 of 4');
    });

    test('parts outside the root say so', () => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<DataGrid.Header />)).toThrow('within DataGrid.Root');
    });
});

describe('DataGrid keyboard', () => {
    test('arrows and Space in StrictMode; focus follows its row through a sort', async() => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const grid = (sort: Props['sort']) => <StrictMode><Grid selectionMode="multiple" onSelectedRowsChange={onChange} sort={sort} /></StrictMode>;
        const { rerender } = render(grid([]));
        await user.tab();
        expect(sortBy('Name')).toHaveFocus();
        await user.keyboard('{ArrowDown}{ArrowDown}');
        const cell = screen.getByRole('rowheader', { name: 'Item 2' });
        expect(cell).toHaveFocus();
        await user.keyboard(' ');
        expect(onChange).toHaveBeenCalledTimes(1);
        rerender(grid([{ columnId: 'name', direction: 'descending' }]));
        expect(cell).toHaveFocus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('rowheader', { name: 'Item 1' })).toHaveFocus();
    });

    test('a handler that prevents the default turns the built-in one off', async() => {
        const user = userEvent.setup();
        const prevent = (event: React.SyntheticEvent) => event.preventDefault();
        const onSelected = jest.fn();
        render(
            <Grid selectionMode="multiple" onKeyDown={prevent} onSelectedRowsChange={onSelected}>
                <DataGrid.Header>{() => <DataGrid.Column><DataGrid.SortTrigger onClick={prevent} /></DataGrid.Column>}</DataGrid.Header>
                <DataGrid.Body>{() => <DataGrid.Row onClick={prevent} />}</DataGrid.Body>
            </Grid>
        );
        await user.click(sortBy('Name'));
        expect(header('Name')).toHaveAttribute('aria-sort', 'none');
        await user.click(screen.getByRole('rowheader', { name: 'Item 2' }));
        await user.keyboard('{ArrowDown} ');
        expect(screen.getByRole('rowheader', { name: 'Item 2' })).toHaveFocus();
        expect(onSelected).not.toHaveBeenCalled();
    });
});

test.each<[string, Props]>([
    ['rows', { selectionMode: 'multiple', defaultSelectedRows: ['a'], isRowDisabled: ({ id }) => id === 'b' }],
    ['no rows', { rows: [] }],
    ['loading', { rows: [], loading: true }]
])('axe finds nothing with %s', async(_, props) => {
    const { container } = render(<Grid {...props} />);
    const results = await axe.run(container, { runOnly: { type: 'tag', values: ACCESSIBILITY_TEST_TAGS } });
    expect(results.violations).toEqual([]);
});
