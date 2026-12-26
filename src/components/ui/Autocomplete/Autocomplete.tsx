'use client';
import React from 'react';
import { useFilteredItems } from '~/core/primitives/Combobox/hooks/useFilteredItems';
import { useScrollToHighlighted } from '~/core/primitives/Combobox/hooks/useScrollToHighlighted';
import { useFilter } from '~/core/hooks/useFilter';
import AutocompleteRoot from './fragments/AutocompleteRoot';
import AutocompleteInput from './fragments/AutocompleteInput';
import AutocompleteContent from './fragments/AutocompleteContent';
import AutocompleteRow from './fragments/AutocompleteRow';
import AutocompleteItem from './fragments/AutocompleteItem';
import AutocompleteGroup from './fragments/AutocompleteGroup';
import AutocompletePortal from './fragments/AutocompletePortal';
import AutocompleteBackdrop from './fragments/AutocompleteBackdrop';
import AutocompleteEmpty from './fragments/AutocompleteEmpty';
import AutocompleteStatus from './fragments/AutocompleteStatus';
import AutocompleteClear from './fragments/AutocompleteClear';

const AutocompleteBase = React.forwardRef<unknown, Record<string, never>>((_props, _ref) => {
    console.warn('Direct usage of Autocomplete is not supported. Please use Autocomplete.Root, Autocomplete.Input, etc. instead.');
    return null;
});

AutocompleteBase.displayName = 'Autocomplete';

interface AutocompleteComponent extends React.ForwardRefExoticComponent<React.RefAttributes<unknown>> {
    /** Text matchers for a custom `filter`: `contains`, `startsWith`, `endsWith`. */
    useFilter: typeof useFilter;
    /** The entries of the Root's `items` that match the typed text, to render or hand to a virtualizer. */
    useFilteredItems: typeof useFilteredItems;
    /** Calls your virtualizer's scroll function when keys, typing or opening highlight an option. */
    useScrollToHighlighted: typeof useScrollToHighlighted;
    Root: typeof AutocompleteRoot;
    Input: typeof AutocompleteInput;
    Content: typeof AutocompleteContent;
    Row: typeof AutocompleteRow;
    Item: typeof AutocompleteItem;
    Group: typeof AutocompleteGroup;
    Portal: typeof AutocompletePortal;
    Backdrop: typeof AutocompleteBackdrop;
    Empty: typeof AutocompleteEmpty;
    Status: typeof AutocompleteStatus;
    Clear: typeof AutocompleteClear;
}

const Autocomplete = AutocompleteBase as AutocompleteComponent;

Autocomplete.useFilteredItems = useFilteredItems;
Autocomplete.useScrollToHighlighted = useScrollToHighlighted;
Autocomplete.Root = AutocompleteRoot;
Autocomplete.useFilter = useFilter;
Autocomplete.Input = AutocompleteInput;
Autocomplete.Content = AutocompleteContent;
Autocomplete.Row = AutocompleteRow;
Autocomplete.Item = AutocompleteItem;
Autocomplete.Group = AutocompleteGroup;
Autocomplete.Portal = AutocompletePortal;
Autocomplete.Backdrop = AutocompleteBackdrop;
Autocomplete.Empty = AutocompleteEmpty;
Autocomplete.Status = AutocompleteStatus;
Autocomplete.Clear = AutocompleteClear;

export type { AutocompleteRootProps } from './fragments/AutocompleteRoot';
export type { AutocompleteInputProps } from './fragments/AutocompleteInput';
export type { AutocompleteEmptyProps } from './fragments/AutocompleteEmpty';
export type { AutocompleteStatusProps } from './fragments/AutocompleteStatus';
export type { AutocompleteClearProps } from './fragments/AutocompleteClear';
export type { AutocompleteContentProps } from './fragments/AutocompleteContent';
export type { AutocompleteRowProps } from './fragments/AutocompleteRow';
export type { AutocompleteItemProps } from './fragments/AutocompleteItem';
// Named part exports let React Server Components use `import * as Autocomplete from '@radui/ui/Autocomplete'`;
// property access on the default export is undefined across the client boundary.
export {
    useFilteredItems,
    useScrollToHighlighted,
    AutocompleteRoot as Root,
    AutocompleteInput as Input,
    AutocompleteContent as Content,
    AutocompleteRow as Row,
    AutocompleteItem as Item,
    AutocompleteGroup as Group,
    AutocompletePortal as Portal,
    AutocompleteBackdrop as Backdrop,
    AutocompleteEmpty as Empty,
    AutocompleteStatus as Status,
    AutocompleteClear as Clear
};

export default Autocomplete;
export type { AutocompleteBackdropProps } from './fragments/AutocompleteBackdrop';
