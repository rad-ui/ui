import { useCallback, useRef } from 'react';
import { useControllableState } from '~/core/hooks/useControllableState';

const noop = () => {};

/**
 * `useControllableState` whose change callback also gets details and can refuse the change.
 * Also returns `read`, the value right now: two changes in one event both count. Both functions
 * keep their identity, so rows that hold them don't re-render when the state changes.
 */
export const useDetailedState = <T, Details extends { readonly isCanceled: boolean }>(
    controlled: T | undefined,
    defaultValue: T,
    onChange: ((value: T, details: Details) => void) | undefined
): [value: T, change: (value: T, details: Details) => void, read: () => T] => {
    const [value, setValue] = useControllableState<T>(controlled, defaultValue, onChange ? noop : undefined);
    const latest = useRef({ value, onChange, setValue, isControlled: controlled !== undefined });
    latest.current = { value, onChange, setValue, isControlled: controlled !== undefined };
    const change = useCallback((next: T, details: Details) => {
        latest.current.onChange?.(next, details);
        if (details.isCanceled) return;
        if (!latest.current.isControlled) latest.current.value = next;
        latest.current.setValue(next);
    }, []);
    const read = useCallback(() => latest.current.value, []);
    return [value, change, read];
};
