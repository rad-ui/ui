import React from 'react';

type RegisterItem = (id: string, isVisible: boolean) => () => void;

/** Lets a group know which of its items match the search, so it can hide without any. */
export const MenuFilterGroupContext = React.createContext<RegisterItem | null>(null);

/** Reports an item (or a nested group) to the group around it. */
export const useRegisterInFilterGroup = (isVisible: boolean) => {
    const register = React.useContext(MenuFilterGroupContext);
    const id = React.useId();
    React.useEffect(() => register?.(id, isVisible), [register, id, isVisible]);
};

/** For a group: whether to hide it, and what to provide to its items. */
export const useFilterGroup = () => {
    const [items, setItems] = React.useState<ReadonlyMap<string, boolean>>(new Map());
    const register = React.useCallback<RegisterItem>((id, isVisible) => {
        setItems((previous) => (previous.get(id) === isVisible ? previous : new Map(previous).set(id, isVisible)));
        return () => setItems((previous) => {
            const next = new Map(previous);
            next.delete(id);
            return next;
        });
    }, []);
    const isHidden = items.size > 0 && !Array.from(items.values()).includes(true);
    useRegisterInFilterGroup(!isHidden);
    return { isHidden, register };
};
