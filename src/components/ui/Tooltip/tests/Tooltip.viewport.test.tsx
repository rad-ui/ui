import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Tooltip from '../Tooltip';
import HoverCard from '~/components/ui/HoverCard/HoverCard';

describe('Viewport in hover popups', () => {
    beforeEach(() => { jest.useFakeTimers(); });
    afterEach(() => { jest.useRealTimers(); });

    test('Tooltip.Viewport snapshots the old content when the shared tooltip moves', () => {
        const Cells = () => {
            const handle = React.useMemo(() => Tooltip.createHandle<string>(), []);
            return (
                <>
                    {['Revenue', 'Costs'].map((label) => (
                        <Tooltip.Trigger key={label} handle={handle} payload={label} delay={0}>{label}</Tooltip.Trigger>
                    ))}
                    <Tooltip.Root handle={handle}>
                        {({ payload }) => (
                            <Tooltip.Content>
                                <Tooltip.Viewport data-testid="viewport">About {String(payload)}</Tooltip.Viewport>
                            </Tooltip.Content>
                        )}
                    </Tooltip.Root>
                </>
            );
        };
        render(<Cells />);
        fireEvent.mouseEnter(screen.getByText('Revenue'));
        act(() => { jest.advanceTimersByTime(50); });
        const viewport = screen.getByTestId('viewport');
        expect(viewport).toHaveAttribute('data-slot', 'tooltip-viewport');
        expect(viewport.querySelector('[data-current]')).toHaveTextContent('About Revenue');

        fireEvent.mouseEnter(screen.getByText('Costs'));
        act(() => { jest.advanceTimersByTime(0); });
        const current = screen.getByTestId('viewport');
        expect(current.querySelector('[data-current]')).toHaveTextContent('About Costs');
        expect(current.querySelector('[data-previous]')).toHaveTextContent('About Revenue');

        act(() => { jest.advanceTimersByTime(50); });
        expect(screen.getByTestId('viewport').querySelector('[data-previous]')).toBeNull();
    });

    test('HoverCard.Viewport wraps the card content', () => {
        render(
            <HoverCard.Root defaultOpen>
                <HoverCard.Trigger><a href="#ada">@ada</a></HoverCard.Trigger>
                <HoverCard.Content>
                    <HoverCard.Viewport data-testid="viewport">Profile</HoverCard.Viewport>
                </HoverCard.Content>
            </HoverCard.Root>
        );
        const viewport = screen.getByTestId('viewport');
        expect(viewport).toHaveAttribute('data-slot', 'hover-card-viewport');
        expect(viewport.querySelector('[data-current]')).toHaveTextContent('Profile');
    });
});
