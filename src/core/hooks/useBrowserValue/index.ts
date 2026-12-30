import React from 'react';
import { SERVER_LOCALE, localeWeekStart, tableWeekStart } from '~/core/utils/dates/dateLocale';
import { ISODate, todayISO } from '~/core/utils/dates/isoDate';

const noSubscription = (_notify: () => void) => () => {};

/**
 * A value only the browser knows. The server, and the browser while it hydrates, render `serverValue`,
 * so their HTML matches; right after, the component renders again with the browser's own value.
 * A component that mounts later, or without server HTML, has the browser's value from the start.
 */
export const useBrowserValue = <T extends string | number | null>(read: () => T, serverValue: T, subscribe = noSubscription): T =>
    React.useSyncExternalStore(subscribe, read, () => serverValue);

const browserLocale = () => new Intl.DateTimeFormat().resolvedOptions().locale;

/** The `locale` prop, or the browser's. */
export const useLocale = (locale?: string) => {
    const fallback = useBrowserValue(browserLocale, SERVER_LOCALE);
    return locale ?? fallback;
};

/** First day of the week for a locale, 0 being Sunday. */
export const useWeekStart = (locale: string, weekStartsOn?: number) => {
    const fallback = useBrowserValue(() => localeWeekStart(locale), tableWeekStart(locale));
    return weekStartsOn ?? fallback;
};

// Coming back to a page left open overnight.
const subscribeToVisibility = (notify: () => void) => {
    document.addEventListener('visibilitychange', notify);
    return () => document.removeEventListener('visibilitychange', notify);
};

/** Today where the user is, or null while it isn't known: the server is in another time zone. */
export const useToday = (today?: ISODate): ISODate | null => {
    const fallback = useBrowserValue<ISODate | null>(() => todayISO(), null, subscribeToVisibility);
    return today ?? fallback;
};
