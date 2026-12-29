'use client';
import React from 'react';
import { useFilteredItems } from '~/core/primitives/Combobox/hooks/useFilteredItems';
import { useScrollToHighlighted } from '~/core/primitives/Combobox/hooks/useScrollToHighlighted';
import SelectContent from './fragments/SelectContent';
import SelectEmpty from './fragments/SelectEmpty';
import SelectSearch from './fragments/SelectSearch';
import SelectItem from './fragments/SelectItem';
import SelectTrigger from './fragments/SelectTrigger';
import SelectRoot from './fragments/SelectRoot';
import SelectIndicator from './fragments/SelectIndicator';
import SelectPortal from './fragments/SelectPortal';
import SelectBackdrop from './fragments/SelectBackdrop';
import SelectGroup from './fragments/SelectGroup';
import SelectGroupLabel from './fragments/SelectGroupLabel';
import SelectSeparator from './fragments/SelectSeparator';
import SelectValue from './fragments/SelectValue';
import SelectLabel from './fragments/SelectLabel';
import SelectIcon from './fragments/SelectIcon';
import SelectItemText from './fragments/SelectItemText';
import SelectItemIndicator from './fragments/SelectItemIndicator';
import { SelectScrollUpArrow, SelectScrollDownArrow } from './fragments/SelectScrollArrow';

const SelectBase = React.forwardRef<unknown, Record<string, never>>((_props, _ref) => {
    console.warn('Direct usage of Select is not supported. Please use Select.Root, Select.Content, etc. instead.');
    return null;
});

SelectBase.displayName = 'Select';

interface SelectComponent extends React.ForwardRefExoticComponent<React.RefAttributes<unknown>> {
    /** The entries of the Root's `items` that match the typed text, to render or hand to a virtualizer. */
    useFilteredItems: typeof useFilteredItems;
    /** Calls your virtualizer's scroll function when keys, typing or opening highlight an option. */
    useScrollToHighlighted: typeof useScrollToHighlighted;
    Root: typeof SelectRoot;
    Content: typeof SelectContent;
    Empty: typeof SelectEmpty;
    Search: typeof SelectSearch;
    Item: typeof SelectItem;
    Trigger: typeof SelectTrigger;
    Portal: typeof SelectPortal;
    Backdrop: typeof SelectBackdrop;
    Group: typeof SelectGroup;
    GroupLabel: typeof SelectGroupLabel;
    Separator: typeof SelectSeparator;
    Value: typeof SelectValue;
    Label: typeof SelectLabel;
    Icon: typeof SelectIcon;
    Indicator: typeof SelectIndicator;
    ItemText: typeof SelectItemText;
    ItemIndicator: typeof SelectItemIndicator;
    ScrollUpArrow: typeof SelectScrollUpArrow;
    ScrollDownArrow: typeof SelectScrollDownArrow;
}

const Select = SelectBase as SelectComponent;

Select.useFilteredItems = useFilteredItems;
Select.useScrollToHighlighted = useScrollToHighlighted;
Select.Root = SelectRoot;
Select.Content = SelectContent;
Select.Empty = SelectEmpty;
Select.Search = SelectSearch;
Select.Item = SelectItem;
Select.Trigger = SelectTrigger;
Select.Portal = SelectPortal;
Select.Backdrop = SelectBackdrop;
Select.Group = SelectGroup;
Select.GroupLabel = SelectGroupLabel;
Select.Separator = SelectSeparator;
Select.Value = SelectValue;
Select.Label = SelectLabel;
Select.Icon = SelectIcon;
Select.Indicator = SelectIndicator;
Select.ItemText = SelectItemText;
Select.ItemIndicator = SelectItemIndicator;
Select.ScrollUpArrow = SelectScrollUpArrow;
Select.ScrollDownArrow = SelectScrollDownArrow;

export type { SelectRootProps } from './fragments/SelectRoot';
export type { SelectContentProps } from './fragments/SelectContent';
export type { SelectEmptyProps } from './fragments/SelectEmpty';
export type { SelectSearchProps } from './fragments/SelectSearch';
export type { SelectGroupLabelProps } from './fragments/SelectGroupLabel';
export type { SelectSeparatorProps } from './fragments/SelectSeparator';
export type { SelectValueProps } from './fragments/SelectValue';
export type { SelectLabelProps } from './fragments/SelectLabel';
export type { SelectIconProps } from './fragments/SelectIcon';
export type { SelectItemProps } from './fragments/SelectItem';
export type { SelectTriggerProps } from './fragments/SelectTrigger';
export type { SelectItemTextProps } from './fragments/SelectItemText';
export type { SelectItemIndicatorProps } from './fragments/SelectItemIndicator';
export type { SelectPortalProps } from './fragments/SelectPortal';
export type { SelectBackdropProps } from './fragments/SelectBackdrop';
export type { SelectGroupProps } from './fragments/SelectGroup';
export type { SelectIndicatorProps } from './fragments/SelectIndicator';
export type { SelectScrollArrowProps } from './fragments/SelectScrollArrow';
// Named part exports let React Server Components use `import * as Select from '@radui/ui/Select'`;
// property access on the default export is undefined across the client boundary.
export {
    useFilteredItems,
    useScrollToHighlighted,
    SelectRoot as Root,
    SelectContent as Content,
    SelectEmpty as Empty,
    SelectSearch as Search,
    SelectItem as Item,
    SelectTrigger as Trigger,
    SelectPortal as Portal,
    SelectBackdrop as Backdrop,
    SelectGroup as Group,
    SelectGroupLabel as GroupLabel,
    SelectSeparator as Separator,
    SelectValue as Value,
    SelectLabel as Label,
    SelectIcon as Icon,
    SelectIndicator as Indicator,
    SelectItemText as ItemText,
    SelectItemIndicator as ItemIndicator,
    SelectScrollUpArrow as ScrollUpArrow,
    SelectScrollDownArrow as ScrollDownArrow
};

export default Select;
