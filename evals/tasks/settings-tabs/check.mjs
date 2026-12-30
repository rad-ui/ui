export const components = ['Tabs'];

export default async ({ page, expect }) => {
    await expect(page.getByRole('tab')).toHaveCount(3);
    await expect(page.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('Account settings')).toBeVisible();
    await page.getByRole('tab', { name: 'Billing' }).click();
    await expect(page.getByRole('tabpanel', { name: 'Billing' })).toHaveText('Billing settings');
    await expect(page.getByText('Account settings')).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Team' })).toBeFocused();
    await expect(page.getByText('Team settings')).toBeVisible();
};
