export const components = ['Tree'];

export default async ({ page, expect, audit }) => {
    await expect(page.getByRole('tree', { name: 'Files' })).toBeVisible();
    const item = (name) => page.getByRole('treeitem', { name });
    await expect(item('app.tsx')).toBeVisible();
    await expect(item('readme.md')).toBeVisible();
    await expect(item('utils.ts')).toHaveCount(0);
    await expect(item('lib')).toHaveAttribute('aria-expanded', 'false');
    await item('lib').click();
    await expect(item('utils.ts')).toBeVisible();
    await audit('lib open');
    await item('lib').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(item('utils.ts')).toHaveCount(0);
};
