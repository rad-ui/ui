import React from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type Combobox from '../Combobox';

type ListParts = Pick<typeof Combobox, 'Item' | 'useFilteredItems' | 'useScrollToHighlighted'>;

/** The rows in view of a `virtualized` Combobox, Select or Autocomplete, with TanStack Virtual. */
export const VirtualRows = ({ parts, height = 260, rowHeight = 32 }: { parts: ListParts; height?: number; rowHeight?: number }) => {
    const items = parts.useFilteredItems<string>();
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => scrollRef.current,
        estimateSize: () => rowHeight
    });
    parts.useScrollToHighlighted((index) => virtualizer.scrollToIndex(index));

    if (!items.length) return null;
    return (
        <div ref={scrollRef} data-testid="virtual-scroller" style={{ height: Math.min(height, items.length * rowHeight), overflowY: 'auto' }}>
            <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
                {virtualizer.getVirtualItems().map((row) => (
                    <parts.Item
                        key={items[row.index]}
                        value={items[row.index]}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: rowHeight, boxSizing: 'border-box', transform: `translateY(${row.start}px)` }}
                    >
                        {items[row.index]}
                    </parts.Item>
                ))}
            </div>
        </div>
    );
};

export const LONG_LIST = Array.from({ length: 10_000 }, (_, index) => `Option ${index}`);
