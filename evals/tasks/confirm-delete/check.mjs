export const components = ['AlertDialog', 'Button'];

export default async ({ page, expect, audit }) => {
    const remove = page.getByRole('button', { name: 'Delete report.pdf' });
    const dialog = page.getByRole('alertdialog', { name: 'Delete file?' });
    await remove.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(/report\.pdf/);
    await audit('dialog open');
    await page.mouse.click(4, 4);
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(remove).toBeVisible();

    await remove.click();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('report.pdf')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Delete notes.txt' })).toBeVisible();
};
