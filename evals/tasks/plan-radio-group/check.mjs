export const components = ['RadioGroup'];

export default async ({ page, expect }) => {
    await expect(page.getByRole('radiogroup', { name: 'Plan' })).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(3);
    await expect(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
    await expect(page.getByText('Selected: Pro')).toBeVisible();
    await page.getByText('Free', { exact: true }).click();
    await expect(page.getByText('Selected: Free')).toBeVisible();
    await page.getByRole('radio', { name: 'Free' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'Pro' })).toBeChecked();
};
