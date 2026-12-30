export const components = ['DropdownMenu'];

export default async ({ page, expect, audit }) => {
    const trigger = page.getByRole('button', { name: 'Row actions' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await audit('menu open');
    await expect(page.getByRole('menuitem', { name: 'Archive' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.click();
    const duplicate = page.getByRole('menuitem', { name: 'Duplicate' });
    await expect(duplicate).toBeVisible();
    await page.keyboard.press('ArrowDown');
    if (!await duplicate.evaluate((node) => node === document.activeElement)) await page.keyboard.press('ArrowDown');
    await expect(duplicate).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(page.getByText('Last action: Duplicate')).toBeVisible();
};
