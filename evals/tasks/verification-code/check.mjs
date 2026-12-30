export const components = ['OTPField'];

export default async ({ page, expect }) => {
    const slots = page.getByRole('textbox');
    await expect(slots).toHaveCount(6);
    await expect(page.getByRole('group', { name: 'Verification code' })).toBeVisible();
    await slots.first().click();
    await page.keyboard.type('12345');
    await expect(page.getByText(/Checking/)).toHaveCount(0);
    await page.keyboard.type('6');
    await expect(page.getByText('Checking 123456')).toBeVisible();
    await page.reload();
    await slots.first().click();
    await page.evaluate(() => {
        const data = new DataTransfer();
        data.setData('text/plain', '654321');
        document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await expect(page.getByText('Checking 654321')).toBeVisible();
};
