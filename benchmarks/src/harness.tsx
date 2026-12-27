import { useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';

/**
 * Drives one fixture from inside the page. The fixture is controlled by a host
 * component, so every library is opened, closed and updated the same way: a
 * state change in the app, not a click that each library listens to differently.
 */
export type Scenario = {
    /** `popup`: open/onOpenChange. `value`: value/onValueChange (tabs, accordion). */
    kind: 'popup' | 'value';
    /** Role of the popup, or null to find it by its text (Base UI's tooltip has no role). */
    role: string | null;
    /** Wait for focus to move into the popup before calling it open. */
    focusInside: boolean;
    initialValue?: string | null;
    count?: number;
};

type State = { open: boolean; value: string | null; rev: number };

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

/** A text node that contains `text`, or is exactly `text`. The page's own script is in <head>, out of reach. */
const findByText = (text: string, exact = false): HTMLElement | null => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const value = walker.currentNode.nodeValue ?? '';
        if (exact ? value === text : value.includes(text)) return walker.currentNode.parentElement;
    }
    return null;
};

const isShown = (element: Element | null): element is HTMLElement => {
    if (!element) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== 'hidden';
};

export const install = (Fixture: ComponentType<any>, scenario: Scenario) => {
    const container = document.getElementById('root') as HTMLElement;
    let root: Root | null = null;
    let setState: (update: (state: State) => State) => void = () => {};
    let latest: State;

    const Host = () => {
        const [state, set] = useState<State>({ open: false, value: scenario.initialValue ?? null, rev: 0 });
        setState = set;
        latest = state;
        return scenario.kind === 'popup'
            ? <Fixture open={state.open} onOpenChange={(open: boolean) => set((s) => ({ ...s, open }))} rev={state.rev} count={scenario.count} />
            : <Fixture value={state.value} onValueChange={(value: string | null) => set((s) => ({ ...s, value }))} rev={state.rev} />;
    };

    const popup = () => (scenario.role ? document.querySelector(`[role="${scenario.role}"]`) : findByText('Saves the file'));

    /** In the popup, or on a wrapper of it: Base UI focuses the element around the listbox. */
    const hasFocus = (element: HTMLElement) => {
        const active = document.activeElement;
        return active !== null && active !== document.body && (element.contains(active) || active.contains(element));
    };

    const isOpen = () => {
        const element = popup();
        return isShown(element) && (!scenario.focusInside || hasFocus(element));
    };

    /** Runs `change` synchronously, then waits until `done` holds and the page has been quiet for two frames. */
    const run = async(change: () => void, done: () => boolean) => {
        const start = performance.now();
        flushSync(change);
        while (!done()) {
            if (performance.now() - start > 5000) throw new Error('Timed out waiting for the expected state');
            await frame();
        }
        const ready = performance.now() - start;
        await frame();
        await frame();
        return ready;
    };

    const update = (patch: (state: State) => Partial<State>) => () => setState((state) => ({ ...state, ...patch(state) }));

    (window as any).bench = {
        settle: async() => { await frame(); await frame(); },
        idle: () => run(() => {}, () => true),
        mount: () => run(() => {
            root = createRoot(container);
            root.render(<Host />);
        }, () => container.childElementCount > 0),
        open: () => run(update(() => ({ open: true })), isOpen),
        close: () => run(update(() => ({ open: false })), () => !isShown(popup())),
        /** Tabs: select a tab. Accordion: open an item, or close it with `null`. */
        select: (value: string | null, text: string, shown: boolean) => run(update(() => ({ value })), () => isShown(findByText(text)) === shown),
        update: () => {
            const next = latest.rev + 1;
            return run(update(() => ({ rev: next })), () => findByText(String(next), true) !== null);
        },
        unmount: () => run(() => root?.unmount(), () => container.childElementCount === 0 && !isShown(popup())),
        state: () => latest
    };
};
