export const components = ['Drawer', 'Checkbox', 'Button'];

export default async ({ page, expect, audit }) => {
    await expect(page.getByText('All items')).toBeVisible();
    await page.getByRole('button', { name: 'Filters' }).click();
    const drawer = page.getByRole('dialog', { name: 'Filters' });
    await expect(drawer).toBeVisible();
    // Docked right: it covers the right edge, not the left.
    await expect.poll(async () => {
        const box = await drawer.boundingBox();
        return box.x > 300 && box.x + box.width >= 1000 && box.x + box.width <= 1030;
    }).toBe(true);
    await audit('drawer open');
    await drawer.getByRole('checkbox', { name: 'In stock' }).click();
    await drawer.getByRole('button', { name: 'Apply' }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByText('In stock only')).toBeVisible();
};
