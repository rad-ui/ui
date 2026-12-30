# Table

> Rows and columns of data.

Package: `@radui/ui@1.3.0`. Docs: https://www.rad-ui.com/docs/components/table

```tsx
import Table from '@radui/ui/Table'
```

Parts: `Table.Root`, `Table.Body`, `Table.Head`, `Table.Row`, `Table.Cell`, `Table.ColumnCellHeader`, `Table.ColumnResizeHandle`. Always use the parts: `<Table>` on its own is not a component.

## What it does

- Head, body, rows and cells with the right table semantics for screen readers
- Optional resizable columns, by drag or keyboard, with controlled or uncontrolled widths
- Alignment per column and size and variant from the theme

## Known issues in 1.3.0

- `aria-label` on `Table.Root` lands on a wrapper without a role and names nothing. Name the table with `<caption>` as the first child of `Table.Root`, and give column headers `scope="col"`.

## Anatomy

```tsx
import Table from "@radui/ui/Table";

export default () => {
    return (
        <Table.Root>
            <Table.Head>
                <Table.Row>
                    <Table.ColumnCellHeader>Column header</Table.ColumnCellHeader>
                </Table.Row>
            </Table.Head>
            <Table.Body>
                <Table.Row>
                    <Table.Cell>Cell</Table.Cell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    )
}
```

## Example

```tsx
"use client"
import Table from "@radui/ui/Table";

const columns = [
  { name: 'Name', id: 'name' },
  { name: 'Role', id: 'role' },
  { name: 'Ability', id: 'ability' },
  { name: 'Ship', id: 'ship' },
  { name: 'Status', id: 'status' }
] as const;

const data = [
  { 
    id: '1', 
    name: 'Neo (Thomas Anderson)', 
    role: 'The One', 
    ability: 'Code manipulation, Flight', 
    ship: 'Nebuchadnezzar',
    status: 'Awakened' 
  },
  { 
    id: '2', 
    name: 'Trinity', 
    role: 'First Mate', 
    ability: 'Hacking, Combat',
    ship: 'Nebuchadnezzar',
    status: 'Awakened' 
  },
  { 
    id: '3', 
    name: 'Morpheus', 
    role: 'Captain', 
    ability: 'Leadership, Combat',
    ship: 'Nebuchadnezzar',
    status: 'Awakened' 
  },
  { 
    id: '4', 
    name: 'Agent Smith', 
    role: 'Agent', 
    ability: 'Replication, Possession',
    ship: 'None',
    status: 'Program' 
  },
  { 
    id: '5', 
    name: 'Cypher', 
    role: 'Operator', 
    ability: 'Matrix Monitoring',
    ship: 'Nebuchadnezzar',
    status: 'Traitor' 
  },
  { 
    id: '6', 
    name: 'Oracle', 
    role: 'Guide', 
    ability: 'Foresight',
    ship: 'None',
    status: 'Program' 
  },
  { 
    id: '7', 
    name: 'Niobe', 
    role: 'Captain', 
    ability: 'Piloting, Combat',
    ship: 'Logos',
    status: 'Awakened' 
  },
  { 
    id: '8', 
    name: 'Tank', 
    role: 'Operator', 
    ability: 'Matrix Monitoring',
    ship: 'Nebuchadnezzar',
    status: 'Born Free' 
  }
];

const TableExample = () => {
  return (
  <div className="w-full max-w-4xl">
     <Table.Root>
            <Table.Head>
                <Table.Row>
                    {columns.map((column) => (
                        <Table.ColumnCellHeader key={column.id}>
                            {column.name}
                        </Table.ColumnCellHeader>
                    ))}
                </Table.Row>
            </Table.Head>
            <Table.Body>
                {data.map((row) => (
                    <Table.Row key={row.id}>
                        {columns.map((column) => (
                            <Table.Cell key={`${row.id}-${column.id}`}>
                                {row[column.id]}
                            </Table.Cell>
                        ))}
                    </Table.Row>
                ))}
            </Table.Body>
        </Table.Root>
  </div>)
}

export default TableExample;
```

## API

### Table.Root

The root component for the Table. Takes every `div` attribute.

- `size`: `'small' | 'medium' | 'large'`. Row density. Defaults to `medium`.
- `variant`: `'surface' | 'ghost'`. `surface` (default) draws a framed panel; `ghost` sits directly on the page.
- `resizable`: `boolean`.
- `defaultColumnWidths`: `number[] | ColumnWidths`.
- `columnWidths`: `number[] | ColumnWidths`.
- `onColumnWidthsChange`: `(widths: ColumnWidths) => void`.
- `minColumnWidth`: `number`.
- `resizeHandleVisibility`: `'always' | 'hover'`.

Data attributes: `data-resizable`, `data-resize-handle-visibility`, `data-resizing`, `data-size`, `data-variant`.

### Table.Body

The body component for the Table. Takes every HTML attribute. Supports `asChild`.

### Table.Head

The head component for the Table. Takes every HTML attribute. Supports `asChild`.

### Table.Row

The row component for the Table. Takes every HTML attribute. Supports `asChild`.

### Table.Cell

The cell component for the Table. Takes every HTML attribute. Supports `asChild`.

- `columnIndex`: `number`.
- `align`: `'center' | 'start' | 'end'`. Horizontal alignment of the cell content. Use `end` for numeric columns.

Data attributes: `data-align`, `data-resizable`.

### Table.ColumnCellHeader

The table header-cell component rendered inside a Table.Row. Takes every HTML attribute. Supports `asChild`.

- `columnIndex`: `number`.
- `align`: `'center' | 'start' | 'end'`. Horizontal alignment of the header text. Match the column's cells.

Data attributes: `data-align`, `data-resizable`.

### Table.ColumnResizeHandle

Takes every `div` attribute.

- `aria-label`: `string`. Defines a string value that labels the current element.

Data attributes: `data-resize-handle-visibility`, `data-slot` (`table-column-resize-handle`), `data-state` (`active`).

### Functions

- `useTable`: `() => TableContextValue`.

## Types

```ts
type ColumnWidths = Record<number, number>;

interface TableContextValue {
    rootClass: string;
    resizable: boolean;
    resizeHandleVisibility: TableResizeHandleVisibility;
    columnCount: number;
    minColumnWidth: number;
    registerColumnIndex: (columnIndex: number) => void;
    columnWidths: ColumnWidths;
    getColumnStyle: (columnIndex: number) => CSSProperties | undefined;
    startColumnResize: (columnIndex: number, headerElement: HTMLElement, event: MouseEvent | TouchEvent) => void;
    handleColumnResizeKeyDown: (columnIndex: number, headerElement: HTMLElement, event: KeyboardEvent) => void;
    isResizing: boolean;
    activeColumnIndex: number | null;
}

type TableResizeHandleVisibility = 'hover' | 'always';
```
