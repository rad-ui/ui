'use client';
import { useState } from 'react';
import { FloatingTree, useFloatingParentNodeId, useFloatingTree } from '@floating-ui/react';
import { Dialog as RootDialog, Tooltip } from '@radui/ui';
import Accordion from '@radui/ui/Accordion';
import Combobox from '@radui/ui/Combobox';
import Dialog from '@radui/ui/Dialog';
import Menu from '@radui/ui/Menu';
import Select from '@radui/ui/Select';
import Tabs from '@radui/ui/Tabs';

/** Reads the app's own Floating UI, to show that Rad UI and the app share one copy. */
function TreeProbe() {
    const tree = useFloatingTree();
    const parent = useFloatingParentNodeId();
    return <output data-probe>{tree ? 'tree' : 'none'}:{parent ?? 'root'}</output>;
}

export default function Demo() {
    const [value, setValue] = useState('banana');
    return (
        <main>
            {/* Root from the main entry, parts from the subpath: fails if a context exists twice. */}
            <RootDialog.Root>
                <Dialog.Trigger>Open dialog</Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay />
                    <Dialog.Content>
                        <Dialog.Title>Edit profile</Dialog.Title>
                        <Dialog.Description>Change your name.</Dialog.Description>
                        <Dialog.Close>Done</Dialog.Close>
                        <TreeProbe />
                    </Dialog.Content>
                </Dialog.Portal>
            </RootDialog.Root>
            <Menu.Root>
                <Menu.Trigger>Open menu</Menu.Trigger>
                <Menu.Portal>
                    <Menu.Content>
                        <Menu.Item label="Copy">Copy</Menu.Item>
                        <Menu.Item label="Paste">Paste</Menu.Item>
                    </Menu.Content>
                </Menu.Portal>
            </Menu.Root>
            <Select.Root value={value} onValueChange={(next) => setValue(next as string)}>
                <Select.Trigger aria-label="Fruit"><Select.Value placeholder="Pick a fruit" /></Select.Trigger>
                <Select.Portal>
                    <Select.Content>
                        <Select.Item value="apple"><Select.ItemText>Apple</Select.ItemText></Select.Item>
                        <Select.Item value="banana"><Select.ItemText>Banana</Select.ItemText></Select.Item>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
            <FloatingTree>
                <Tooltip.Provider openDelay={0}>
                    <Tooltip.Root>
                        <Tooltip.Trigger>Save</Tooltip.Trigger>
                        <Tooltip.Content>Saves the file</Tooltip.Content>
                    </Tooltip.Root>
                </Tooltip.Provider>
            </FloatingTree>
            <Tabs.Root defaultValue="one">
                <Tabs.List aria-label="Sections"><Tabs.Trigger value="one">One</Tabs.Trigger><Tabs.Trigger value="two">Two</Tabs.Trigger></Tabs.List>
                <Tabs.Content value="one">First panel</Tabs.Content>
                <Tabs.Content value="two">Second panel</Tabs.Content>
            </Tabs.Root>
            <Accordion.Root type="single" collapsible>
                <Accordion.Item value="a">
                    <Accordion.Header><Accordion.Trigger>Details</Accordion.Trigger></Accordion.Header>
                    <Accordion.Content>Accordion body</Accordion.Content>
                </Accordion.Item>
            </Accordion.Root>
            <Combobox.Root>
                <Combobox.Trigger>Open combobox</Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        <Combobox.Search aria-label="Search" />
                        <Combobox.Item value="kiwi">Kiwi</Combobox.Item>
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
        </main>
    );
}
