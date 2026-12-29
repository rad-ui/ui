export const components = ['Combobox'];

export default async ({ page, expect, audit }) => {
    await expect(page.getByText('Assigned to nobody')).toBeVisible();
    await page.getByRole('combobox', { name: 'Assignee' }).click();
    await expect(page.getByRole('option')).toHaveCount(4);
    // Focus reaches the search field a moment after the list opens.
    await expect(page.locator('input:focus')).toBeVisible();
    await page.keyboard.type('zz');
    await expect(page.getByText('No people found')).toBeVisible();
    await audit('no matches');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('gra');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.getByRole('option', { name: 'Grace' }).click();
    await expect(page.getByText('Assigned to Grace')).toBeVisible();
};
