export const components = ['Dialog', 'Field', 'Button'];

export default async ({ page, expect, audit }) => {
    const open = page.getByRole('button', { name: 'Edit profile' });
    const dialog = page.getByRole('dialog', { name: 'Edit profile' });
    await open.click();
    await expect(dialog).toBeVisible();
    await audit('dialog open');
    const name = dialog.getByRole('textbox', { name: 'Name' });
    await expect(name).toHaveValue('Ada');
    await name.fill('Grace');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await expect(page.getByText('Name: Ada')).toBeVisible();

    await open.click();
    await expect(name).toHaveValue('Ada');
    await name.fill('Grace');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText('Name: Grace')).toBeVisible();
};
