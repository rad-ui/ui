'use client';
import React, { forwardRef, useState, useEffect, ElementRef, ComponentPropsWithoutRef, useRef, useCallback } from 'react';
import ThemeContext from './ThemeContext';

type ThemeElement = ElementRef<'div'>;
export type ThemeProps = ComponentPropsWithoutRef<'div'> & {
    /** Color scheme. Defaults to `'dark'`; pass `'system'` to follow the OS preference. */
    appearance?: 'light' | 'dark' | 'system';
    accentColor?: string;
    radius?: string;
    scaling?: string;
    classNamespace?: string;
};

const assignRef = <T,>(ref: React.ForwardedRef<T>, value: T) => {
    if (typeof ref === 'function') {
        ref(value);
        return;
    }

    if (ref) {
        (ref as React.MutableRefObject<T>).current = value;
    }
};

let warnedAboutNamespace = false;

/**
 * The default theme styles class names, and components only get those from `classNamespace`. Leaving it
 * out while the stylesheet is loaded renders everything unstyled without an error, so say so once.
 */
const warnAboutMissingNamespace = (container: HTMLElement | null) => {
    if (warnedAboutNamespace || !container) return;
    // A token only the default theme defines: the Tailwind preset has colours alone.
    if (!window.getComputedStyle(container).getPropertyValue('--rad-ui-motion-duration-fast')) return;
    warnedAboutNamespace = true;
    console.warn(
        'Theme: the default theme stylesheet is loaded, but this Theme has no classNamespace, so components inside it stay unstyled. '
        + 'Use <Theme classNamespace="rad-ui">, on nested Themes too.'
    );
};

const Theme = forwardRef<ThemeElement, ThemeProps>(function Theme({
    appearance = 'dark',
    id = 'rad-ui-theme-container',
    accentColor = 'gray',
    radius = '',
    scaling = '',
    classNamespace,
    children,
    ...props
}, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const portalRootRef = useRef<HTMLDivElement | null>(null);
    const [theme, setTheme] = useState(appearance);
    const [themeAccentColor, setThemeAccentColor] = useState(accentColor);
    const [themeRadius, setThemeRadius] = useState(radius);
    const [themeScaling, setThemeScaling] = useState(scaling);

    const refRef = useRef(ref);
    useEffect(() => {
        refRef.current = ref;
    }, [ref]);

    const setRefs = useCallback((node: HTMLDivElement | null) => {
        containerRef.current = node;
        assignRef(refRef.current, node);
    }, []);

    useEffect(() => {
        if (appearance !== 'system') {
            setTheme(appearance);
            return;
        }
        // No matchMedia (some test runners and embedded webviews): stay light rather than crash.
        if (typeof window.matchMedia !== 'function') {
            setTheme('light');
            return;
        }
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = (event: MediaQueryListEvent) => setTheme(event.matches ? 'dark' : 'light');
        setTheme(media.matches ? 'dark' : 'light');
        // Safari before 14 only has the deprecated addListener.
        if (typeof media.addEventListener === 'function') {
            media.addEventListener('change', handler);
            return () => media.removeEventListener('change', handler);
        }
        media.addListener(handler);
        return () => media.removeListener(handler);
    }, [appearance]);

    useEffect(() => {
        if (process.env.NODE_ENV !== 'production' && classNamespace === undefined) {
            warnAboutMissingNamespace(containerRef.current);
        }
    }, [classNamespace]);

    useEffect(() => {
        setThemeAccentColor(accentColor);
    }, [accentColor]);

    useEffect(() => {
        if (radius) {
            setThemeRadius(radius);
        }
    }, [radius]);

    useEffect(() => {
        if (scaling) {
            setThemeScaling(scaling);
        }
    }, [scaling]);

    return (
        <ThemeContext.Provider value={{ containerRef, portalRootRef, classNamespace }}>
            <div
                ref={setRefs}
                id={id}
                data-rad-ui-theme={theme}
                data-rad-ui-accent-color={themeAccentColor}
                data-rad-ui-radius={themeRadius}
                data-rad-ui-scaling={themeScaling}
                {...props}
            >
                {children}
                <div
                    ref={portalRootRef}
                    data-rad-ui-portal-root=""
                />
            </div>
        </ThemeContext.Provider>
    );
});

Theme.displayName = 'Theme';

export default Theme;
