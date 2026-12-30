export const components = ['Checkbox'];

export default async ({ page, expect }) => {
    const all = page.getByRole('checkbox', { name: 'Select all' });
    const apples = page.getByRole('checkbox', { name: 'Apples' });
    const pears = page.getByRole('checkbox', { name: 'Pears' });
    await expect(apples).toBeChecked();
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
    await all.click();
    await expect(pears).toBeChecked();
    await expect(all).toHaveAttribute('aria-checked', 'true');
    await all.click();
    await expect(apples).not.toBeChecked();
    await expect(all).toHaveAttribute('aria-checked', 'false');
    await pears.click();
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
};
