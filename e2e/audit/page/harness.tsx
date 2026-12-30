import React from 'react';

/** What the page was asked to do, from its query string. See `openFixture` in ../utils.ts. */
export type Mode = {
    /** Attach consumer handlers (click, keys, pointer, mouse, focus) to every `Part`. */
    handlers: boolean;
    /** Render every `Part` that has an `as` with `asChild` and an element of the page's own. */
    asChild: boolean;
};

export const ModeContext = React.createContext<Mode>({ handlers: false, asChild: false });

type AuditWindow = Window & {
    /** Everything the page heard from the library: `part:click`, `value:"a"` and so on. */
    auditLog: string[];
    /** The node each part's ref holds now. */
    auditRefs: Record<string, Element | null>;
};

const auditWindow = window as unknown as AuditWindow;
auditWindow.auditLog = [];
auditWindow.auditRefs = {};

export const log = (entry: string) => { auditWindow.auditLog.push(entry); };
/** A change callback that records what it was called with. */
export const logged = (name: string) => (value: unknown) => log(`${name}:${JSON.stringify(value) ?? 'undefined'}`);

const HANDLERS = {
    onClick: 'click', onKeyDown: 'keydown', onPointerDown: 'pointerdown', onFocus: 'focus',
    onBlur: 'blur', onPointerEnter: 'pointerenter', onPointerLeave: 'pointerleave', onPointerMove: 'pointermove',
    onMouseEnter: 'mouseenter', onMouseLeave: 'mouseleave', onMouseMove: 'mousemove', onKeyUp: 'keyup'
};

type PartProps = {
    /** The library component to render. */
    of: React.ElementType;
    /** Names the part in the log and the refs, and is its `data-testid`. */
    part: string;
    /** The element rendered by the page itself when the page runs in `asChild` mode. */
    as?: React.ElementType;
    /** Extra props for that element, such as `href` for a link. */
    asProps?: Record<string, unknown>;
    children?: React.ReactNode;
    [prop: string]: unknown;
};

/** The handlers and ref `Part` adds, for a part that its parent finds by type and so can't be wrapped. */
export const usePartProps = (name: string, props: Record<string, unknown> = {}) => {
    const mode = React.useContext(ModeContext);
    const ref = React.useCallback((node: Element | null) => { auditWindow.auditRefs[name] = node; }, [name]);
    const handlers: Record<string, unknown> = {};
    if (mode.handlers) {
        for (const [prop, event] of Object.entries(HANDLERS)) {
            handlers[prop] = (...args: unknown[]) => {
                (props[prop] as ((...rest: unknown[]) => void) | undefined)?.(...args);
                log(`${name}:${event}`);
            };
        }
    }
    return { ref, 'data-testid': name, ...props, ...handlers } as Record<string, any>;
};

/** One part of a component, with the consumer handlers and the ref every app attaches at some point. */
export const Part = ({ of: Component, part, as: Own, asProps, children, ...props }: PartProps) => {
    const { asChild } = React.useContext(ModeContext);
    const partProps = usePartProps(part, props);
    if (asChild && Own) return <Component {...partProps} asChild><Own {...asProps}>{children}</Own></Component>;
    return <Component {...partProps}>{children}</Component>;
};
