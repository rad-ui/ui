import React from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'test-utils';
import DateField from '../DateField';
import Field from '~/components/ui/Field/Field';

describe('DateField accessibility', () => {
    test.each<[string, React.ReactElement]>([
        ['empty', <DateField.Root key="a" aria-label="Birthday" />],
        ['filled and invalid', <DateField.Root key="b" aria-label="Birthday" defaultValue="2026-07-09" invalid required><DateField.Segments /><DateField.Clear /></DateField.Root>],
        ['disabled', <DateField.Root key="c" aria-label="Birthday" disabled />],
        ['in a Field', <Field.Root key="d" required invalid><Field.Label>Birthday</Field.Label><DateField.Root /><Field.Description>As in your passport.</Field.Description><Field.Error forceMount>Enter a date.</Field.Error></Field.Root>]
    ])('has no axe violations: %s', async(_name, element) => {
        const { container } = render(element);
        expect(screen.getByRole('group', { name: 'Birthday' })).toBeInTheDocument();
        expect((await axe(container)).violations).toEqual([]);
    });
});
