import React, { forwardRef, useContext, useId, useRef } from 'react';

import ButtonPrimitive from '~/core/primitives/Button';
import Primitive from '~/core/primitives/Primitive';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { mergeRefs } from '~/core/utils/mergeRefs';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';

import { RovingFocusGroupContext } from '../context/RovingFocusGroupContext';
import { isItemDisabled } from '../isItemDisabled';
import { RovingFocusRootContext } from '../context/RovingFocusRootContext';

/**
 * Props for the RovingFocusItem component
 * @property {React.ReactNode} children - Child component that will receive focus (usually a button or other interactive element)
 * @property {string} [aria-label] - Accessible label for this item
 * @property {string} [aria-labelledby] - ID of an element that labels this item
 */
type RovingFocusItemProps = {
    children: React.ReactNode;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    role?: string;
    handleRightKeyDown?: () => void;
    handleLeftKeyDown?: () => void;
    /** Stable id for the focusable node; required when the child overrides `id` (e.g. accordion triggers). */
    domId?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * Individual focusable item in a roving focus group
 *
 * Handles keyboard navigation between items and manages focus states.
 * Uses the tabindex attribute to control which item is focusable.
 * Only one item in a group will have tabIndex={0} at a time.
 * Automatically respects the disabled state of child elements.
 *
 * @example
 * <RovingFocusItem aria-label="Navigation option">
 *   <Button>Focusable Item</Button>
 * </RovingFocusItem>
 *
 * <RovingFocusItem>
 *   <Button disabled>Disabled Item (skipped during navigation)</Button>
 * </RovingFocusItem>
 */
const RovingFocusItem = forwardRef<HTMLButtonElement, RovingFocusItemProps>(({
    children,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    role,
    type,
    handleRightKeyDown,
    handleLeftKeyDown,
    domId,
    onKeyDown,
    onFocus,
    ...props
}, ref) => {
    const autoId = useId();
    const registrationId = domId ?? autoId;
    const itemRef = useRef<HTMLButtonElement>(null);
    const { focusedItemId, setFocusedItemId, addFocusItem, itemRefs, registerItemRef, unregisterItemRef, getOrderedItems, syncTabStop } = useContext(RovingFocusGroupContext);
    const { orientation, loop, disableTabIndexing, dir } = useContext(RovingFocusRootContext);
    
    // Check if the child element is disabled
    const childrenArray = React.Children.toArray(children);
    const child = childrenArray[0] as React.ReactElement;
    const isDisabled = child?.props?.disabled === true;
    const childElementType = typeof child?.type === 'string' ? child.type.toLowerCase() : '';
    const isLinkLikeChild = childElementType === 'a' || child?.props?.href != null;
    // Text fields keep their own role and type, and their arrow keys move the caret.
    const isTextEntryChild = childElementType === 'input' || childElementType === 'textarea';
    const resolvedRole = role ?? (isLinkLikeChild || isTextEntryChild ? undefined : 'button');
    const resolvedType = type ?? (isLinkLikeChild || isTextEntryChild ? undefined : 'button');

    // Whether this item is the group's current tab stop. This is roving *focus* state, not
    // selection, so it is never exposed as aria-selected; consumers whose role supports
    // aria-selected (e.g. tabs) set it explicitly from their own selection state.
    const isSelected = focusedItemId === registrationId;
    const tabIndex = disableTabIndexing ? 0 : !isDisabled && isSelected ? 0 : -1;

    // Register this item with the parent group on mount only
    useLayoutEffect(() => {
        registerItemRef(registrationId, itemRef);
        addFocusItem(registrationId);
        
        return () => {
            unregisterItemRef(registrationId);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [registrationId]);

    // An item disabled while it is the tab stop hands it to an enabled one, and the first item
    // enabled in a disabled group takes it.
    const wasUnavailableRef = useRef(false);
    useLayoutEffect(() => {
        const unavailable = !itemRef.current || isItemDisabled(itemRef.current);
        if (unavailable !== wasUnavailableRef.current) syncTabStop();
        wasUnavailableRef.current = unavailable;
    });

    /**
     * Focuses an item by its ID using the ref registry
     * @param id - ID of the item to focus
     */
    const focusItemWithId = (id: string) => {
        setFocusedItemId(id);
        // Get the item ref from the registry
        const itemRef = itemRefs.get(id);
        if (itemRef?.current) {
            itemRef.current.focus();
        }
    };

    /**
     * Focuses the nearest enabled item after a position, wrapping round when `loop` is on.
     * Does nothing when there is none.
     * @param startIndex - Position to start from (not itself a candidate); defaults to this item
     * @param step - Direction to move (-1 for previous, 1 for next)
     */
    const focusFrom = (step: 1 | -1, startIndex?: number) => {
        const ids = getOrderedItems();
        let index = startIndex ?? ids.indexOf(registrationId);
        for (let i = 0; i < ids.length; i++) {
            index += step;
            if (index < 0 || index >= ids.length) {
                if (!loop) return;
                index = (index + ids.length) % ids.length;
            }
            const node = itemRefs.get(ids[index])?.current;
            if (node && !isItemDisabled(node)) {
                focusItemWithId(ids[index]);
                return;
            }
        }
    };

    const focusPreviousItem = () => focusFrom(-1);
    const focusNextItem = () => focusFrom(1);
    const focusFirstItem = () => focusFrom(1, -1);
    const focusLastItem = () => focusFrom(-1, getOrderedItems().length);

    /**
     * Handles keyboard navigation between items
     * Prevents the default only for keys that move focus, so the other arrow keys still scroll the page
     */
    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        // Don't handle navigation if this item has a disabled child
        if (isDisabled) return;

        // With a modifier these are the browser's: Alt+ArrowLeft goes back, Shift+arrows select text.
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

        // In a text field, arrow keys, Home and End move the caret; only leave the
        // field with ArrowLeft/ArrowRight once the caret is at that edge.
        const target = event.target as HTMLElement;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
            const { selectionStart, selectionEnd, value } = target as HTMLInputElement;
            const atStart = selectionStart === 0 && selectionEnd === 0;
            const atEnd = selectionStart === value.length && selectionEnd === value.length;
            const leavingLeft = event.key === KEYBOARD_KEYS.ARROW_LEFT && (dir === 'rtl' ? atEnd : atStart);
            const leavingRight = event.key === KEYBOARD_KEYS.ARROW_RIGHT && (dir === 'rtl' ? atStart : atEnd);
            if (!leavingLeft && !leavingRight) return;
        }

        const movesVertically = orientation === 'vertical' || orientation === 'both';
        const movesHorizontally = orientation === 'horizontal' || orientation === 'both';

        switch (event.key) {
        case KEYBOARD_KEYS.ARROW_UP:
            if (!movesVertically) break;
            event.preventDefault();
            focusPreviousItem();
            break;

        case KEYBOARD_KEYS.ARROW_DOWN:
            if (!movesVertically) break;
            event.preventDefault();
            focusNextItem();
            break;

        case KEYBOARD_KEYS.ARROW_LEFT:
            if (!movesHorizontally && !handleLeftKeyDown) break;
            event.preventDefault();
            handleLeftKeyDown?.();
            if (!movesHorizontally) break;
            if (dir === 'rtl') focusNextItem();
            else focusPreviousItem();
            break;

        case KEYBOARD_KEYS.ARROW_RIGHT:
            if (!movesHorizontally && !handleRightKeyDown) break;
            event.preventDefault();
            handleRightKeyDown?.();
            if (!movesHorizontally) break;
            if (dir === 'rtl') focusPreviousItem();
            else focusNextItem();
            break;

        case KEYBOARD_KEYS.HOME:
            event.preventDefault();
            focusFirstItem();
            break;

        case KEYBOARD_KEYS.END:
            event.preventDefault();
            focusLastItem();
            break;

        case KEYBOARD_KEYS.TAB:
            // Tab key is handled by the browser for normal tab navigation
            break;

        default:
            break;
        }
    };

    /**
     * Updates focus state when this item receives focus
     */
    const handleFocus = (event: React.FocusEvent<HTMLButtonElement>) => {
        if (isDisabled) event.target.blur();
        if (!isDisabled) {
            setFocusedItemId(registrationId);
        }
    };

    // ButtonPrimitive defaults `role`/`type` to "button" whenever they are undefined, which would
    // stamp button semantics onto link children (`<a href>`). Link-like children slot through the
    // bare Primitive instead so they keep native link semantics unless a role/type is passed explicitly.
    const SlotComponent = isLinkLikeChild || isTextEntryChild ? Primitive.button : ButtonPrimitive;

    return <SlotComponent
        asChild
        // Consumer handlers run first and can preventDefault; they no longer replace roving focus.
        onFocus={composeEventHandlers(onFocus, handleFocus)}
        tabIndex={tabIndex}
        ref={mergeRefs(itemRef, ref)}
        id={registrationId}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
        data-child-disabled={isDisabled}
        role={resolvedRole}
        type={resolvedType}
        aria-disabled={isDisabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        {...props}
    >
        {children}
    </SlotComponent>;
});

RovingFocusItem.displayName = 'RovingFocusItem';

export default RovingFocusItem;
