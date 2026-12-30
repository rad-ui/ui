import React from 'react';
import { render } from '@testing-library/react';
import * as axe from 'axe-core';
import { ACCESSIBILITY_TEST_TAGS } from '~/setupTests';
import Table from '../Table';

describe('Table accessibility', () => {
    test('axe: no violations', async() => {
        const { container } = render(<Table>Test</Table>);
        const results = await axe.run(container, { runOnly: { type: 'tag', values: ACCESSIBILITY_TEST_TAGS } });
        expect(results.violations).toHaveLength(0);
    });

    const renderTable = (props: React.ComponentProps<typeof Table.Root>) => render(
        <Table.Root {...props}>
            <Table.Head>
                <Table.Row><Table.ColumnCellHeader>Name</Table.ColumnCellHeader></Table.Row>
            </Table.Head>
            <Table.Body>
                <Table.Row><Table.Cell>Ada</Table.Cell></Table.Row>
            </Table.Body>
        </Table.Root>
    );

    test('aria-label on Table.Root names the table, not the wrapper without a role', () => {
        const { getByRole, container } = renderTable({ 'aria-label': 'Members' });
        expect(getByRole('table', { name: 'Members' })).toBeInTheDocument();
        expect(container.firstElementChild).not.toHaveAttribute('aria-label');
    });

    test('a wrapper with its own role keeps the name', () => {
        const { getByRole } = renderTable({ role: 'region', 'aria-label': 'Members', tabIndex: 0 });
        expect(getByRole('region', { name: 'Members' })).toBeInTheDocument();
        expect(getByRole('table')).not.toHaveAttribute('aria-label');
    });

    test('column headers have a scope', () => {
        const { getByRole } = renderTable({});
        expect(getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
    });
});
