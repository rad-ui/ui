export const components = ['Toast', 'Button'];

export default async ({ page, expect, audit }) => {
    const save = page.getByRole('button', { name: 'Save' });
    await save.click();
    const toast = page.getByRole('status').filter({ hasText: 'Saved' });
    await expect(toast).toHaveCount(1);
    await expect(toast).toContainText('Your changes are live.');
    await audit('one toast');
    await save.click();
    await expect(toast).toHaveCount(2);
};
