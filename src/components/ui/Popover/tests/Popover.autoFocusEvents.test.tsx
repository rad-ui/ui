import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Popover from '../Popover';

type ContentProps = Partial<React.ComponentProps<typeof Popover.Content>>;

const Example = ({ label = 'x', ...props }: ContentProps & { label?: string }) => (
    <Popover.Root>
        <Popover.Trigger>open</Popover.Trigger>
        <Popover.Content aria-label={label} {...props}>
            <input aria-label="first" />
            <input aria-label="second" />
            <Popover.Close>close</Popover.Close>
        </Popover.Content>
    </Popover.Root>
);

const settle = () => act(() => new Promise((resolve) => { setTimeout(resolve, 60); }));

describe('Popover onOpenAutoFocus and onCloseAutoFocus', () => {
    test('with initialFocus, preventDefault leaves focus where the handler put it', async() => {
        render(<Example
            initialFocus onOpenAutoFocus={(event) => {
                event.preventDefault();
                screen.getByLabelText('second').focus();
            }} />);
        await userEvent.click(screen.getByText('open'));
        await settle();
        expect(screen.getByLabelText('second')).toHaveFocus();
    });

    test('with initialFocus and no preventDefault, focus moves to the first field', async() => {
        const onOpenAutoFocus = jest.fn();
        render(<Example initialFocus onOpenAutoFocus={onOpenAutoFocus} />);
        await userEvent.click(screen.getByText('open'));
        await waitFor(() => expect(screen.getByLabelText('first')).toHaveFocus());
        expect(onOpenAutoFocus).toHaveBeenCalledTimes(1);
        const event = onOpenAutoFocus.mock.calls[0][0];
        expect(event).toBeInstanceOf(Event);
        expect(event.target).toContainElement(screen.getByLabelText('first'));
    });

    test('inline handlers run once per open and close, not on every render', async() => {
        const opened = jest.fn();
        const closed = jest.fn();
        const element = (label: string) => <Example label={label} onOpenAutoFocus={() => opened()} onCloseAutoFocus={() => closed()} />;
        const { rerender } = render(element('a'));
        await settle();
        expect(closed).not.toHaveBeenCalled();
        await userEvent.click(screen.getByText('open'));
        rerender(element('b'));
        rerender(element('c'));
        await settle();
        expect(opened).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByText('close'));
        rerender(element('d'));
        await settle();
        rerender(element('e'));
        expect(closed).toHaveBeenCalledTimes(1);
        expect(screen.getByText('open')).toHaveFocus();
    });

    test('outside events carry the element and the DOM event', async() => {
        const onInteractOutside = jest.fn((event) => event.preventDefault());
        render(<><button>elsewhere</button><Example onInteractOutside={onInteractOutside} /></>);
        await userEvent.click(screen.getByText('open'));
        await userEvent.click(screen.getByText('elsewhere'));
        const event = onInteractOutside.mock.calls[0][0];
        expect(event.target).toBe(screen.getByText('elsewhere'));
        expect(event.detail.originalEvent).toBe(event.originalEvent);
        expect(event.defaultPrevented).toBe(true);
        expect(screen.getByLabelText('first')).toBeInTheDocument();
    });
});
