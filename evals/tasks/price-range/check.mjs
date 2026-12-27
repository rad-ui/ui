export const components = ['Slider'];

export default async ({ page, expect }) => {
    const minimum = page.getByRole('slider', { name: 'Minimum price' });
    const maximum = page.getByRole('slider', { name: 'Maximum price' });
    await expect(page.getByText('$20 to $80')).toBeVisible();
    await minimum.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('$25 to $80')).toBeVisible();
    await maximum.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByText('$25 to $75')).toBeVisible();
    await page.keyboard.press('End');
    await expect(page.getByText('$25 to $100')).toBeVisible();
};
