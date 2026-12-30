export const components = ['Form', 'Field', 'Button'];

export default async ({ page, expect, audit }) => {
    const name = page.getByRole('textbox', { name: 'Name' });
    const email = page.getByRole('textbox', { name: 'Email' });
    const submit = page.getByRole('button', { name: 'Sign up' });
    await email.fill('ada@example.com');
    await submit.click();
    await expect(page.getByText('Enter your name')).toBeVisible();
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription(/Enter your name/);
    await audit('with an error');
    await name.fill('Ada');
    await email.fill('not an email');
    await submit.click();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Welcome')).toHaveCount(0);
    await email.fill('ada@example.com');
    await submit.click();
    await expect(page.getByText('Welcome, Ada')).toBeVisible();
};
