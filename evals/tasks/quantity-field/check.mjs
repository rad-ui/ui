export const components = ['NumberField'];

export default async ({ page, expect }) => {
    const input = page.getByRole('textbox', { name: 'Quantity' }).or(page.getByRole('spinbutton', { name: 'Quantity' }));
    await expect(input).toHaveValue('1');
    await expect(page.getByText('Total: $20', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Increase' }).click();
    await expect(page.getByText('Total: $40', { exact: true })).toBeVisible();
    await input.fill('50');
    await input.press('Tab');
    await expect(input).toHaveValue('10');
    await expect(page.getByText('Total: $200', { exact: true })).toBeVisible();
};
