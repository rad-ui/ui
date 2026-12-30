import React from 'react';
import Floater from '~/core/primitives/Floater';

type Dismiss = ReturnType<typeof Floater.useDismiss>;
type Tree = ReturnType<typeof Floater.useFloatingTree>;

const hasOpenChild = (tree: Tree, nodeId: string | undefined): boolean => Boolean(nodeId && tree?.nodesRef.current.some((node) => (
    node.parentId === nodeId && (node.context?.open || hasOpenChild(tree, node.id))
)));

/**
 * Lets Escape reach a popup that is open inside this one.
 *
 * With focus on the outer popup, its own handler leaves closing to the inner one but still stops the
 * event, so nothing closes. That is the usual case in Safari on a Mac, where clicking a button doesn't
 * focus it. Unstopped, the event reaches the document, where the inner popup listens.
 */
const useNestedEscape = (dismiss: Dismiss, nodeId: string | undefined): Dismiss => {
    const tree = Floater.useFloatingTree();
    return React.useMemo(() => {
        const onKeyDown = dismiss.floating?.onKeyDown;
        if (!onKeyDown) return dismiss;
        return {
            ...dismiss,
            floating: {
                ...dismiss.floating,
                onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                    if (event.key === 'Escape' && hasOpenChild(tree, nodeId)) return;
                    (onKeyDown as React.KeyboardEventHandler<HTMLElement>)(event);
                }
            }
        };
    }, [dismiss, tree, nodeId]);
};

export default useNestedEscape;
