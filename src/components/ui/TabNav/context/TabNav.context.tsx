import { ValueChangeDetails } from '~/core/utils/changeDetails';
import { createContext } from 'react';

interface TabNavContextType {
  rootClass: string;
  tabValue: string;
  handleTabChange: (value: string, details?: ValueChangeDetails) => void;
}

const TabNavContext = createContext<TabNavContextType>({
    rootClass: '',
    tabValue: '',
    handleTabChange: () => {}
});

export default TabNavContext;
