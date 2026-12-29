import type React from 'react';

/** Off screen but still read by screen readers, and focusable. Its parent needs `position: relative` to keep it in place. */
export const visuallyHiddenStyle: React.CSSProperties = {
    position: 'absolute',
    width: 1,
    height: 1,
    margin: -1,
    padding: 0,
    border: 0,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap'
};
