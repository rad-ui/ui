import { createContext } from 'react';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

export type ToolbarToggleGroupType = 'single' | 'multiple';

export type ToolbarToggleGroupContextType = {
  type: ToolbarToggleGroupType;
  value: any[];
  setValue: (value: any[], details?: ValueChangeDetails) => void;
  rootClass: string;
  disabled: boolean;
} | null;

const ToolbarToggleGroupContext = createContext<ToolbarToggleGroupContextType>(null);

export default ToolbarToggleGroupContext;
