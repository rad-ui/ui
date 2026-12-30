export const components = ['Tooltip', 'Button'];

export default async ({ page, expect, audit }) => {
    const edit = page.getByRole('button', { name: 'Edit' });
    await edit.hover();
    await expect(page.getByRole('tooltip')).toHaveText('Edit');
    await audit('tooltip open');
    await page.mouse.move(0, 700);
    await expect(page.getByRole('tooltip')).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(edit).toBeFocused();
    await expect(page.getByRole('tooltip')).toHaveText('Edit');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Remove' })).toBeFocused();
    await expect(page.getByRole('tooltip', { name: 'Remove' })).toBeVisible();
};
