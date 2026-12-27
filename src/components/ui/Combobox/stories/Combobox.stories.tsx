import React from 'react';
import Combobox from '../Combobox';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';
import { VirtualRows, LONG_LIST } from './VirtualRows';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
export default {
    title: 'Components/Combobox',
    component: Combobox
} as any;

export const Basic = () => {
    return (
        <SandboxEditor>
            <Combobox.Root>
                <Combobox.Trigger>
                    Select an option
                </Combobox.Trigger>
                <Combobox.Content>
                    <Combobox.Search />
                    <Combobox.Group>
                        <Combobox.Item value="g1option 1">g1Option 1</Combobox.Item>
                        <Combobox.Item value="g1option 2">g1Option 2</Combobox.Item>
                        <Combobox.Item value="g1option 3">g1Option 3</Combobox.Item>
                    </Combobox.Group>

                    <Combobox.Group>
                        <Combobox.Item value="g2option 1">g2Option 1</Combobox.Item>
                        <Combobox.Item value="g2option 2">g2Option 2</Combobox.Item>
                        <Combobox.Item value="g2option 3">g2Option 3</Combobox.Item>
                    </Combobox.Group>
                </Combobox.Content>
            </Combobox.Root>
        </SandboxEditor>
    );
};

export const ScrollCollisionVisualTest = () => {
    const [container, setContainer] = React.useState<HTMLDivElement | null>(null);

    return (
        <SandboxEditor className="min-h-[620px]">
            <div
                ref={setContainer}
                className="relative h-[360px] w-[420px] overflow-y-auto border border-[var(--rad-ui-border-default)] p-6"
            >
                <div className="h-[280px]" />
                <Combobox.Root collisionBoundary={container}>
                    <Combobox.Trigger>
                        Scroll test
                    </Combobox.Trigger>
                    <Combobox.Portal container={container}>
                        <Combobox.Content>
                            <Combobox.Search />
                            <Combobox.Group>
                                <Combobox.Item value="alpha">Alpha</Combobox.Item>
                                <Combobox.Item value="bravo">Bravo</Combobox.Item>
                                <Combobox.Item value="charlie">Charlie</Combobox.Item>
                                <Combobox.Item value="delta">Delta</Combobox.Item>
                                <Combobox.Item value="echo">Echo</Combobox.Item>
                                <Combobox.Item value="foxtrot">Foxtrot</Combobox.Item>
                                <Combobox.Item value="golf">Golf</Combobox.Item>
                                <Combobox.Item value="hotel">Hotel</Combobox.Item>
                            </Combobox.Group>
                        </Combobox.Content>
                    </Combobox.Portal>
                </Combobox.Root>
                <div className="h-[520px]" />
            </div>
        </SandboxEditor>
    );
};

export const Multiple = () => {
    const [value, setValue] = React.useState<string[]>(['ts']);
    return (
        <SandboxEditor>
            <Combobox.Root multiple value={value} onValueChange={setValue}>
                <Combobox.Trigger>Languages</Combobox.Trigger>
                <Combobox.Chips />
                <Combobox.Content>
                    <Combobox.Search aria-label="Search languages" />
                    <Combobox.Item value="ts">TypeScript<Combobox.Indicator /></Combobox.Item>
                    <Combobox.Item value="go">Go<Combobox.Indicator /></Combobox.Item>
                    <Combobox.Item value="rs">Rust<Combobox.Indicator /></Combobox.Item>
                    <Combobox.Item value="py">Python<Combobox.Indicator /></Combobox.Item>
                </Combobox.Content>
            </Combobox.Root>
        </SandboxEditor>
    );
};

export const Virtualized = () => {
    const [value, setValue] = React.useState('Option 7000');
    return (
        <SandboxEditor>
            <Combobox.Root virtualized items={LONG_LIST} value={value} onValueChange={setValue} name="option">
                <Combobox.Trigger aria-label="Option"><Combobox.Value placeholder="Pick one of 10,000" /></Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        <Combobox.Search aria-label="Search options" />
                        <VirtualRows parts={Combobox} />
                        <Combobox.Empty>No option matches</Combobox.Empty>
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
        </SandboxEditor>
    );
};

export const Inline = () => (
    <SandboxEditor>
        <Combobox.Root inline>
            <Combobox.Search aria-label="Search languages" placeholder="Search languages" />
            <Combobox.Content aria-label="Languages">
                {['Go', 'JavaScript', 'Python', 'Rust', 'TypeScript'].map((name) => (
                    <Combobox.Item key={name} value={name}>{name}<Combobox.ItemIndicator>✓</Combobox.ItemIndicator></Combobox.Item>
                ))}
            </Combobox.Content>
        </Combobox.Root>
    </SandboxEditor>
);

export const InlineWithoutSearch = () => (
    <SandboxEditor>
        <Combobox.Root inline multiple defaultValue={['Go']}>
            <Combobox.Content aria-label="Languages">
                {['Go', 'JavaScript', 'Python', 'Rust', 'TypeScript'].map((name) => (
                    <Combobox.Item key={name} value={name}>{name}<Combobox.ItemIndicator>✓</Combobox.ItemIndicator></Combobox.Item>
                ))}
            </Combobox.Content>
        </Combobox.Root>
    </SandboxEditor>
);

const EMOJI = [
    ['😀 grin', '😂 joy', '😍 love', '😎 cool'],
    ['🐶 dog', '🐱 cat', '🦊 fox', '🐼 panda'],
    ['🍎 apple', '🍌 banana', '🍒 cherry']
];

const EmojiGrid = ({ dir }: { dir?: 'ltr' | 'rtl' }) => (
    <SandboxEditor>
        <Combobox.Root grid dir={dir}>
            <Combobox.Trigger aria-label="Emoji"><Combobox.Value placeholder="Pick an emoji" /></Combobox.Trigger>
            <Combobox.Portal>
                <Combobox.Content>
                    <Combobox.Search aria-label="Search emoji" />
                    {EMOJI.map((row) => (
                        <Combobox.Row key={row[0]}>
                            {row.map((entry) => (
                                <Combobox.Item key={entry} value={entry} label={entry} aria-label={entry.split(' ')[1]}>{entry.split(' ')[0]}</Combobox.Item>
                            ))}
                        </Combobox.Row>
                    ))}
                    <Combobox.Empty>No emoji</Combobox.Empty>
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    </SandboxEditor>
);
export const Grid = () => <EmojiGrid />;
export const GridRtl = () => <EmojiGrid dir="rtl" />;

export const ChipParts = () => (
    <SandboxEditor>
        <Combobox.Root multiple defaultValue={['TypeScript', 'Go']}>
            <Combobox.Trigger aria-label="Languages">Languages</Combobox.Trigger>
            <Combobox.Chips>
                {(chip) => (
                    <Combobox.Chip>
                        <strong>{chip.label}</strong>
                        <Combobox.ChipRemove />
                    </Combobox.Chip>
                )}
            </Combobox.Chips>
            <Combobox.Portal>
                <Combobox.Content>
                    {['TypeScript', 'Go', 'Rust', 'Python'].map((name) => <Combobox.Item key={name} value={name}>{name}</Combobox.Item>)}
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    </SandboxEditor>
);
