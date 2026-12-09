import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Field from '../Field';
import Form from '~/components/ui/Form/Form';
import RadioGroup from '~/components/ui/RadioGroup/RadioGroup';
import CheckboxGroup from '~/components/ui/CheckboxGroup/CheckboxGroup';
import Checkbox from '~/components/ui/Checkbox/Checkbox';

const Storage = ({ disabledItem, ...rootProps }: { disabledItem?: string } & React.ComponentProps<typeof Field.Root>) => (
    <Field.Root name="storage" {...rootProps}>
        <Field.Label>Storage type</Field.Label>
        <Field.Description>Where the data lives.</Field.Description>
        <RadioGroup.Root>
            {['ssd', 'hdd'].map((value) => (
                <Field.Item key={value} disabled={disabledItem === value}>
                    <RadioGroup.Item value={value}><RadioGroup.Indicator /></RadioGroup.Item>
                    <Field.Label>{value.toUpperCase()}</Field.Label>
                    <Field.Description>{value === 'ssd' ? 'Fast' : 'Cheap'}</Field.Description>
                </Field.Item>
            ))}
        </RadioGroup.Root>
        <Field.Error match="valueMissing">Pick a storage type.</Field.Error>
    </Field.Root>
);

describe('Field with checkbox and radio groups', () => {
    test('the group is labelled and described by the field; items by their Field.Item', () => {
        render(<Storage />);
        const group = screen.getByRole('radiogroup', { name: 'Storage type' });
        expect(group).toHaveAccessibleDescription('Where the data lives.');

        const ssd = screen.getByRole('radio', { name: 'SSD' });
        expect(ssd).toHaveAccessibleDescription('Fast');
        expect(screen.getByRole('radio', { name: 'HDD' })).toHaveAccessibleDescription('Cheap');
    });

    test('an item label activates its own control', async() => {
        const user = userEvent.setup();
        render(<Storage />);
        await user.click(screen.getByText('HDD'));
        expect(screen.getByRole('radio', { name: 'HDD' })).toHaveAttribute('aria-checked', 'true');
    });

    test('Field.Item disabled disables only its control; Field.Root disabled wins', () => {
        const { rerender } = render(<Storage disabledItem="hdd" />);
        expect(screen.getByRole('radio', { name: 'HDD' })).toBeDisabled();
        expect(screen.getByRole('radio', { name: 'SSD' })).not.toBeDisabled();
        expect(screen.getByText('HDD').closest('[data-slot="field-item"]')).toHaveAttribute('data-disabled');
        expect(screen.getByText('SSD').closest('[data-slot="field-item"]')).not.toHaveAttribute('data-disabled');

        rerender(<Storage disabled />);
        expect(screen.getByRole('radio', { name: 'SSD' })).toBeDisabled();
        expect(screen.getByRole('radio', { name: 'HDD' })).toBeDisabled();
    });

    test('the group submits under the field name', async() => {
        const user = userEvent.setup();
        const { container } = render(<form><Storage /></form>);
        await user.click(screen.getByRole('radio', { name: 'SSD' }));
        expect(new FormData(container.querySelector('form') as HTMLFormElement).get('storage')).toBe('ssd');
    });

    test('a required group blocks a Form submit, shows the error and focuses an item', async() => {
        const user = userEvent.setup();
        const onFormSubmit = jest.fn();
        render(
            <Form onFormSubmit={onFormSubmit}>
                <Storage required />
                <button type="submit">Save</button>
            </Form>
        );
        expect(screen.queryByText('Pick a storage type.')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(onFormSubmit).not.toHaveBeenCalled();
        expect(screen.getByText('Pick a storage type.')).toBeInTheDocument();
        expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
        expect(screen.getByRole('radio', { name: 'SSD' })).toHaveFocus();

        await user.click(screen.getByRole('radio', { name: 'HDD' }));
        expect(screen.queryByText('Pick a storage type.')).not.toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(onFormSubmit).toHaveBeenCalledWith(expect.objectContaining({ storage: 'hdd' }), expect.anything());
    });

    test('validate gets the checked values of a checkbox group', async() => {
        const user = userEvent.setup();
        const validate = jest.fn((value: unknown) => ((value as string[]).length < 2 ? 'Pick two.' : null));
        render(
            <Field.Root name="protocols" validate={validate} validationMode="onChange">
                <Field.Label>Protocols</Field.Label>
                <CheckboxGroup.Root>
                    {['http', 'ssh'].map((value) => (
                        <Field.Item key={value}>
                            <Field.Label>
                                <CheckboxGroup.Trigger value={value}><CheckboxGroup.Indicator /></CheckboxGroup.Trigger>
                                {value}
                            </Field.Label>
                        </Field.Item>
                    ))}
                </CheckboxGroup.Root>
                <Field.Error />
            </Field.Root>
        );
        expect(screen.getByRole('group', { name: 'Protocols' })).toBeInTheDocument();
        await user.click(screen.getByRole('checkbox', { name: 'http' }));
        expect(validate).toHaveBeenLastCalledWith(['http']);
        expect(screen.getByText('Pick two.')).toBeInTheDocument();
        await user.click(screen.getByRole('checkbox', { name: 'ssh' }));
        expect(validate).toHaveBeenLastCalledWith(['http', 'ssh']);
        expect(screen.queryByText('Pick two.')).not.toBeInTheDocument();
    });

    test('the field tracks filled, dirty, focused and touched from the group', async() => {
        const user = userEvent.setup();
        const { container } = render(<><Storage /><button>Next</button></>);
        const root = container.querySelector('[data-slot="field-root"]') as HTMLElement;
        expect(root).not.toHaveAttribute('data-filled');

        await user.click(screen.getByRole('radio', { name: 'SSD' }));
        expect(root).toHaveAttribute('data-filled');
        expect(root).toHaveAttribute('data-dirty');
        expect(root).toHaveAttribute('data-focused');
        expect(root).not.toHaveAttribute('data-touched');

        // Arrowing to the next radio stays inside the group: still not touched.
        await user.keyboard('{ArrowDown}');
        expect(root).not.toHaveAttribute('data-touched');

        await user.click(screen.getByRole('button', { name: 'Next' }));
        expect(root).not.toHaveAttribute('data-focused');
        expect(root).toHaveAttribute('data-touched');
    });

    test('a form reset clears the group error and returns to the default value', async() => {
        const user = userEvent.setup();
        render(
            <Form>
                <Storage required />
                <button type="submit">Save</button>
                <button type="reset">Reset</button>
            </Form>
        );
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(screen.getByText('Pick a storage type.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Reset' }));
        await act(async() => { await new Promise((resolve) => setTimeout(resolve, 0)); });
        expect(screen.queryByText('Pick a storage type.')).not.toBeInTheDocument();
    });

    test('a plain Checkbox in a Field.Item takes the item label and the field name', () => {
        const { container } = render(
            <form>
                <Field.Root name="extras">
                    <Field.Item>
                        <Checkbox.Root value="backup" defaultChecked><Checkbox.Indicator /></Checkbox.Root>
                        <Field.Label>Backups</Field.Label>
                    </Field.Item>
                </Field.Root>
            </form>
        );
        expect(screen.getByRole('checkbox', { name: 'Backups' })).toBeChecked();
        expect(new FormData(container.querySelector('form') as HTMLFormElement).get('extras')).toBe('backup');
    });

    test('groups outside a Field are unchanged', () => {
        render(
            <RadioGroup.Root aria-label="Size">
                <RadioGroup.Item value="s">S</RadioGroup.Item>
            </RadioGroup.Root>
        );
        const group = screen.getByRole('radiogroup', { name: 'Size' });
        expect(group).not.toHaveAttribute('aria-invalid');
        expect(group.querySelector('[data-slot="field-group-validation"]')).toBeNull();
        fireEvent.click(screen.getByRole('radio'));
        expect(screen.getByRole('radio')).toHaveAttribute('aria-checked', 'true');
    });
});
