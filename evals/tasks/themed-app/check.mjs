export const components = ['Theme', 'Button'];
export const theme = false;

export default async ({ page, expect }) => {
    const button = page.getByRole('button', { name: 'Get started' });
    await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
    await expect(button).toHaveClass(/rad-ui-button/);
    await expect(page.locator('[data-rad-ui-theme="light"]')).toHaveCount(1);
    // The stylesheet is loaded: a bare button has no rounded corners.
    await expect(button).not.toHaveCSS('border-radius', '0px');
    await button.click();
    await expect(page.getByText('Let\'s go')).toBeVisible();
};
