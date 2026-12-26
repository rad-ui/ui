'use client';
import React from 'react';
import { useFilteredItems } from '~/core/primitives/Combobox/hooks/useFilteredItems';
import { useScrollToHighlighted } from '~/core/primitives/Combobox/hooks/useScrollToHighlighted';
import { useFilter } from '~/core/hooks/useFilter';
import ComboboxContent from './fragments/ComboboxContent';
import ComboboxChipRemove from './fragments/ComboboxChipRemove';
import ComboboxChip from './fragments/ComboboxChip';
import ComboboxRow from './fragments/ComboboxRow';
import ComboboxItem from './fragments/ComboboxItem';
import ComboboxTrigger from './fragments/ComboboxTrigger';
import ComboboxRoot from './fragments/ComboboxRoot';
import ComboboxIndicator from './fragments/ComboboxIndicator';
import ComboboxPortal from './fragments/ComboboxPortal';
import ComboboxBackdrop from './fragments/ComboboxBackdrop';
import ComboboxEmpty from './fragments/ComboboxEmpty';
import ComboboxStatus from './fragments/ComboboxStatus';
import ComboboxClear from './fragments/ComboboxClear';
import ComboboxGroup from './fragments/ComboboxGroup';
import ComboboxGroupLabel from './fragments/ComboboxGroupLabel';
import ComboboxSeparator from './fragments/ComboboxSeparator';
import ComboboxSearch from './fragments/ComboboxSearch';
import ComboboxChips from './fragments/ComboboxChips';
import ComboboxItemIndicator from './fragments/ComboboxItemIndicator';
import ComboboxValue from './fragments/ComboboxValue';

const ComboboxBase = React.forwardRef<unknown, Record<string, never>>((_props, _ref) => {
    console.warn('Direct usage of Combobox is not supported. Please use Combobox.Root, Combobox.Content, etc. instead.');
    return null;
});

ComboboxBase.displayName = 'Combobox';

interface ComboboxComponent extends React.ForwardRefExoticComponent<React.RefAttributes<unknown>> {
    /** Text matchers for a custom `filter`: `contains`, `startsWith`, `endsWith`. */
    useFilter: typeof useFilter;
    /** The entries of the Root's `items` that match the typed text, to render or hand to a virtualizer. */
    useFilteredItems: typeof useFilteredItems;
    /** Calls your virtualizer's scroll function when keys, typing or opening highlight an option. */
    useScrollToHighlighted: typeof useScrollToHighlighted;
    Root: typeof ComboboxRoot;
    Content: typeof ComboboxContent;
    ChipRemove: typeof ComboboxChipRemove;
    Chip: typeof ComboboxChip;
    Row: typeof ComboboxRow;
    Item: typeof ComboboxItem;
    Trigger: typeof ComboboxTrigger;
    Portal: typeof ComboboxPortal;
    Backdrop: typeof ComboboxBackdrop;
    Empty: typeof ComboboxEmpty;
    Status: typeof ComboboxStatus;
    Clear: typeof ComboboxClear;
    Group: typeof ComboboxGroup;
    GroupLabel: typeof ComboboxGroupLabel;
    Separator: typeof ComboboxSeparator;
    Indicator: typeof ComboboxIndicator;
    Search: typeof ComboboxSearch;
    Chips: typeof ComboboxChips;
    ItemIndicator: typeof ComboboxItemIndicator;
    Value: typeof ComboboxValue;
}

const Combobox = ComboboxBase as ComboboxComponent;

Combobox.useFilteredItems = useFilteredItems;
Combobox.useScrollToHighlighted = useScrollToHighlighted;
Combobox.Root = ComboboxRoot;
Combobox.useFilter = useFilter;
Combobox.Content = ComboboxContent;
Combobox.ChipRemove = ComboboxChipRemove;
Combobox.Chip = ComboboxChip;
Combobox.Row = ComboboxRow;
Combobox.Item = ComboboxItem;
Combobox.Trigger = ComboboxTrigger;
Combobox.Portal = ComboboxPortal;
Combobox.Backdrop = ComboboxBackdrop;
Combobox.Empty = ComboboxEmpty;
Combobox.Status = ComboboxStatus;
Combobox.Clear = ComboboxClear;
Combobox.Group = ComboboxGroup;
Combobox.GroupLabel = ComboboxGroupLabel;
Combobox.Separator = ComboboxSeparator;
Combobox.Indicator = ComboboxIndicator;
Combobox.Search = ComboboxSearch;
Combobox.Chips = ComboboxChips;
Combobox.ItemIndicator = ComboboxItemIndicator;
Combobox.Value = ComboboxValue;

export type { ComboboxRootProps } from './fragments/ComboboxRoot';
export type { ComboboxEmptyProps } from './fragments/ComboboxEmpty';
export type { ComboboxStatusProps } from './fragments/ComboboxStatus';
export type { ComboboxClearProps } from './fragments/ComboboxClear';
export type { ComboboxContentProps } from './fragments/ComboboxContent';
export type { ComboboxChipRemoveProps } from './fragments/ComboboxChipRemove';
export type { ComboboxChipProps } from './fragments/ComboboxChip';
export type { ComboboxRowProps } from './fragments/ComboboxRow';
export type { ComboboxGroupLabelProps } from './fragments/ComboboxGroupLabel';
export type { ComboboxSeparatorProps } from './fragments/ComboboxSeparator';
export type { ComboboxItemProps } from './fragments/ComboboxItem';
export type { ComboboxTriggerProps } from './fragments/ComboboxTrigger';
export type { ComboboxSearchProps } from './fragments/ComboboxSearch';
export type { ComboboxChipsProps, ComboboxChipData as ComboboxChip } from './fragments/ComboboxChips';
export type { ComboboxItemIndicatorProps } from './fragments/ComboboxItemIndicator';
export type { ComboboxValueProps } from './fragments/ComboboxValue';
// Named part exports let React Server Components use `import * as Combobox from '@radui/ui/Combobox'`;
// property access on the default export is undefined across the client boundary.
export {
    useFilteredItems,
    useScrollToHighlighted,
    ComboboxRoot as Root,
    ComboboxContent as Content,
    ComboboxChipRemove as ChipRemove,
    ComboboxChip as Chip,
    ComboboxRow as Row,
    ComboboxItem as Item,
    ComboboxTrigger as Trigger,
    ComboboxPortal as Portal,
    ComboboxBackdrop as Backdrop,
    ComboboxEmpty as Empty,
    ComboboxStatus as Status,
    ComboboxClear as Clear,
    ComboboxGroup as Group,
    ComboboxGroupLabel as GroupLabel,
    ComboboxSeparator as Separator,
    ComboboxIndicator as Indicator,
    ComboboxSearch as Search,
    ComboboxChips as Chips,
    ComboboxItemIndicator as ItemIndicator,
    ComboboxValue as Value
};

export default Combobox;
export type { ComboboxBackdropProps } from './fragments/ComboboxBackdrop';
