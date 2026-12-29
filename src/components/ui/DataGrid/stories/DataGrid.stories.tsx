import React, { useEffect, useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';
import Button from '~/components/ui/Button/Button';
import DataGrid, { useDataGrid, type DataGridColumnDefinition, type DataGridSort } from '../DataGrid';

// Not stable yet, so it stays under WIP (see knowledge/releases/how-rad-ui-releases-are-made.md).
const meta: Meta<typeof DataGrid> = {
    title: 'WIP/DataGrid',
    component: DataGrid,
    decorators: [(Story) => <SandboxEditor><div className="p-6"><Story /></div></SandboxEditor>]
};

export default meta;
type Story = StoryObj<any>;

type Order = { id: string; customer: string; city: string; status: 'Paid' | 'Pending' | 'Refunded'; items: number; total: number | null; placed: Date };

const CUSTOMERS = ['Asha Rao', 'Ben Okafor', 'Chiara Conti', 'Dev Patel', 'Elif Kaya', 'Finn Berg', 'Grace Liu', 'Hugo Martin'];
const CITIES = ['Hyderabad', 'Lagos', 'Milan', 'Leicester', 'Izmir', 'Oslo', 'Taipei', 'Lyon'];
const STATUSES: Order['status'][] = ['Paid', 'Pending', 'Refunded'];

const makeOrders = (count: number): Order[] => Array.from({ length: count }, (_, index) => ({
    id: `ORD-${1001 + index}`,
    customer: CUSTOMERS[(index * 5) % CUSTOMERS.length],
    city: CITIES[(index * 3) % CITIES.length],
    status: STATUSES[(index * 7) % 3],
    items: 1 + ((index * 11) % 9),
    total: index % 13 === 4 ? null : 20 + ((index * 7919) % 48000) / 100,
    placed: new Date(Date.UTC(2026, 0, 1 + ((index * 17) % 330)))
}));

const orders = makeOrders(24);
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const columns: DataGridColumnDefinition<Order>[] = [
    { id: 'id', header: 'Order', accessor: 'id', width: 110, rowHeader: true, sortable: true, resizable: true },
    { id: 'customer', header: 'Customer', accessor: 'customer', width: 170, grow: 1, sortable: true, resizable: true },
    { id: 'city', header: 'City', accessor: 'city', width: 140, sortable: true, resizable: true },
    { id: 'status', header: 'Status', accessor: 'status', width: 120, sortable: true, resizable: true },
    { id: 'items', header: 'Items', accessor: 'items', width: 90, align: 'end', sortable: true, resizable: true },
    { id: 'total', header: 'Total', accessor: 'total', width: 120, align: 'end', sortable: true, resizable: true, cell: ({ value }) => (value === null ? '–' : money.format(value)) },
    { id: 'placed', header: 'Placed', accessor: 'placed', width: 140, sortable: true, resizable: true, cell: ({ value }) => date.format(value) }
];

const selectColumn: DataGridColumnDefinition<Order> = {
    id: 'select',
    label: 'Selection',
    header: <DataGrid.SelectAllCheckbox />,
    cell: ({ row }) => <DataGrid.RowCheckbox aria-label={`Select ${row.id}`} />,
    width: 44,
    pin: 'start'
};
const selectableColumns = [selectColumn, ...columns];

export const Default: Story = {
    render: () => (
        <DataGrid.Root aria-label="Orders" rows={orders} columns={columns} defaultSort={[{ columnId: 'total', direction: 'descending' }]} sortMode="multiple" style={{ maxHeight: 420 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    )
};

const SelectionExample = () => {
    const [selected, setSelected] = useState<string[]>(['ORD-1002']);
    return (
        <>
            <p className="mb-2 text-gray-1000" role="status">{selected.length} selected. Refunded orders can’t be selected.</p>
            <DataGrid.Root
                aria-label="Orders"
                rows={orders}
                columns={selectableColumns}
                selectionMode="multiple"
                selectedRows={selected}
                onSelectedRowsChange={setSelected}
                isRowDisabled={isRefunded}
                style={{ maxHeight: 420 }}
            >
                <DataGrid.Header />
                <DataGrid.Body />
            </DataGrid.Root>
        </>
    );
};
const isRefunded = (order: Order) => order.status === 'Refunded';

export const Selection: Story = { render: () => <SelectionExample /> };

const HideButton = ({ id }: { id: string }) => {
    const { actions } = useDataGrid<Order>();
    return <button type="button" aria-label={`Hide ${id}`} className="ms-auto text-xs" style={{ position: 'relative', marginInlineEnd: 8 }} onClick={() => actions.setColumnHidden(id, true)}>Hide</button>;
};

// Room for the button in the headers.
const hideableColumns = columns.map((column) => ({ ...column, width: 160 }) as DataGridColumnDefinition<Order>);

const VisibilityExample = () => {
    const [hidden, setHidden] = useState<string[]>(['city']);
    return (
        <>
            <fieldset className="mb-3 flex gap-4 text-gray-1000">
                <legend>Columns</legend>
                {columns.map(({ id, header }) => (
                    <label key={id} className="flex gap-1">
                        <input type="checkbox" checked={!hidden.includes(id)} onChange={(event) => setHidden(event.target.checked ? hidden.filter((entry) => entry !== id) : [...hidden, id])} />
                        {header}
                    </label>
                ))}
            </fieldset>
            <DataGrid.Root aria-label="Orders" rows={orders} columns={hideableColumns} hiddenColumns={hidden} onHiddenColumnsChange={setHidden} style={{ maxHeight: 360 }}>
                <DataGrid.Header>
                    {(column) => (
                        <DataGrid.Column>
                            <DataGrid.SortTrigger />
                            <HideButton id={column.id} />
                            <DataGrid.ResizeHandle />
                        </DataGrid.Column>
                    )}
                </DataGrid.Header>
                <DataGrid.Body />
            </DataGrid.Root>
        </>
    );
};

export const ColumnVisibility: Story = { render: () => <VisibilityExample /> };

const pinnedColumns: DataGridColumnDefinition<Order>[] = [
    selectColumn,
    { ...columns[0], pin: 'start' } as DataGridColumnDefinition<Order>,
    ...columns.slice(1).map((column) => ({ ...column, width: 220 }) as DataGridColumnDefinition<Order>),
    {
        id: 'actions',
        header: 'Actions',
        width: 150,
        pin: 'end',
        resizable: true,
        cell: ({ row }) => (
            <span className="flex gap-2">
                <button type="button" aria-label={`Edit ${row.id}`}>Edit</button>
                <button type="button" aria-label={`Refund ${row.id}`}>Refund</button>
            </span>
        )
    }
];

export const PinnedColumns: Story = {
    render: () => (
        <DataGrid.Root aria-label="Orders" rows={orders} columns={pinnedColumns} selectionMode="multiple" style={{ maxHeight: 420 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    )
};

export const RightToLeft: Story = {
    render: () => (
        <DataGrid.Root dir="rtl" aria-label="Orders" rows={orders} columns={pinnedColumns} selectionMode="multiple" style={{ maxHeight: 420 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    )
};

type Wide = { id: string } & Record<string, string | number>;
const wideRows: Wide[] = Array.from({ length: 10_000 }, (_, row) => ({
    id: `r${row}`,
    ...Object.fromEntries(Array.from({ length: 20 }, (_, column) => [`c${column}`, column === 0 ? `Row ${row + 1}` : (row * (column + 3)) % 9973]))
}));
const wideColumns: DataGridColumnDefinition<Wide>[] = Array.from({ length: 20 }, (_, index) => ({
    id: `c${index}`, header: index === 0 ? 'Name' : `Metric ${index}`, accessor: `c${index}`, width: 120, sortable: true, resizable: true, rowHeader: index === 0, pin: index === 0 ? 'start' : undefined
}));

export const Virtualized: Story = {
    render: () => (
        <DataGrid.Root aria-label="Metrics, 10,000 rows" rows={wideRows} columns={wideColumns} virtualized rowHeight={36} selectionMode="multiple" style={{ height: 480 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    )
};

type Note = { id: string; title: string; body: string };
const notes: Note[] = Array.from({ length: 2000 }, (_, index) => ({
    id: `n${index}`,
    title: `Note ${index + 1}`,
    body: 'The quick brown fox jumps over the lazy dog. '.repeat(1 + ((index * 7) % 6))
}));
const noteColumns: DataGridColumnDefinition<Note>[] = [
    { id: 'title', header: 'Title', accessor: 'title', width: 120, rowHeader: true },
    { id: 'body', header: 'Body', accessor: 'body', width: 300, grow: 1, resizable: true }
];

export const MeasuredRowHeights: Story = {
    render: () => (
        <DataGrid.Root aria-label="Notes" rows={notes} columns={noteColumns} virtualized estimatedRowHeight={60} style={{ height: 480 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    )
};

const ALL = makeOrders(237);
const PAGE = 10;

/** Stands in for a server: sorts and pages, after a delay. */
const fetchPage = (sort: DataGridSort, page: number) => new Promise<Order[]>((resolve) => {
    const [first] = sort;
    const sorted = !first
        ? ALL
        : [...ALL].sort((a, b) => {
            const [x, y] = [a, b].map((order) => order[first.columnId as keyof Order] ?? 0);
            return (x < y ? -1 : x > y ? 1 : 0) * (first.direction === 'ascending' ? 1 : -1);
        });
    setTimeout(() => resolve(sorted.slice(page * PAGE, (page + 1) * PAGE)), 600);
});

const ServerExample = () => {
    const [sort, setSort] = useState<DataGridSort>([]);
    const [page, setPage] = useState(0);
    const [rows, setRows] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let current = true;
        setLoading(true);
        fetchPage(sort, page).then((next) => {
            if (!current) return;
            setRows(next);
            setLoading(false);
        });
        return () => { current = false; };
    }, [sort, page]);
    const pages = Math.ceil(ALL.length / PAGE);
    return (
        <>
            <DataGrid.Root
                aria-label="Orders"
                rows={rows}
                columns={columns}
                manualSorting
                sort={sort}
                onSortChange={(next) => { setSort(next); setPage(0); }}
                rowCount={ALL.length}
                rowOffset={page * PAGE}
                loading={loading}
            >
                <DataGrid.Header />
                <DataGrid.Body />
                <DataGrid.Loading>Loading orders…</DataGrid.Loading>
            </DataGrid.Root>
            <div className="mt-3 flex items-center gap-3 text-gray-1000">
                <Button disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
                <span role="status">Page {page + 1} of {pages}</span>
                <Button disabled={page === pages - 1} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
        </>
    );
};

export const ServerSortingAndPaging: Story = { render: () => <ServerExample /> };

const EmptyExample = () => {
    const [query, setQuery] = useState('zz');
    const rows = useMemo(() => orders.filter((order) => order.customer.toLowerCase().includes(query.toLowerCase())), [query]);
    return (
        <>
            <label className="mb-3 flex gap-2 text-gray-1000">Customer <input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
            <DataGrid.Root aria-label="Orders" rows={rows} columns={columns} style={{ maxHeight: 360 }}>
                <DataGrid.Header />
                <DataGrid.Body />
                <DataGrid.Empty>No orders match.</DataGrid.Empty>
            </DataGrid.Root>
        </>
    );
};

export const Empty: Story = { render: () => <EmptyExample /> };
