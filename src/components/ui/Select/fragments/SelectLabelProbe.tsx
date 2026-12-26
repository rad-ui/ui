'use client';
import React from 'react';
import { createPortal } from 'react-dom';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { SelectLabelProbeContext } from '../contexts/SelectRootContext';

/**
 * Items inside your own components can't be read from the element tree, so the trigger would show
 * the raw value until the list first opens. While it's closed, this renders the list into a detached
 * fragment, where the selected item reports its label and nothing reaches the page.
 */
const SelectLabelProbe = ({ children }: { children: React.ReactNode }) => {
    const [fragment, setFragment] = React.useState<DocumentFragment | null>(null);
    useLayoutEffect(() => setFragment(document.createDocumentFragment()), []);
    if (!fragment) return null;
    return createPortal(
        <SelectLabelProbeContext.Provider value={true}>{children}</SelectLabelProbeContext.Provider>,
        fragment as unknown as Element
    );
};

SelectLabelProbe.displayName = 'SelectLabelProbe';

export default SelectLabelProbe;
