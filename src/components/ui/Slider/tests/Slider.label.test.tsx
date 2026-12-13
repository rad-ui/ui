import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as axe from 'axe-core';
import { ACCESSIBILITY_TEST_TAGS } from '~/setupTests';
import Slider from '../Slider';

describe('Slider.Label', () => {
    test('names the group and the thumb', () => {
        render(
            <Slider.Root defaultValue={40}>
                <Slider.Label>Volume</Slider.Label>
                <Slider.Track><Slider.Range><Slider.Thumb /></Slider.Range></Slider.Track>
            </Slider.Root>
        );
        expect(screen.getByRole('group', { name: 'Volume' })).toBeInTheDocument();
        expect(screen.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '40');
    });

    test('a thumb with its own label is read after the slider label', () => {
        render(
            <Slider.Root defaultValue={[20, 80]}>
                <Slider.Label>Price</Slider.Label>
                <Slider.Track><Slider.Range /></Slider.Track>
                <Slider.Thumb index={0} aria-label="minimum" />
                <Slider.Thumb index={1} aria-label="maximum" />
            </Slider.Root>
        );
        expect(screen.getByRole('slider', { name: 'Price minimum' })).toBeInTheDocument();
        expect(screen.getByRole('slider', { name: 'Price maximum' })).toBeInTheDocument();
    });

    test('explicit aria-labelledby on a thumb wins', () => {
        render(
            <>
                <span id="other">Other</span>
                <Slider.Root defaultValue={10}>
                    <Slider.Label>Volume</Slider.Label>
                    <Slider.Thumb aria-labelledby="other" />
                </Slider.Root>
            </>
        );
        expect(screen.getByRole('slider', { name: 'Other' })).toBeInTheDocument();
    });

    test('clicking the label focuses the first thumb unless disabled', async() => {
        const user = userEvent.setup();
        const { rerender } = render(
            <Slider.Root defaultValue={10}>
                <Slider.Label>Volume</Slider.Label>
                <Slider.Thumb />
            </Slider.Root>
        );
        await user.click(screen.getByText('Volume'));
        expect(screen.getByRole('slider')).toHaveFocus();
        (document.activeElement as HTMLElement).blur();

        rerender(
            <Slider.Root defaultValue={10} disabled>
                <Slider.Label>Volume</Slider.Label>
                <Slider.Thumb />
            </Slider.Root>
        );
        await user.click(screen.getByText('Volume'));
        expect(screen.getByRole('slider')).not.toHaveFocus();
    });

    test('pressing the label or the value readout leaves the value alone', () => {
        render(
            <Slider.Root defaultValue={10}>
                <Slider.Label>Volume</Slider.Label>
                <Slider.Value />
                <Slider.Thumb />
            </Slider.Root>
        );
        fireEvent.pointerDown(screen.getByText('Volume'), { button: 0, pointerId: 1, clientX: 500 });
        fireEvent.pointerDown(screen.getByText('10'), { button: 0, pointerId: 1, clientX: 500 });
        expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '10');
    });

    test('without a label the root keeps no role', () => {
        const { container } = render(
            <Slider.Root defaultValue={10} aria-label="x">
                <Slider.Thumb aria-label="Volume" />
            </Slider.Root>
        );
        expect(container.firstElementChild).not.toHaveAttribute('role');
        expect(screen.getByRole('slider', { name: 'Volume' })).not.toHaveAttribute('aria-labelledby');
    });

    test('is axe clean', async() => {
        const { container } = render(
            <Slider.Root defaultValue={40}>
                <Slider.Label>Volume</Slider.Label>
                <Slider.Track><Slider.Range><Slider.Thumb /></Slider.Range></Slider.Track>
            </Slider.Root>
        );
        const { violations } = await axe.run(container, { runOnly: { type: 'tag', values: ACCESSIBILITY_TEST_TAGS } });
        expect(violations).toHaveLength(0);
    });
});
