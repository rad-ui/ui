export const components = ['Command'];

export default async ({ page, expect }) => {
    const input = page.getByRole('combobox').or(page.getByRole('textbox')).or(page.getByRole('searchbox'));
    await expect(page.getByRole('option')).toHaveCount(3);
    await input.fill('zzz');
    await expect(page.getByText('Nothing found').first()).toBeVisible();
    await input.fill('sett');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.getByRole('option', { name: 'Settings' }).click();
    await expect(page.getByText('Ran Settings')).toBeVisible();
    await input.fill('open');
    await expect(page.getByRole('option')).toHaveCount(1);
    await input.press('ArrowDown');
    await input.press('Enter');
    await expect(page.getByText('Ran Open project')).toBeVisible();
};
