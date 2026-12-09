import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import NumberField from '../NumberField';
import Field from '~/components/ui/Field/Field';

const Example = ({ cursor = true, ...rootProps }: { cursor?: boolean } & Partial<React.ComponentProps<typeof NumberField.Root>>) => (
    <NumberField.Root defaultValue={10} {...rootProps}>
        <NumberField.ScrubArea>
            Width
            {cursor && <NumberField.ScrubAreaCursor className="cursor">↔</NumberField.ScrubAreaCursor>}
        </NumberField.ScrubArea>
        <NumberField.Group>
            <NumberField.Decrement>-</NumberField.Decrement>
            <NumberField.Input aria-label="Width" />
            <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Group>
    </NumberField.Root>
);

const pointerMove = (target: HTMLElement, init: { clientX?: number; clientY?: number; movementX?: number; movementY?: number }) => {
    const event = new MouseEvent('pointermove', { bubbles: true, clientX: init.clientX ?? 0, clientY: init.clientY ?? 0 });
    Object.defineProperty(event, 'pointerId', { value: 1 });
    Object.defineProperty(event, 'movementX', { value: init.movementX ?? 0 });
    Object.defineProperty(event, 'movementY', { value: init.movementY ?? 0 });
    act(() => { target.dispatchEvent(event); });
};

describe('NumberField.Group', () => {
    test('groups the input and buttons with the field state', () => {
        render(
            <Field.Root invalid>
                <Example disabled required />
            </Field.Root>
        );
        const group = screen.getByRole('group');
        expect(group).toHaveAttribute('data-slot', 'number-field-group');
        expect(group).toContainElement(screen.getByRole('spinbutton', { name: 'Width' }));
        expect(group).toHaveAttribute('data-disabled');
        expect(group).toHaveAttribute('data-required');
        expect(group).toHaveAttribute('data-invalid');
    });

    test('marks scrubbing on the root and the group', () => {
        const { container } = render(<Example cursor={false} />);
        const area = screen.getByText('Width');
        fireEvent.pointerDown(area, { button: 0, pointerId: 1 });
        expect(screen.getByRole('group')).toHaveAttribute('data-scrubbing');
        expect(container.querySelector('[data-slot="number-field-root"]')).toHaveAttribute('data-scrubbing');
        fireEvent.pointerUp(area, { pointerId: 1 });
        expect(screen.getByRole('group')).not.toHaveAttribute('data-scrubbing');
    });
});

describe('NumberField.ScrubAreaCursor', () => {
    let lockElement: Element | null = null;
    const requestPointerLock = jest.fn(function(this: HTMLElement) {
        lockElement = this;
        document.dispatchEvent(new Event('pointerlockchange'));
    });
    const exitPointerLock = jest.fn(() => {
        lockElement = null;
        document.dispatchEvent(new Event('pointerlockchange'));
    });

    beforeAll(() => {
        Object.defineProperty(HTMLElement.prototype, 'requestPointerLock', { configurable: true, value: requestPointerLock });
        Object.defineProperty(document, 'exitPointerLock', { configurable: true, value: exitPointerLock });
        Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => lockElement });
    });
    afterAll(() => {
        delete (HTMLElement.prototype as Partial<HTMLElement>).requestPointerLock;
        delete (document as Partial<Document>).exitPointerLock;
        delete (document as { pointerLockElement?: Element }).pointerLockElement;
    });
    beforeEach(() => {
        lockElement = null;
        requestPointerLock.mockClear();
        exitPointerLock.mockClear();
    });

    test('renders only while scrubbing, in a portal at the pointer', () => {
        render(<Example />);
        expect(document.querySelector('.cursor')).toBeNull();
        const area = screen.getByText('Width');
        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: 50, clientY: 20 });
        const cursor = document.querySelector('.cursor') as HTMLElement;
        expect(cursor).toHaveAttribute('aria-hidden', 'true');
        expect(cursor.parentElement).toBe(document.body);
        expect(cursor.style.position).toBe('fixed');
        expect(cursor.style.transform).toBe('translate3d(50px, 20px, 0)');
        fireEvent.pointerUp(area, { pointerId: 1 });
        expect(document.querySelector('.cursor')).toBeNull();
    });

    test('locks the pointer and steps by movement while locked', () => {
        render(<Example />);
        const area = screen.getByText('Width');
        fireEvent.pointerDown(area, { button: 0, pointerId: 1, clientX: 50, clientY: 20 });
        expect(requestPointerLock).toHaveBeenCalledTimes(1);
        // A locked pointer reports no new position, only movement.
        pointerMove(area, { clientX: 50, clientY: 20, movementX: 10 });
        expect(screen.getByRole('spinbutton', { name: 'Width' })).toHaveValue(15);
        expect((document.querySelector('.cursor') as HTMLElement).style.transform).toBe('translate3d(60px, 20px, 0)');
        fireEvent.pointerUp(area, { pointerId: 1 });
        expect(exitPointerLock).toHaveBeenCalledTimes(1);
    });

    test('losing the lock (Escape) ends the scrub', () => {
        const onValueCommit = jest.fn();
        render(<Example onValueCommit={onValueCommit} />);
        const area = screen.getByText('Width');
        fireEvent.pointerDown(area, { button: 0, pointerId: 1 });
        pointerMove(area, { movementX: 4 });
        act(() => {
            lockElement = null;
            document.dispatchEvent(new Event('pointerlockchange'));
        });
        expect(screen.getByRole('group')).not.toHaveAttribute('data-scrubbing');
        expect(document.querySelector('.cursor')).toBeNull();
        expect(onValueCommit).toHaveBeenCalledWith(12);
    });

    test('without a cursor the pointer is not locked', () => {
        render(<Example cursor={false} />);
        fireEvent.pointerDown(screen.getByText('Width'), { button: 0, pointerId: 1 });
        expect(requestPointerLock).not.toHaveBeenCalled();
    });
});
