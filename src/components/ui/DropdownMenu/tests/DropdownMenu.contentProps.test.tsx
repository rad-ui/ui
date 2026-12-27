import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DropdownMenu from '../DropdownMenu';

const Menu = ({ contentProps, ...root }: { contentProps?: Partial<React.ComponentProps<typeof DropdownMenu.Content>> } & Partial<React.ComponentProps<typeof DropdownMenu.Root>>) => (
    <>
        <button>outside</button>
        <DropdownMenu.Root {...root}>
            <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content data-testid="content" {...contentProps}>
                    <DropdownMenu.Item>One</DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    </>
);

const open = async() => {
    const user = userEvent.setup();
    await user.click(screen.getByText('Open'));
    return { user, content: await screen.findByTestId('content') };
};

describe('DropdownMenu.Content props', () => {
    test('side and align set on Content place the menu and win over the Root', async() => {
        render(<Menu side="top" align="start" contentProps={{ side: 'right', align: 'end', avoidCollisions: false }} />);
        const { content } = await open();
        await waitFor(() => expect(content).toHaveAttribute('data-side', 'right'));
        expect(content).toHaveAttribute('data-align', 'end');
        // They configure the menu; they aren't DOM attributes.
        ['side', 'align', 'avoidcollisions'].forEach((name) => expect(content).not.toHaveAttribute(name));
    });

    test('the Root still places the menu when Content sets nothing', async() => {
        render(<Menu side="left" avoidCollision={false} />);
        const { content } = await open();
        await waitFor(() => expect(content).toHaveAttribute('data-side', 'left'));
    });

    test('publishes size and origin variables', async() => {
        render(<Menu contentProps={{ align: 'start' }} />);
        const { content } = await open();
        await waitFor(() => expect(content.style.getPropertyValue('--rad-ui-floating-reference-width')).toBe('0px'));
        expect(content.style.getPropertyValue('--rad-ui-floating-available-height')).toMatch(/px$/);
        expect(content.style.getPropertyValue('--rad-ui-floating-transform-origin')).toMatch(/^left (top|bottom)$/);
    });

    test('onEscapeKeyDown can keep the menu open', async() => {
        const onEscapeKeyDown = jest.fn((event: KeyboardEvent) => event.preventDefault());
        render(<Menu contentProps={{ onEscapeKeyDown }} />);
        const { user } = await open();
        await user.keyboard('{Escape}');
        expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId('content')).toBeInTheDocument();
    });

    test('onInteractOutside can keep the menu open', async() => {
        const onInteractOutside = jest.fn((event) => event.preventDefault());
        render(<Menu contentProps={{ onInteractOutside }} />);
        const { user } = await open();
        await user.click(screen.getByText('outside'));
        expect(onInteractOutside).toHaveBeenCalled();
        expect(screen.getByTestId('content')).toBeInTheDocument();
    });

    test('onCloseAutoFocus: focus returns by default and stays put when prevented', async() => {
        const onCloseAutoFocus = jest.fn();
        const { unmount } = render(<Menu contentProps={{ onCloseAutoFocus }} />);
        const first = await open();
        expect(onCloseAutoFocus).not.toHaveBeenCalled();
        await first.user.keyboard('{Escape}');
        await waitFor(() => expect(screen.getByText('Open')).toHaveFocus());
        expect(onCloseAutoFocus).toHaveBeenCalledTimes(1);
        unmount();

        render(<Menu contentProps={{ onCloseAutoFocus: (event) => { event.preventDefault(); screen.getByText('outside').focus(); } }} />);
        const second = await open();
        await second.user.keyboard('{Escape}');
        await waitFor(() => expect(screen.queryByTestId('content')).not.toBeInTheDocument());
        await waitFor(() => expect(screen.getByText('outside')).toHaveFocus());
    });

    // Focus enters the menu a frame after it opens, so Escape can come before or after that.
    test.each([['before', 300], ['after', 0]])('onCloseAutoFocus: a prevented close keeps the handler\'s focus when Escape comes %s focus enters the menu', async(_when, frame) => {
        const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => window.setTimeout(() => callback(performance.now()), frame));
        try {
            render(<Menu contentProps={{ onCloseAutoFocus: (event) => { event.preventDefault(); screen.getByText('outside').focus(); } }} />);
            const { user } = await open();
            if (frame === 0) await waitFor(() => expect(screen.getByTestId('content')).toHaveFocus());
            else expect(screen.getByText('Open')).toHaveFocus();
            await user.keyboard('{Escape}');
            await waitFor(() => expect(screen.queryByTestId('content')).not.toBeInTheDocument());
            // Let any focus move still queued happen before looking.
            await act(async() => { await new Promise((resolve) => setTimeout(resolve, frame + 50)); });
            expect(screen.getByText('outside')).toHaveFocus();
        } finally {
            raf.mockRestore();
        }
    });
});
