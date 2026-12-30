export const components = ['Select', 'Field', 'Button'];

export default async ({ page, expect, audit }) => {
    const country = page.getByRole('combobox', { name: 'Country' });
    await expect(country).toContainText('Choose a country');
    await country.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option')).toHaveCount(3);
    await audit('list open');
    await page.getByRole('option', { name: 'Japan' }).click();
    await expect(country).toContainText('Japan');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Country: Japan')).toBeVisible();
};
