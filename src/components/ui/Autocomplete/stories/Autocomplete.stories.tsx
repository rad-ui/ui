import React from 'react';
import Autocomplete from '../Autocomplete';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';
import { VirtualRows, LONG_LIST } from '../../Combobox/stories/VirtualRows';

export default {
    title: 'Components/Autocomplete',
    component: Autocomplete
} as any;

const CITIES = ['Amsterdam', 'Athens', 'Bangalore', 'Barcelona', 'Berlin', 'Hyderabad', 'Lisbon', 'London', 'Mumbai', 'Paris'];

export const Basic = () => {
    const [value, setValue] = React.useState('');
    return (
        <SandboxEditor>
            <Autocomplete.Root value={value} onValueChange={setValue}>
                <Autocomplete.Input aria-label="City" placeholder="Search cities" />
                <Autocomplete.Portal>
                    <Autocomplete.Content>
                        {CITIES.map((city) => <Autocomplete.Item key={city} value={city}>{city}</Autocomplete.Item>)}
                    </Autocomplete.Content>
                </Autocomplete.Portal>
            </Autocomplete.Root>
            <p className="mt-4 text-sm">Value: {value || '—'}</p>
        </SandboxEditor>
    );
};

export const WithClear = () => (
    <SandboxEditor>
        <Autocomplete.Root defaultValue="Lisbon">
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Autocomplete.Input aria-label="City" placeholder="Search cities" />
                <Autocomplete.Clear />
            </div>
            <Autocomplete.Portal>
                <Autocomplete.Content>
                    {CITIES.map((city) => <Autocomplete.Item key={city} value={city}>{city}</Autocomplete.Item>)}
                </Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    </SandboxEditor>
);

export const Virtualized = () => (
    <SandboxEditor>
        <Autocomplete.Root virtualized items={LONG_LIST} openOnInputClick>
            <Autocomplete.Input aria-label="Option" placeholder="Type to search 10,000" />
            <Autocomplete.Portal>
                <Autocomplete.Content>
                    <VirtualRows parts={Autocomplete} />
                    <Autocomplete.Empty>No option matches</Autocomplete.Empty>
                </Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    </SandboxEditor>
);
