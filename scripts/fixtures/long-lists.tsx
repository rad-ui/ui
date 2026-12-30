import React from 'react';
import { createRoot } from 'react-dom/client';
import Combobox from '~/components/ui/Combobox/Combobox';
import Select from '~/components/ui/Select/Select';
import Autocomplete from '~/components/ui/Autocomplete/Autocomplete';
import { VirtualRows } from '~/components/ui/Combobox/stories/VirtualRows';

// Page for scripts/measure-long-lists.mjs: ?count=10000&virtualized=1&list=combobox

const params = new URLSearchParams(window.location.search);
const items = Array.from({ length: Number(params.get('count') ?? 10_000) }, (_, index) => `Option ${index}`);
const virtualized = params.get('virtualized') === '1';
const list = params.get('list') ?? 'combobox';

const rowsFor = (parts: Pick<typeof Combobox, 'Item' | 'useFilteredItems' | 'useScrollToHighlighted'>) => (virtualized
    ? <VirtualRows parts={parts} />
    : items.map((item) => <parts.Item key={item} value={item}>{item}</parts.Item>));
const rootProps = virtualized ? { virtualized, items } : {};
const contentStyle = { minWidth: 200, maxHeight: 320, overflow: 'auto', background: 'white' };

const lists: Record<string, () => React.ReactElement> = {
    combobox: () => (
        <Combobox.Root {...rootProps}>
            <Combobox.Trigger data-testid="open">Pick</Combobox.Trigger>
            <Combobox.Portal><Combobox.Content style={contentStyle}>
                <Combobox.Search aria-label="Search" />
                {rowsFor(Combobox)}
            </Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    ),
    select: () => (
        <Select.Root {...rootProps}>
            <Select.Trigger data-testid="open">Pick</Select.Trigger>
            <Select.Portal><Select.Content style={contentStyle}>{rowsFor(Select)}</Select.Content></Select.Portal>
        </Select.Root>
    ),
    autocomplete: () => (
        <Autocomplete.Root {...rootProps} openOnInputClick>
            <Autocomplete.Input data-testid="open" aria-label="Search" />
            <Autocomplete.Portal><Autocomplete.Content style={contentStyle}>{rowsFor(Autocomplete)}</Autocomplete.Content></Autocomplete.Portal>
        </Autocomplete.Root>
    )
};

const renderList = Object.prototype.hasOwnProperty.call(lists, list) ? lists[list] : undefined;
if (typeof renderList !== 'function') throw new Error(`No list called ${list}`);
createRoot(document.getElementById('root') as HTMLElement).render(renderList());
