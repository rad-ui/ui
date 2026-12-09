import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dialog from '../Dialog';
import AlertDialog from '~/components/ui/AlertDialog/AlertDialog';

const LongDialog = (props: Partial<React.ComponentProps<typeof Dialog.Root>>) => (
    <Dialog.Root {...props}>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Viewport data-testid="viewport">
                <Dialog.Content>
                    <Dialog.Title>Terms</Dialog.Title>
                    <Dialog.Close>Close</Dialog.Close>
                </Dialog.Content>
            </Dialog.Viewport>
        </Dialog.Portal>
    </Dialog.Root>
);

describe('Dialog.Viewport', () => {
    test('wraps the content while open and follows its state', async() => {
        const user = userEvent.setup();
        render(<LongDialog />);
        expect(screen.queryByTestId('viewport')).toBeNull();
        await user.click(screen.getByRole('button', { name: 'Open' }));
        const viewport = screen.getByTestId('viewport');
        expect(viewport).toHaveAttribute('role', 'presentation');
        expect(viewport).toHaveAttribute('data-state', 'open');
        expect(viewport).toHaveAttribute('data-slot', 'dialog-viewport');
        expect(viewport).toContainElement(screen.getByRole('dialog', { name: 'Terms' }));
    });

    test('a press on the viewport outside the dialog closes it', async() => {
        const user = userEvent.setup();
        render(<LongDialog />);
        await user.click(screen.getByRole('button', { name: 'Open' }));
        fireEvent.pointerDown(screen.getByTestId('viewport'));
        await act(async() => { await new Promise((resolve) => setTimeout(resolve, 0)); });
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(screen.queryByTestId('viewport')).toBeNull();
    });

    test('a press inside the dialog keeps it open', async() => {
        const user = userEvent.setup();
        render(<LongDialog />);
        await user.click(screen.getByRole('button', { name: 'Open' }));
        await user.click(screen.getByText('Terms'));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    test('marks nesting', () => {
        render(
            <Dialog.Root defaultOpen>
                <Dialog.Portal>
                    <Dialog.Viewport data-testid="outer">
                        <Dialog.Content>
                            <Dialog.Title>Outer</Dialog.Title>
                            <Dialog.Root defaultOpen>
                                <Dialog.Portal>
                                    <Dialog.Viewport data-testid="inner">
                                        <Dialog.Content><Dialog.Title>Inner</Dialog.Title></Dialog.Content>
                                    </Dialog.Viewport>
                                </Dialog.Portal>
                            </Dialog.Root>
                        </Dialog.Content>
                    </Dialog.Viewport>
                </Dialog.Portal>
            </Dialog.Root>
        );
        expect(screen.getByTestId('outer')).toHaveAttribute('data-nested-dialog-open');
        expect(screen.getByTestId('inner')).toHaveAttribute('data-nested');
    });

    test('AlertDialog has the same part', () => {
        render(
            <AlertDialog.Root defaultOpen>
                <AlertDialog.Portal>
                    <AlertDialog.Viewport data-testid="viewport">
                        <AlertDialog.Content><AlertDialog.Title>Delete?</AlertDialog.Title></AlertDialog.Content>
                    </AlertDialog.Viewport>
                </AlertDialog.Portal>
            </AlertDialog.Root>
        );
        expect(screen.getByTestId('viewport')).toHaveAttribute('data-slot', 'alert-dialog-viewport');
        expect(screen.getByTestId('viewport')).toContainElement(screen.getByRole('alertdialog'));
    });
});
