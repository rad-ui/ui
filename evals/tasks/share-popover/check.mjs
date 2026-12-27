export const components = ['Popover', 'Field', 'Button'];

export default async ({ page, expect, audit }) => {
    const trigger = page.getByRole('button', { name: 'Share', exact: true });
    const popover = page.getByRole('dialog', { name: 'Share this page' });
    await trigger.click();
    await expect(popover).toBeVisible();
    await expect(popover.getByRole('textbox', { name: 'Link' })).toHaveValue('https://example.com/p/1');
    await expect(popover.getByRole('textbox', { name: 'Link' })).toHaveAttribute('readonly', '');
    await audit('popover open');
    await popover.getByRole('button', { name: 'Done' }).click();
    await expect(popover).toBeHidden();
    await trigger.click();
    await expect(popover).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
    await trigger.click();
    await expect(popover).toBeVisible();
    await page.mouse.click(1000, 740);
    await expect(popover).toBeHidden();
};
