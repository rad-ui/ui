import React, { useId, useState, useRef, useContext, forwardRef, useImperativeHandle, useEffect, RefObject } from 'react';
import type { ElementRef, ComponentPropsWithoutRef } from 'react';
import ButtonPrimitive from '~/core/primitives/Button';

import clsx from 'clsx';

import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { TreeContext } from '../contexts/TreeContext';

export type TreeItemElement = ElementRef<typeof ButtonPrimitive>;
export type TreeItemProps = {
    item: any;
    level?: number;
    parentId?: string | null;
    isSelected?: boolean;
    onToggleSelect?: (id: string, item: any) => void;
    getIsSelected?: (item: any) => boolean;
    onChildRefReady?: (childRef: RefObject<HTMLButtonElement>) => void;
} & ComponentPropsWithoutRef<typeof ButtonPrimitive>;

const TreeItem = forwardRef<TreeItemElement, TreeItemProps>(({ children, item, level = 0, className = '', parentId = null, isSelected = false, onToggleSelect, getIsSelected, onChildRefReady, onClick, onKeyDownCapture, ...props }, ref) => {
    const id = useId();
    const thisRef = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => thisRef.current as TreeItemElement);

    const hasChildren = Boolean(item?.items?.length);
    const [localToggled, setLocalToggled] = useState(() => Boolean(item?.expanded));
    const { rootClass, itemRefs, registerItemRef, unregisterItemRef, dir, expansion } = useContext(TreeContext);
    // The Root owns expansion when given `expanded` / `defaultExpanded`; otherwise each item does.
    const itemKey = String(item?.id ?? item?.value ?? item?.label ?? id);
    const isToggled = expansion ? expansion.isExpanded(itemKey) : localToggled;
    const setIsToggled = (next: boolean | ((previous: boolean) => boolean)) => {
        const value = typeof next === 'function' ? next(isToggled) : next;
        if (expansion) expansion.setExpanded(itemKey, value);
        else setLocalToggled(value);
    };
    
    // Store ref for first child
    const firstChildRef = useRef<HTMLButtonElement | null>(null);

    // Register this item's ref with the tree context
    useEffect(() => {
        registerItemRef(id, thisRef);
        return () => {
            unregisterItemRef(id);
        };
    }, [id, registerItemRef, unregisterItemRef]);
    
    // Notify parent of this ref when ready
    useEffect(() => {
        if (onChildRefReady && thisRef.current) {
            onChildRefReady(thisRef);
        }
    }, [onChildRefReady]);

    const handleClick = () => {
        // Delegate selection toggling to the parent
        if (onToggleSelect) {
            onToggleSelect(id, item);
        }
        // On click, toggle expand/collapse if this item has children
        if (hasChildren) {
            setIsToggled(prev => !prev);
        }
    };

    const handleExpand = () => {
        // validations
        if (!hasChildren) return;
        if (isToggled) {
            // Focus first child when already expanded
            firstChildRef.current?.focus();
            return;
        }
        setIsToggled(true);
    };

    const handleCollapse = () => {
        // validations
        if (isToggled) {
            setIsToggled(false);
            return;
        }
        if (!parentId) return;
        
        // Focus parent item using ref from context
        const parentRef = itemRefs.get(parentId);
        if (parentRef?.current) {
            parentRef.current.focus();
        }

        setIsToggled(false);
    };

    // Callback to capture first child ref
    const handleFirstChildRef = (childRef: RefObject<HTMLButtonElement>) => {
        firstChildRef.current = childRef.current;
    };

    return (
        <>
            {/* Expand towards the inline end: ArrowRight in LTR, ArrowLeft in RTL. */}
            <RovingFocusGroup.Item
                handleRightKeyDown={dir === 'rtl' ? handleCollapse : handleExpand}
                handleLeftKeyDown={dir === 'rtl' ? handleExpand : handleCollapse}
                role="treeitem"
            >
                <ButtonPrimitive
                    ref={thisRef}
                    className={clsx(rootClass && `${rootClass}-item`, className)}
                    onClick={composeEventHandlers(onClick, handleClick)}
                    onKeyDownCapture={composeEventHandlers(onKeyDownCapture, (e: React.KeyboardEvent<HTMLButtonElement>) => {
                        // Prevent Enter from triggering click/expand; expansion is only via ArrowRight
                        if (e.key === KEYBOARD_KEYS.ENTER) {
                            // Select via parent handler
                            if (onToggleSelect) {
                                onToggleSelect(id, item);
                            }
                            e.preventDefault();
                            e.stopPropagation();
                        }
                    })}
                    type="button"
                    data-selected={isSelected}
                    aria-selected={isSelected}
                    aria-expanded={hasChildren ? isToggled : undefined}
                    data-toggled={isToggled}
                    data-has-children={hasChildren}
                    data-id={id}
                    data-parent-id={parentId}
                    data-level={level}
                    aria-level={level + 1}
                    {...props}
                >
                    <span className={rootClass ? `${rootClass}-item-chevron` : undefined} aria-hidden>
                        {hasChildren ? (
                            <svg
                                width="12"
                                height="12"
                                viewBox="0 0 12 12"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                focusable="false"
                            >
                                <path
                                    d="M4.5 2.5L7.5 6L4.5 9.5"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        ) : null}
                    </span>
                    <span className={rootClass ? `${rootClass}-item-label` : undefined}>{children}</span>
                </ButtonPrimitive>
            </RovingFocusGroup.Item>

            {isToggled && hasChildren && (
                <div className={rootClass ? `${rootClass}-branch` : undefined} role="group">
                    {item.items.map((subItem: any, index: number) => {
                        const nextLevel = level + 1;
                        const childIsSelected = getIsSelected ? getIsSelected(subItem) : false;
                        
                        return (
                            <TreeItem
                                parentId={id}
                                level={nextLevel}
                                key={subItem?.id ?? subItem?.value ?? `${index}-${subItem?.label}`}
                                item={subItem}
                                isSelected={childIsSelected}
                                onToggleSelect={onToggleSelect}
                                getIsSelected={getIsSelected}
                                onChildRefReady={index === 0 ? handleFirstChildRef : undefined}
                                aria-posinset={index + 1}
                                aria-setsize={item.items.length}
                            >
                                {subItem.label}
                            </TreeItem>
                        );
                    })}
                </div>
            )}
        </>
    );
});

TreeItem.displayName = 'TreeItem';

export default TreeItem;
