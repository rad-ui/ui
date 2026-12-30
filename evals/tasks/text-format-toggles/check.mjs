export const components = ['ToggleGroup'];

export default async ({ page, expect }) => {
    await expect(page.getByText('Active: none')).toBeVisible();
    const bold = page.getByRole('button', { name: 'Bold' });
    const italic = page.getByRole('button', { name: 'Italic' });
    await expect(page.getByRole('group', { name: 'Text format' }).or(page.getByRole('toolbar', { name: 'Text format' }))).toBeVisible();
    await italic.click();
    await expect(italic).toHaveAttribute('aria-pressed', 'true');
    await bold.click();
    await expect(page.getByText('Active: Bold, Italic')).toBeVisible();
    await italic.click();
    await expect(page.getByText('Active: Bold', { exact: true })).toBeVisible();
};
