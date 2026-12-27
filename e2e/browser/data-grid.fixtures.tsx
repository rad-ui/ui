import React, { StrictMode, useState } from 'react';
import DataGrid, { type DataGridActions, type DataGridColumnDefinition, type DataGridSort } from '~/components/ui/DataGrid/DataGrid';
import DropdownMenu from '~/components/ui/DropdownMenu/DropdownMenu';
import Dialog from '~/components/ui/Dialog/Dialog';
import Theme from '~/components/ui/Theme/Theme';

type Row = { id: string; name: string; age: number; city: string };

const people: Row[] = Array.from({ length: 40 }, (_, index) => ({
    id: `p${index}`,
    name: `Person ${index}`,
    age: 20 + ((index * 13) % 50),
    city: ['Oslo', 'Lagos', 'Lyon', 'Milan'][index % 4]
}));

const columns: DataGridColumnDefinition<Row>[] = [
    { id: 'select', label: 'Selection', header: <DataGrid.SelectAllCheckbox />, cell: ({ row }) => <DataGrid.RowCheckbox aria-label={`Select ${row.name}`} />, width: 48 },
    { id: 'name', header: 'Name', accessor: 'name', width: 160, rowHeader: true, sortable: true, resizable: true },
    { id: 'age', header: 'Age', accessor: 'age', width: 100, sortable: true, resizable: true, minWidth: 60, maxWidth: 300 },
    { id: 'city', header: 'City', accessor: 'city', width: 140, sortable: true }
];

const Shell = ({ children, dir }: { children: React.ReactNode; dir?: 'ltr' | 'rtl' }) => (
    <Theme classNamespace="rad-ui">
        <div dir={dir} style={{ padding: 16, width: 700 }}>
            <button>before</button>
            {children}
            <button>after</button>
        </div>
    </Theme>
);

const log = (name: string) => (...args: unknown[]) => {
    const target = window as unknown as { __log?: unknown[] };
    (target.__log ??= []).push([name, args[0], (args[1] as { reason?: string })?.reason]);
};

/** `?dir=rtl` turns it around. */
export const Basic = ({ dir }: { dir?: 'ltr' | 'rtl' }) => (
    <Shell dir={dir}>
        <DataGrid.Root
            aria-label="People" rows={people} columns={columns} dir={dir} sortMode="multiple" selectionMode="multiple"
            isRowDisabled={isDisabled} onSelectedRowsChange={log('selection')} onSortChange={log('sort')}
            onColumnWidthsChange={log('widths')} onColumnWidthsCommit={log('commit')} style={{ height: 300 }}
        >
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);
const isDisabled = (row: Row) => row.id === 'p3';
export const Rtl = () => <Basic dir="rtl" />;

const controlColumns: DataGridColumnDefinition<Row>[] = [
    { id: 'name', header: 'Name', accessor: 'name', width: 140, rowHeader: true },
    { id: 'one', header: 'One button', width: 120, cell: ({ row }) => <button onClick={() => log('press')(row.id)}>Open {row.id}</button> },
    { id: 'two', header: 'Two buttons', width: 180, cell: ({ row }) => <><button>Edit {row.id}</button><button>Delete {row.id}</button></> },
    { id: 'text', header: 'Text', width: 180, cell: ({ row }) => <input aria-label={`Note ${row.id}`} defaultValue={row.city} style={{ width: 120 }} /> },
    {
        id: 'menu',
        header: 'Menu',
        width: 100,
        cell: ({ row }) => (
            <DropdownMenu.Root>
                <DropdownMenu.Trigger>Menu {row.id}</DropdownMenu.Trigger>
                <DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item label="Copy">Copy</DropdownMenu.Item><DropdownMenu.Item label="Move">Move</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal>
            </DropdownMenu.Root>
        )
    }
];
export const Controls = () => (
    <Shell>
        <DataGrid.Root aria-label="Controls" rows={people.slice(0, 6)} columns={controlColumns} selectionMode="multiple" onSelectedRowsChange={log('selection')}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);

const pinned: DataGridColumnDefinition<Row>[] = [
    { id: 'name', header: 'Name', accessor: 'name', width: 120, pin: 'start', rowHeader: true },
    ...Array.from({ length: 8 }, (_, index): DataGridColumnDefinition<Row> => ({ id: `m${index}`, header: `M${index}`, accessor: (row) => `${row.age}-${index}`, width: 150 })),
    { id: 'city', header: 'City', accessor: 'city', width: 110, pin: 'end', resizable: true }
];
export const Pinned = ({ dir }: { dir?: 'ltr' | 'rtl' }) => (
    <Shell dir={dir}>
        <DataGrid.Root aria-label="Pinned" rows={people} columns={pinned} dir={dir} style={{ height: 300 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);
export const PinnedRtl = () => <Pinned dir="rtl" />;

type Wide = { id: string } & Record<string, string | number>;
const wideRows: Wide[] = Array.from({ length: 10_000 }, (_, row) => ({
    id: `r${row}`,
    ...Object.fromEntries(Array.from({ length: 20 }, (_, column) => [`c${column}`, (row * (column + 3)) % 9973]))
}));
const wideColumns: DataGridColumnDefinition<Wide>[] = Array.from({ length: 20 }, (_, index) => ({
    id: `c${index}`, header: `C${index}`, accessor: `c${index}`, width: 100, sortable: true, resizable: true, pin: index === 0 ? 'start' : undefined
}));
export const Large = () => (
    <Shell>
        <DataGrid.Root aria-label="Large" rows={wideRows} columns={wideColumns} virtualized rowHeight={32} selectionMode="multiple" style={{ height: 600 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);

type Note = { id: string; title: string; body: string };
const notes: Note[] = Array.from({ length: 3000 }, (_, index) => ({ id: `n${index}`, title: `Note ${index}`, body: 'lorem ipsum dolor sit amet '.repeat(1 + ((index * 7) % 9)) }));
const noteColumns: DataGridColumnDefinition<Note>[] = [
    { id: 'title', header: 'Title', accessor: 'title', width: 120, rowHeader: true },
    { id: 'body', header: 'Body', accessor: 'body', width: 300, resizable: true }
];
export const Measured = () => {
    const [ref] = useState(() => ({ current: null as DataGridActions | null }));
    (window as any).__grid = ref;
    return (
        <Shell>
            <DataGrid.Root aria-label="Notes" rows={notes} columns={noteColumns} virtualized estimatedRowHeight={40} actionsRef={ref} style={{ height: 400 }}>
                <DataGrid.Header />
                <DataGrid.Body />
            </DataGrid.Root>
        </Shell>
    );
};

export const Dynamic = () => {
    const [rows, setRows] = useState(people.slice(0, 10));
    const [hidden, setHidden] = useState<string[]>([]);
    (window as any).__set = { setRows, setHidden, people };
    return (
        <Shell>
            <DataGrid.Root aria-label="Dynamic" rows={rows} columns={columns} hiddenColumns={hidden} onHiddenColumnsChange={setHidden}>
                <DataGrid.Header />
                <DataGrid.Body />
                <DataGrid.Empty>Nothing here</DataGrid.Empty>
            </DataGrid.Root>
        </Shell>
    );
};

const ssrSort: DataGridSort = [{ columnId: 'c3', direction: 'descending' }];
export const Ssr = () => (
    <StrictMode>
        <Theme classNamespace="rad-ui">
            <DataGrid.Root aria-label="Large" rows={wideRows} columns={wideColumns} defaultSort={ssrSort} locale="en" virtualized rowHeight={32} selectionMode="multiple" style={{ height: 600 }}>
                <DataGrid.Header />
                <DataGrid.Body />
            </DataGrid.Root>
        </Theme>
    </StrictMode>
);

export const Headerless = () => (
    <Shell>
        <DataGrid.Root aria-label="Headerless" rows={people} columns={columns} style={{ height: 300 }}>
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);

/** Taller than the window, so the page scrolls and the grid doesn't. */
export const PageScroll = () => (
    <Shell>
        <DataGrid.Root aria-label="Tall" rows={people} columns={columns} selectionMode="multiple">
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);

/** Rows arrive after the first render, as from a server; `__set.setRows` changes them. */
export const Late = ({ measured }: { measured?: boolean }) => {
    const [rows, setRows] = useState<Wide[]>([]);
    const [sort, setSort] = useState<DataGridSort>([]);
    const [ref] = useState(() => ({ current: null as DataGridActions | null }));
    Object.assign(window, { __grid: ref, __set: { setRows, setSort, wideRows } });
    return (
        <StrictMode>
            <Shell>
                <DataGrid.Root
                    aria-label="Late" rows={rows} columns={wideColumns} sort={sort} onSortChange={setSort} loading={!rows.length} actionsRef={ref}
                    virtualized rowHeight={measured ? undefined : 32} selectionMode="multiple" onSelectedRowsChange={log('selection')} style={{ height: 400 }}
                >
                    <DataGrid.Header />
                    <DataGrid.Body />
                    <DataGrid.Loading>Loading rows</DataGrid.Loading>
                </DataGrid.Root>
            </Shell>
        </StrictMode>
    );
};
export const LateMeasured = () => <Late measured />;

const SaveButton = ({ id }: { id: string }) => {
    const [state, setState] = useState<'idle' | 'disabled' | 'gone'>('idle');
    if (state === 'gone') return <span>Saved {id}</span>;
    return <button disabled={state === 'disabled'} onClick={() => setState(id === 'p0' ? 'disabled' : 'gone')}>Save {id}</button>;
};
const saveColumns: DataGridColumnDefinition<Row>[] = [
    { id: 'name', header: 'Name', accessor: 'name', rowHeader: true },
    { id: 'save', header: 'Save', cell: ({ row }) => <SaveButton id={row.id} /> },
    { id: 'two', header: 'Two', cell: ({ row }) => <><button>Edit {row.id}</button><button>Delete {row.id}</button></> }
];
export const InDialog = () => (
    <Theme classNamespace="rad-ui">
        <Dialog.Root>
            <Dialog.Trigger>Open</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Content>
                    <Dialog.Title>People</Dialog.Title>
                    <DataGrid.Root aria-label="People" rows={people.slice(0, 4)} columns={saveColumns}>
                        <DataGrid.Header />
                        <DataGrid.Body />
                    </DataGrid.Root>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    </Theme>
);

/** Counts renders of cells, and calls of a handler passed to every part. */
export const Handlers = () => {
    const on = (part: string) => Object.fromEntries(['onClick', 'onKeyDown', 'onFocus', 'onBlur', 'onPointerDown', 'onPointerMove', 'onPointerUp', 'onMouseDown'].map((name) => [name, () => log(`${part} ${name}`)(null)]));
    return (
        <Shell>
            <DataGrid.Root {...on('Root')} aria-label="Handlers" rows={people.slice(0, 6)} columns={columns} selectionMode="multiple" onSelectedRowsChange={log('selection')} onSortChange={log('sort')} onColumnWidthsChange={log('widths')}>
                <DataGrid.Header {...on('Header')}>
                    {(column) => (
                        <DataGrid.Column {...on('Column')}>
                            {column.id === 'select' ? <DataGrid.SelectAllCheckbox {...on('SelectAllCheckbox')} /> : <DataGrid.SortTrigger {...on('SortTrigger')} />}
                            {column.resizable && <DataGrid.ResizeHandle {...on('ResizeHandle')} />}
                        </DataGrid.Column>
                    )}
                </DataGrid.Header>
                <DataGrid.Body {...on('Body')}>
                    {() => (
                        <DataGrid.Row {...on('Row')}>
                            {(column) => <DataGrid.Cell {...on('Cell')}>{column.id === 'select' ? <DataGrid.RowCheckbox {...on('RowCheckbox')} /> : undefined}</DataGrid.Cell>}
                        </DataGrid.Row>
                    )}
                </DataGrid.Body>
            </DataGrid.Root>
        </Shell>
    );
};

const countedColumns = wideColumns.map((column): DataGridColumnDefinition<Wide> => ({
    ...column,
    cell: ({ value }) => {
        const target = window as unknown as { __cells?: number };
        target.__cells = (target.__cells ?? 0) + 1;
        return String(value);
    }
} as DataGridColumnDefinition<Wide>));
export const Counted = () => (
    <Shell>
        <DataGrid.Root aria-label="Counted" rows={wideRows} columns={countedColumns} virtualized rowHeight={32} selectionMode="multiple" style={{ height: 400 }}>
            <DataGrid.Header />
            <DataGrid.Body />
        </DataGrid.Root>
    </Shell>
);
