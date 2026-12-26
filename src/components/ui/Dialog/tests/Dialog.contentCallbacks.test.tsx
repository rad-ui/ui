import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dialog from '../Dialog';

const Example = (content: Partial<React.ComponentProps<typeof Dialog.Content>>) => (
    <>
        <button>elsewhere</button>
        <Dialog.Root>
            <Dialog.Trigger>Open</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay data-testid="overlay" />
                <Dialog.Content data-testid="content" {...content}>
                    <Dialog.Title>Title</Dialog.Title>
                    <input aria-label="name" />
                    <Dialog.Close>Close</Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    </>
);

const open = async () => {
    const user = userEvent.setup();
    await user.click(screen.getByText('Open'));
    await screen.findByTestId('content');
    return user;
};

const settle = () => new Promise((resolve) => setTimeout(resolve, 60));

describe('Dialog.Content callbacks', () => {
    test('onEscapeKeyDown runs before closing and can prevent it', async () => {
        const { rerender } = render(<Example onEscapeKeyDown={(event) => event.preventDefault()} />);
        const user = await open();
        await user.keyboard('{Escape}');
        expect(screen.getByTestId('content')).toBeInTheDocument();
        rerender(<Example onEscapeKeyDown={() => {}} />);
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByTestId('content')).not.toBeInTheDocument());
    });

    test.each(['onPointerDownOutside', 'onInteractOutside'] as const)('%s can keep it open, also on the overlay', async (name) => {
        const handler = jest.fn((event) => event.preventDefault());
        render(<Example {...{ [name]: handler }} />);
        const user = await open();
        await user.click(screen.getByTestId('overlay'));
        expect(handler).toHaveBeenCalled();
        expect(handler.mock.calls[0][0].originalEvent.type).toBe('pointerdown');
        await settle();
        expect(screen.getByTestId('content')).toBeInTheDocument();
    });

    test('without preventDefault an outside press closes it', async () => {
        const onInteractOutside = jest.fn();
        render(<Example onInteractOutside={onInteractOutside} />);
        const user = await open();
        await user.click(screen.getByTestId('overlay'));
        expect(onInteractOutside).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(screen.queryByTestId('content')).not.toBeInTheDocument());
    });

    test('onOpenAutoFocus: default focus still happens, unless prevented', async () => {
        const onOpenAutoFocus = jest.fn();
        const { unmount } = render(<Example onOpenAutoFocus={onOpenAutoFocus} />);
        await open();
        await waitFor(() => expect(screen.getByLabelText('name')).toHaveFocus());
        expect(onOpenAutoFocus).toHaveBeenCalledTimes(1);
        unmount();

        render(<Example onOpenAutoFocus={(event) => { event.preventDefault(); screen.getByText('Close').focus(); }} />);
        await open();
        await settle();
        expect(screen.getByText('Close')).toHaveFocus();
    });

    test('onCloseAutoFocus: returns focus, unless prevented', async () => {
        const { unmount } = render(<Example onCloseAutoFocus={() => {}} />);
        const user = await open();
        await user.keyboard('{Escape}');
        await waitFor(() => expect(screen.getByText('Open')).toHaveFocus());
        unmount();

        render(<Example onCloseAutoFocus={(event) => { event.preventDefault(); screen.getByText('elsewhere').focus(); }} />);
        const again = await open();
        await again.keyboard('{Escape}');
        await settle();
        expect(screen.getByText('elsewhere')).toHaveFocus();
    });
});
