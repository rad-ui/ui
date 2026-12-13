import React from 'react';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Popover from '../Popover';
import { getActivationDirection } from '~/core/hooks/usePopupViewport';

const People = () => {
    const handle = React.useMemo(() => Popover.createHandle<string>(), []);
    return (
        <>
            {['Ada', 'Grace'].map((name) => (
                <Popover.Trigger key={name} handle={handle} payload={name}>{name}</Popover.Trigger>
            ))}
            <Popover.Root handle={handle}>
                {({ payload }) => (
                    <Popover.Portal>
                        <Popover.Content>
                            <Popover.Viewport data-testid="viewport">
                                <p>Profile of {String(payload)}</p>
                            </Popover.Viewport>
                        </Popover.Content>
                    </Popover.Portal>
                )}
            </Popover.Root>
        </>
    );
};

const nextFrame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

describe('Popover.Viewport', () => {
    test('wraps the content in a current container', async() => {
        const user = userEvent.setup();
        render(<People />);
        await user.click(screen.getByRole('button', { name: 'Ada' }));
        const viewport = screen.getByTestId('viewport');
        expect(viewport).toHaveAttribute('data-slot', 'popover-viewport');
        expect(viewport).not.toHaveAttribute('data-transitioning');
        expect(viewport.querySelector('[data-current]')).toHaveTextContent('Profile of Ada');
        expect(viewport.querySelector('[data-previous]')).toBeNull();
    });

    test('switching triggers while open keeps an inert snapshot of the old content until the new one settles', async() => {
        const user = userEvent.setup();
        render(<People />);
        await user.click(screen.getByRole('button', { name: 'Ada' }));
        // Synchronous, so the frame that ends the swap hasn't run yet.
        fireEvent.click(screen.getByRole('button', { name: 'Grace' }));
        const viewport = screen.getByTestId('viewport');
        expect(viewport.querySelector('[data-current]')).toHaveTextContent('Profile of Grace');

        const previous = viewport.querySelector('[data-previous]');
        // The swap is still running: the old content is a picture only.
        expect(previous).toHaveTextContent('Profile of Ada');
        expect(previous).toHaveAttribute('aria-hidden', 'true');
        expect(previous).toHaveAttribute('inert');
        expect(viewport).toHaveAttribute('data-transitioning');
        // No animations in jsdom, so the snapshot goes after a frame.
        await nextFrame();
        await waitFor(() => expect(viewport.querySelector('[data-previous]')).toBeNull());
        expect(viewport).not.toHaveAttribute('data-transitioning');
        expect(screen.getAllByText(/Profile of/)).toHaveLength(1);
    });

    test('reopening from another trigger after closing does not animate a swap', async() => {
        const user = userEvent.setup();
        render(<People />);
        await user.click(screen.getByRole('button', { name: 'Ada' }));
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByText('Profile of Ada')).toBeNull());
        await user.click(screen.getByRole('button', { name: 'Grace' }));
        expect(screen.getByTestId('viewport').querySelector('[data-previous]')).toBeNull();
    });

    test('activation direction labels', () => {
        expect(getActivationDirection({ horizontal: 40, vertical: 2 })).toBe('right ');
        expect(getActivationDirection({ horizontal: -40, vertical: 30 })).toBe('left down');
        expect(getActivationDirection(null)).toBeUndefined();
    });
});
