import ComboboxPrimitiveContent from './fragments/ComboboxPrimitiveContent';
import ComboboxPrimitiveItem from './fragments/ComboboxPrimitiveItem';
import ComboboxPrimitiveTrigger from './fragments/ComboboxPrimitiveTrigger';
import ComboboxPrimitiveRoot from './fragments/ComboboxPrimitiveRoot';
import ComboboxPrimitivePortal from './fragments/ComboboxPrimitivePortal';
import ComboboxPrimitiveGroup from './fragments/ComboboxPrimitiveGroup';
import ComboboxPrimitiveSearch from './fragments/ComboboxPrimitiveSearch';
import ComboboxPrimitiveEmpty from './fragments/ComboboxPrimitiveEmpty';
import ComboboxPrimitiveStatus from './fragments/ComboboxPrimitiveStatus';
import ComboboxPrimitiveGroupLabel from './fragments/ComboboxPrimitiveGroupLabel';
import ComboboxPrimitiveSeparator from './fragments/ComboboxPrimitiveSeparator';
import ComboboxPrimitiveValue from './fragments/ComboboxPrimitiveValue';
import ComboboxPrimitiveClear from './fragments/ComboboxPrimitiveClear';
import ComboboxPrimitiveRow from './fragments/ComboboxPrimitiveRow';
import React from 'react';

const ComboboxPrimitiveBase = React.forwardRef<unknown, Record<string, never>>((_props, _ref) => {
    console.warn('Direct usage of Combobox is not supported. Please use Combobox.Root, Combobox.Content, etc. instead.');
    return null;
});

ComboboxPrimitiveBase.displayName = 'ComboboxPrimitive';

interface ComboboxPrimitiveComponent extends React.ForwardRefExoticComponent<React.RefAttributes<unknown>> {
    Root: typeof ComboboxPrimitiveRoot;
    Content: typeof ComboboxPrimitiveContent;
    Portal: typeof ComboboxPrimitivePortal;
    Item: typeof ComboboxPrimitiveItem;
    Trigger: typeof ComboboxPrimitiveTrigger;
    Group: typeof ComboboxPrimitiveGroup;
    Row: typeof ComboboxPrimitiveRow;
    Search: typeof ComboboxPrimitiveSearch;
    Empty: typeof ComboboxPrimitiveEmpty;
    Status: typeof ComboboxPrimitiveStatus;
    GroupLabel: typeof ComboboxPrimitiveGroupLabel;
    Separator: typeof ComboboxPrimitiveSeparator;
    Value: typeof ComboboxPrimitiveValue;
    Clear: typeof ComboboxPrimitiveClear;
}

const ComboboxPrimitive = ComboboxPrimitiveBase as ComboboxPrimitiveComponent;

ComboboxPrimitive.Root = ComboboxPrimitiveRoot;
ComboboxPrimitive.Content = ComboboxPrimitiveContent;
ComboboxPrimitive.Portal = ComboboxPrimitivePortal;
ComboboxPrimitive.Item = ComboboxPrimitiveItem;
ComboboxPrimitive.Trigger = ComboboxPrimitiveTrigger;
ComboboxPrimitive.Group = ComboboxPrimitiveGroup;
ComboboxPrimitive.Row = ComboboxPrimitiveRow;
ComboboxPrimitive.Search = ComboboxPrimitiveSearch;
ComboboxPrimitive.Empty = ComboboxPrimitiveEmpty;
ComboboxPrimitive.Status = ComboboxPrimitiveStatus;
ComboboxPrimitive.GroupLabel = ComboboxPrimitiveGroupLabel;
ComboboxPrimitive.Separator = ComboboxPrimitiveSeparator;
ComboboxPrimitive.Value = ComboboxPrimitiveValue;
ComboboxPrimitive.Clear = ComboboxPrimitiveClear;

export default ComboboxPrimitive;
