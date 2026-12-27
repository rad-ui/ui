export const components = ['Progress', 'Button'];

export default async ({ page, expect }) => {
    const bar = page.getByRole('progressbar', { name: 'Upload' });
    const next = page.getByRole('button', { name: 'Continue' });
    await expect(bar).toHaveAttribute('aria-valuenow', '25');
    await expect(page.getByText('25%')).toBeVisible();
    await next.click();
    await expect(bar).toHaveAttribute('aria-valuenow', '50');
    await next.click();
    await next.click();
    await expect(bar).toHaveAttribute('aria-valuenow', '100');
    await expect(page.getByText('Done')).toBeVisible();
    await expect(next).toBeDisabled();
};
