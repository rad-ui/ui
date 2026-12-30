export const components = ['Table'];

export default async ({ page, expect }) => {
    const table = page.getByRole('table', { name: 'Members' });
    await expect(table).toBeVisible();
    await expect(table.locator('thead th, [role="columnheader"]')).toHaveText(['Name', 'Role']);
    await expect(table.getByRole('row')).toHaveCount(3);
    await expect(table.getByRole('row').nth(2).getByRole('cell')).toHaveText(['Grace', 'Editor']);
};
