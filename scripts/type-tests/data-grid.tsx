import DataGrid, { sortRows, type DataGridColumnDefinition, type DataGridSort } from '@radui/ui/DataGrid';

type Person = { id: string; name: string; age: number };
const people: Person[] = [{ id: 'a', name: 'Ada', age: 36 }];

const columns: DataGridColumnDefinition<Person>[] = [
    { id: 'name', accessor: 'name', cell: ({ value, row }) => `${value.toUpperCase()} ${row.age}` },
    { id: 'age', accessor: 'age', compare: (a, b) => a - b },
    { id: 'initial', accessor: (row) => row.name[0] },
    { id: 'actions', header: 'Actions', cell: ({ row }) => row.id },
    // @ts-expect-error Ages are numbers, not text.
    { id: 'wrong', accessor: 'age', cell: ({ value }) => value.toUpperCase() },
    // @ts-expect-error People have no email.
    { id: 'missing', accessor: 'email' }
];

const sort: DataGridSort = [{ columnId: 'age', direction: 'ascending' }];
const sorted: readonly Person[] = sortRows(people, columns, sort);

<DataGrid.Root
    rows={sorted}
    columns={columns}
    getRowId={(row) => row.id}
    isRowDisabled={(row) => row.age < 18}
    onSelectedRowsChange={(ids: string[], details) => {
        if (details.reason === 'select-all') details.cancel();
        // @ts-expect-error Not a reason for a selection change.
        if (details.reason === 'drag') details.cancel();
    }}
    onColumnWidthsCommit={(widths, details) => {
        const width: number = widths[details.columnId];
        // @ts-expect-error A finished resize can't be cancelled.
        details.cancel();
        return width;
    }}
>
    <DataGrid.Header>{(column) => <DataGrid.Column key={column.id} />}</DataGrid.Header>
    <DataGrid.Body>{(row: Person, { selected }) => <DataGrid.Row className={selected ? row.name : undefined} />}</DataGrid.Body>
</DataGrid.Root>;
