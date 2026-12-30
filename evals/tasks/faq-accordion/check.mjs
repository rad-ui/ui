export const components = ['Accordion'];

export default async ({ page, expect, audit }) => {
    const refund = page.getByRole('button', { name: 'Can I get a refund?' });
    const shipping = page.getByRole('button', { name: 'Do you ship abroad?' });
    await expect(refund).toHaveAttribute('aria-expanded', 'false');
    await refund.click();
    await expect(page.getByText('Yes, within 30 days.')).toBeVisible();
    await shipping.click();
    await expect(page.getByText('Yes, everywhere.')).toBeVisible();
    await expect(page.getByText('Yes, within 30 days.')).toBeVisible();
    await audit('both open');
    await refund.click();
    await expect(page.getByText('Yes, within 30 days.')).toBeHidden();
    await expect(refund).toHaveAttribute('aria-expanded', 'false');
};
