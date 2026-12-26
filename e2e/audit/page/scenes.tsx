import React from 'react';
import Accordion from '~/components/ui/Accordion/Accordion';
import Combobox from '~/components/ui/Combobox/Combobox';
import Command from '~/components/ui/Command/Command';
import ContextMenu from '~/components/ui/ContextMenu/ContextMenu';
import Dialog from '~/components/ui/Dialog/Dialog';
import DropdownMenu from '~/components/ui/DropdownMenu/DropdownMenu';
import Popover from '~/components/ui/Popover/Popover';
import Select from '~/components/ui/Select/Select';
import Tabs from '~/components/ui/Tabs/Tabs';
import Toast from '~/components/ui/Toast/Toast';
import ToggleGroup from '~/components/ui/ToggleGroup/ToggleGroup';
import Tooltip from '~/components/ui/Tooltip/Tooltip';
import type { RootProps } from './fixtures';
import { log, logged } from './harness';

const words = ['one', 'two', 'three'];

/** A group whose items can be removed, disabled, added and reordered while it is in use. */
const ChangingGroup = () => {
    const [items, setItems] = React.useState(words);
    const [off, setOff] = React.useState<string[]>([]);
    return (
        <>
            <ToggleGroup.Root aria-label="View">
                {items.map((word) => <ToggleGroup.Item key={word} value={word} disabled={off.includes(word)} data-testid={`item-${word}`}>{word}</ToggleGroup.Item>)}
            </ToggleGroup.Root>
            <button data-testid="remove" onClick={() => setItems((current) => current.slice(1))}>Remove first</button>
            <button data-testid="disable" onClick={() => setOff(['one'])}>Disable first</button>
            <button data-testid="reverse" onClick={() => setItems((current) => [...current].reverse())}>Reverse</button>
        </>
    );
};

/** Results that arrive after the others and render above them. */
const GrowingCommand = () => {
    const [items, setItems] = React.useState(['Banana', 'Cherry']);
    return (
        <>
            <Command label="Commands">
                <Command.Input data-testid="input" />
                <Command.List>{items.map((word) => <Command.Item key={word} value={word} onSelect={logged('select')}>{word}</Command.Item>)}</Command.List>
            </Command>
            <button data-testid="grow" onClick={() => setItems(['Apple', 'Banana', 'Cherry'])}>Add</button>
        </>
    );
};

const ToastWithAction = () => {
    const manager = Toast.useToastManager();
    return (
        <>
            <button data-testid="add" onClick={() => manager.add({ title: 'Deleted', duration: 60000, actionProps: { children: 'Undo', onClick: () => log('undo') } } as any)}>Add</button>
            <Toast.Portal>
                <Toast.Viewport>
                    {manager.toasts.map((toast: any) => <Toast.Root key={toast.id} toast={toast}><Toast.Content><Toast.Title>{toast.title}</Toast.Title><Toast.Action /></Toast.Content></Toast.Root>)}
                </Toast.Viewport>
            </Toast.Portal>
        </>
    );
};

/** Pages for one particular bug or combination, next to the one-per-component `fixtures`. */
export const scenes: Record<string, (props: RootProps) => React.ReactElement> = {
    ChangingGroup: () => <ChangingGroup />,
    GrowingCommand: () => <GrowingCommand />,
    ToastWithAction: () => <Toast.Provider><ToastWithAction /></Toast.Provider>,
    ContextMenuArea: () => (
        <ContextMenu.Root onOpenChange={logged('open')}>
            <ContextMenu.Trigger data-testid="trigger">
                <a data-testid="inner-link" href="#inner">a link</a> <input data-testid="inner-input" aria-label="Inner" /> <input data-testid="inner-check" type="checkbox" aria-label="Inner check" />
            </ContextMenu.Trigger>
            <ContextMenu.Portal><ContextMenu.Content data-testid="content"><ContextMenu.Item label="Copy">Copy</ContextMenu.Item></ContextMenu.Content></ContextMenu.Portal>
        </ContextMenu.Root>
    ),
    // The scrolling-overlay layout: the content sits inside the overlay.
    ContentInOverlay: () => (
        <Dialog.Root defaultOpen onOpenChange={logged('open')}>
            <Dialog.Portal>
                <Dialog.Overlay className="overlay">
                    <Dialog.Content data-testid="content" className="modal"><Dialog.Title>Title</Dialog.Title><Dialog.Description>Words to select</Dialog.Description><button data-testid="inside">Inside</button></Dialog.Content>
                </Dialog.Overlay>
            </Dialog.Portal>
        </Dialog.Root>
    ),
    // Refuses to close: `cancel()` must be asked once per press.
    StubbornDialog: () => (
        <Dialog.Root defaultOpen onOpenChange={(open, details) => { log(`open:${open}:${details.reason}`); details.cancel(); }}>
            <Dialog.Portal><Dialog.Overlay className="overlay" /><Dialog.Content data-testid="content" className="modal"><Dialog.Title>Title</Dialog.Title><Dialog.Description>Stays</Dialog.Description><Dialog.Close data-testid="close" onClick={(event) => event.preventDefault()}>Close</Dialog.Close></Dialog.Content></Dialog.Portal>
        </Dialog.Root>
    ),
    // Items with their own `style`, as a virtualised list gives them.
    StyledItems: () => (
        <Combobox.Root>
            <Combobox.Trigger data-testid="trigger" aria-label="Fruit"><Combobox.Value placeholder="Pick" /></Combobox.Trigger>
            <Combobox.Portal><Combobox.Content><Combobox.Search aria-label="Search" />{['Apple', 'Banana'].map((word) => <Combobox.Item key={word} value={word} style={{ display: 'flex' }}>{word}</Combobox.Item>)}</Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    ),
    // An accordion whose open item can't be closed must leave Escape to the dialog.
    FixedAccordion: () => <Accordion.Root type="single" defaultValue="a"><Accordion.Item value="a"><Accordion.Header><Accordion.Trigger data-testid="trigger">A</Accordion.Trigger></Accordion.Header><Accordion.Content>Body</Accordion.Content></Accordion.Item></Accordion.Root>,
    TabInTabs: () => (
        <Tabs.Root defaultValue="outer">
            <Tabs.List aria-label="Outer"><Tabs.Trigger value="outer">Outer</Tabs.Trigger><Tabs.Trigger value="other">Other</Tabs.Trigger></Tabs.List>
            <Tabs.Content value="outer">
                <Tabs.Root defaultValue="a"><Tabs.List aria-label="Inner"><Tabs.Trigger value="a" data-testid="inner-a">A</Tabs.Trigger><Tabs.Trigger value="b" data-testid="inner-b">B</Tabs.Trigger></Tabs.List><Tabs.Content value="b">Inner b</Tabs.Content></Tabs.Root>
            </Tabs.Content>
        </Tabs.Root>
    ),
    // Every popup in one Dialog, with the menu's trigger as its last tab stop.
    PopupsInDialog: () => (
        <Dialog.Root onOpenChange={logged('host')}>
            <Dialog.Trigger data-testid="host-trigger">Host</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="overlay" />
                <Dialog.Content data-testid="host" className="modal">
                    <Dialog.Title>Host</Dialog.Title><Dialog.Description>Popups</Dialog.Description>
                    <Tooltip.Root><Tooltip.Trigger data-testid="tooltip">Tip</Tooltip.Trigger><Tooltip.Content data-testid="tooltip-content">Words</Tooltip.Content></Tooltip.Root>
                    <Popover.Root><Popover.Trigger data-testid="popover">Pop</Popover.Trigger><Popover.Portal><Popover.Content data-testid="popover-content" aria-label="P"><button>In popover</button></Popover.Content></Popover.Portal></Popover.Root>
                    <Select.Root><Select.Trigger data-testid="select" aria-label="S"><Select.Value placeholder="Pick" /></Select.Trigger><Select.Portal><Select.Content data-testid="select-content"><Select.Item value="a">A</Select.Item></Select.Content></Select.Portal></Select.Root>
                    <DropdownMenu.Root onOpenChange={logged('first')}><DropdownMenu.Trigger data-testid="first-menu">M1</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content data-testid="first-menu-content"><DropdownMenu.Item label="X">X</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>
                    <DropdownMenu.Root onOpenChange={logged('second')}><DropdownMenu.Trigger data-testid="menu">M2</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content data-testid="menu-content"><DropdownMenu.Item label="Y" data-testid="menu-item">Y</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
};
