import React from 'react';
import type { RootProps } from './fixtures';

/** Pages for one particular bug or combination, next to the one-per-component `fixtures`. */
export const scenes: Record<string, (props: RootProps) => React.ReactElement> = {};
