import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import Popover from '../Popover';

const People = ({ hoverFor = ['Ada', 'Grace'] }: { hoverFor?: string[] }) => {
    const handle = React.useMemo(() => Popover.createHandle<string>(), []);
    return (
        <>
            {['Ada', 'Grace', 'Linus'].map((name) => (
                <Popover.Trigger key={name} handle={handle} payload={name} openOnHover={hoverFor.includes(name)} delay={100} closeDelay={50}>{name}</Popover.Trigger>
            ))}
            <Popover.Root handle={handle}>
                {({ payload }) => (
                    <Popover.Portal>
                        <Popover.Content>Profile of {String(payload)}</Popover.Content>
                    </Popover.Portal>
                )}
            </Popover.Root>
        </>
    );
};

describe('Popover detached triggers with openOnHover', () => {
    beforeEach(() => { jest.useFakeTimers(); });
    afterEach(() => { jest.useRealTimers(); });

    test('opens after the trigger delay, anchored to that trigger', () => {
        render(<People />);
        fireEvent.mouseEnter(screen.getByText('Ada'));
        act(() => { jest.advanceTimersByTime(50); });
        expect(screen.queryByText('Profile of Ada')).toBeNull();
        act(() => { jest.advanceTimersByTime(60); });
        expect(screen.getByText('Profile of Ada')).toBeInTheDocument();
        expect(screen.getByText('Ada')).toHaveAttribute('aria-expanded', 'true');
    });

    test('leaving before the delay cancels it', () => {
        render(<People />);
        fireEvent.mouseEnter(screen.getByText('Ada'));
        fireEvent.mouseLeave(screen.getByText('Ada'));
        act(() => { jest.advanceTimersByTime(500); });
        expect(screen.queryByText(/Profile of/)).toBeNull();
    });

    test('moving to another hover trigger moves the popover there', () => {
        render(<People />);
        fireEvent.mouseEnter(screen.getByText('Ada'));
        act(() => { jest.advanceTimersByTime(110); });
        fireEvent.mouseLeave(screen.getByText('Ada'));
        fireEvent.mouseEnter(screen.getByText('Grace'));
        act(() => { jest.advanceTimersByTime(110); });
        expect(screen.getByText('Profile of Grace')).toBeInTheDocument();
        expect(screen.getByText('Grace')).toHaveAttribute('aria-expanded', 'true');
    });

    test('leaving the trigger closes it after its close delay', () => {
        render(<People />);
        const ada = screen.getByText('Ada');
        fireEvent.mouseEnter(ada);
        act(() => { jest.advanceTimersByTime(110); });
        expect(screen.getByText('Profile of Ada')).toBeInTheDocument();
        fireEvent.mouseLeave(ada, { relatedTarget: document.body, clientX: 500, clientY: 500 });
        act(() => { jest.advanceTimersByTime(400); });
        expect(screen.queryByText('Profile of Ada')).toBeNull();
    });

    test('a trigger without openOnHover ignores the pointer', () => {
        render(<People />);
        fireEvent.mouseEnter(screen.getByText('Linus'));
        act(() => { jest.advanceTimersByTime(1000); });
        expect(screen.queryByText(/Profile of/)).toBeNull();
    });
});
