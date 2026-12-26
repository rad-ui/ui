import React from 'react';
import { render, screen } from '@testing-library/react';
import Slider from '../Slider';

const Example = (props: Partial<React.ComponentProps<typeof Slider.Root>>) => (
    <Slider.Root data-testid="root" defaultValue={20} {...props}>
        <Slider.Track data-testid="track"><Slider.Range data-testid="range" /></Slider.Track>
        <Slider.Thumb />
    </Slider.Root>
);

describe('Slider state attributes', () => {
    // `data-disabled="false"` matched [data-disabled], so styles for it applied to every slider.
    test('data-disabled is absent unless disabled', () => {
        const { rerender } = render(<Example />);
        expect(screen.getByTestId('root')).not.toHaveAttribute('data-disabled');
        expect(screen.getByRole('slider')).not.toHaveAttribute('data-disabled');
        rerender(<Example disabled />);
        expect(screen.getByTestId('root')).toHaveAttribute('data-disabled');
        expect(screen.getByRole('slider')).toHaveAttribute('data-disabled');
    });

    test('every part has data-orientation, and the thumb is positioned', () => {
        render(<Example orientation="vertical" />);
        [screen.getByTestId('track'), screen.getByTestId('range'), screen.getByRole('slider')]
            .forEach((part) => expect(part).toHaveAttribute('data-orientation', 'vertical'));
        expect(screen.getByRole('slider')).toHaveStyle({ position: 'absolute' });
    });
});
