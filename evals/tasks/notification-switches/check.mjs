export const components = ['Switch'];

export default async ({ page, expect }) => {
    const email = page.getByRole('switch', { name: 'Email updates' });
    const push = page.getByRole('switch', { name: 'Push updates' });
    await expect(email).toBeChecked();
    await expect(push).not.toBeChecked();
    await expect(page.getByText('1 of 2 on')).toBeVisible();
    await page.getByText('Push updates').click();
    await expect(push).toBeChecked();
    await expect(page.getByText('2 of 2 on')).toBeVisible();
    await push.focus();
    await page.keyboard.press('Space');
    await expect(page.getByText('1 of 2 on')).toBeVisible();
};
