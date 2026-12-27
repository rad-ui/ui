import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import useFocusWhenVisible from '..';

const Popup = ({ enabled }: { enabled: boolean }) => {
    const contentRef = React.useRef<HTMLDivElement>(null);
    const targetRef = React.useRef<HTMLInputElement>(null);
    useFocusWhenVisible(enabled, () => contentRef.current, () => targetRef.current);
    return <><button>trigger</button><button>other</button><div ref={contentRef}><input ref={targetRef} aria-label="field" /></div></>;
};

const frames = (count: number) => new Promise((resolve) => { setTimeout(resolve, count * 17); });

/** A browser ignores `focus()` on a hidden element; jsdom doesn't. */
const ignoreFocus = (times: number) => {
    const focus = HTMLElement.prototype.focus;
    let left = times;
    return jest.spyOn(HTMLInputElement.prototype, 'focus').mockImplementation(function (this: HTMLElement, options) {
        if (left-- <= 0) focus.call(this, options);
    });
};

describe('useFocusWhenVisible', () => {
    afterEach(() => jest.restoreAllMocks());

    test('tries again while the browser ignores the focus', async () => {
        const { rerender } = render(<Popup enabled={false} />);
        screen.getByText('trigger').focus();
        const spy = ignoreFocus(2);
        rerender(<Popup enabled />);
        await waitFor(() => expect(screen.getByLabelText('field')).toHaveFocus());
        expect(spy).toHaveBeenCalledTimes(3);
        await frames(5);
        expect(spy).toHaveBeenCalledTimes(3);
    });

    test('leaves focus alone once something else has it', async () => {
        const { rerender } = render(<Popup enabled={false} />);
        screen.getByText('trigger').focus();
        ignoreFocus(1);
        rerender(<Popup enabled />);
        screen.getByText('other').focus();
        await frames(12);
        expect(screen.getByText('other')).toHaveFocus();
    });
});
