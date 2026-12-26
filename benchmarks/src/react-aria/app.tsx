import Accordion from './accordion';
import Checkbox from './checkbox';
import Dialog from './dialog';
import Menu from './menu';
import Select from './select';
import Switch from './switch';
import Tabs from './tabs';
import Tooltip from './tooltip';

/** A settings-style page that uses eight components at once. */
export default function App() {
    return (
        <main>
            <h1>Settings</h1>
            <Tabs />
            <Accordion />
            <Select />
            <Checkbox />
            <Switch />
            <Tooltip />
            <Menu />
            <Dialog />
        </main>
    );
}
