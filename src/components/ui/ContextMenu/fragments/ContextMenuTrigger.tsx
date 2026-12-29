import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import MenuPrimitive from '~/core/primitives/Menu/MenuPrimitive';
import MenuPrimitiveRootContext from '~/core/primitives/Menu/contexts/MenuPrimitiveRootContext';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { stateData } from '~/core/utils/stateAttributes';
import { isActivationKey, isContextMenuKey, KEYBOARD_KEYS } from '~/core/utils/keyboard';
import ContextMenuContext from '../contexts/ContextMenuContext';
import clsx from 'clsx';
import { useMergeRefs } from '@floating-ui/react';

export type ContextMenuTriggerElement = HTMLSpanElement;
export type ContextMenuTriggerProps = {
  children?: React.ReactNode;
  className?: string;
} & ComponentPropsWithoutRef<typeof MenuPrimitive.Trigger>;

// Touch devices without a native context menu gesture (iOS Safari) open the
// menu after holding a finger still for this long.
const LONG_PRESS_DELAY = 500;
// Moving further than this cancels the long press, so scrolling still works.
const LONG_PRESS_MOVE_TOLERANCE = 10;

const ContextMenuTrigger = forwardRef<ContextMenuTriggerElement, ContextMenuTriggerProps>(
    ({
        children, className, asChild: _asChild, handle: _handle, payload: _payload,
        onContextMenu, onKeyDown, onPointerDown, onMouseDown, onPointerMove, onPointerUp, onPointerCancel, onClick,
        ...props
    }, ref) => {
        const context = React.useContext(ContextMenuContext);
        const menuContext = React.useContext(MenuPrimitiveRootContext);
        const contextTriggerRef = React.useRef<HTMLSpanElement>(null);
        const mergedRef = useMergeRefs([contextTriggerRef, menuContext?.refs.setReference, ref]);
        const longPressTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
        const longPressStartRef = React.useRef<{ x: number; y: number } | null>(null);
        const openedByLongPressRef = React.useRef(false);

        const cancelLongPress = React.useCallback(() => {
            if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
            longPressStartRef.current = null;
        }, []);

        React.useEffect(() => cancelLongPress, [cancelLongPress]);

        if (!context) {
            console.warn('ContextMenuTrigger should be used in the ContextMenuRoot');
            return null;
        }
        const { rootClass, setIsOpen } = context;

        const openAtPoint = (x: number, y: number) => {
            // Use a virtual element at the exact cursor position so floating-ui
            // can correctly flip/shift in any direction without offset math.
            menuContext?.refs.setPositionReference({
                getBoundingClientRect() {
                    return {
                        width: 0,
                        height: 0,
                        x,
                        y,
                        top: y,
                        left: x,
                        right: x,
                        bottom: y,
                        toJSON() { return this; },
                    };
                },
            } as Element);
            setIsOpen(true);
        };

        const handleContextMenu = (e: React.MouseEvent) => {
            e.preventDefault();
            cancelLongPress();
            openAtPoint(e.clientX, e.clientY);
        };

        const handlePointerDown = (e: React.PointerEvent) => {
            openedByLongPressRef.current = false;
            if (e.pointerType !== 'touch') return;
            cancelLongPress();
            const { clientX: x, clientY: y } = e;
            longPressStartRef.current = { x, y };
            longPressTimerRef.current = setTimeout(() => {
                longPressTimerRef.current = null;
                openedByLongPressRef.current = true;
                openAtPoint(x, y);
            }, LONG_PRESS_DELAY);
        };

        const handlePointerMove = (e: React.PointerEvent) => {
            const start = longPressStartRef.current;
            if (!start) return;
            if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > LONG_PRESS_MOVE_TOLERANCE) {
                cancelLongPress();
            }
        };

        // Lifting the finger can also send a mousedown, which would take focus out of the menu.
        const handleMouseDown = (e: React.MouseEvent) => {
            if (openedByLongPressRef.current) e.preventDefault();
        };

        const handleKeyDown = (e: React.KeyboardEvent) => {
            // Enter, Space and ArrowDown open it from the area itself. Inside it they belong to the
            // control that has focus, such as a text field.
            const opensFromArea = e.target === e.currentTarget && (isActivationKey(e.key) || e.key === KEYBOARD_KEYS.ARROW_DOWN);
            if (opensFromArea || isContextMenuKey(e.key, e.shiftKey)) {
                e.preventDefault();
                if (!contextTriggerRef.current) return;
                const rect = contextTriggerRef.current.getBoundingClientRect();
                openAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
                // Keyboard users land on the first item, matching the menu button pattern.
                menuContext?.setActiveIndex(0);
            }
        };

        const handleClick = (e: React.MouseEvent) => {
            // Lifting the finger after a long press can fire a click; it must neither close the
            // menu that just opened nor follow a link under it.
            if (openedByLongPressRef.current) {
                openedByLongPressRef.current = false;
                e.preventDefault();
                return;
            }
            if (menuContext?.isOpen) setIsOpen(false);
        };

        // The menu's own trigger handlers open it on a click and claim keys such as Space. The area
        // may hold links, checkboxes and text fields, so take only the ARIA attributes from them.
        const ariaProps = Object.fromEntries(
            Object.entries(menuContext?.getReferenceProps() ?? {}).filter(([, value]) => typeof value !== 'function')
        );

        return (
            <span
                role="button"
                tabIndex={0}
                {...ariaProps}
                aria-haspopup={menuContext?.hasSearch ? 'dialog' : 'menu'}
                {...stateData(menuContext?.isOpen ? 'open' : 'closed')}
                {...(props as React.HTMLAttributes<HTMLSpanElement>)}
                ref={mergedRef}
                className={clsx(rootClass && `${rootClass}-trigger`, className)}
                onContextMenu={composeEventHandlers(onContextMenu as React.MouseEventHandler, handleContextMenu)}
                onKeyDown={composeEventHandlers(onKeyDown as React.KeyboardEventHandler, handleKeyDown)}
                onPointerDown={composeEventHandlers(onPointerDown as React.PointerEventHandler, handlePointerDown)}
                onMouseDown={composeEventHandlers(onMouseDown as React.MouseEventHandler, handleMouseDown)}
                onPointerMove={composeEventHandlers(onPointerMove as React.PointerEventHandler, handlePointerMove)}
                onPointerUp={composeEventHandlers(onPointerUp as React.PointerEventHandler, cancelLongPress, { checkForDefaultPrevented: false })}
                onPointerCancel={composeEventHandlers(onPointerCancel as React.PointerEventHandler, cancelLongPress, { checkForDefaultPrevented: false })}
                onClick={composeEventHandlers(onClick as React.MouseEventHandler, handleClick)}
            >
                {children}
            </span>
        );
    }
);

ContextMenuTrigger.displayName = 'ContextMenuTrigger';

export default ContextMenuTrigger;
