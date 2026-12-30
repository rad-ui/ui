import { ContextMenu, Menubar } from 'radix-ui';

export const App = () => (
    <>
        <ContextMenu.Root>
            <ContextMenu.Trigger>Area</ContextMenu.Trigger>
            <ContextMenu.Portal>
                <ContextMenu.Content sticky="always"><ContextMenu.Item>Copy</ContextMenu.Item></ContextMenu.Content>
            </ContextMenu.Portal>
        </ContextMenu.Root>
        <Menubar.Root defaultValue="file">
            <Menubar.Menu value="file">
                <Menubar.Trigger>File</Menubar.Trigger>
                <Menubar.Content sideOffset={4}><Menubar.Item>New</Menubar.Item></Menubar.Content>
            </Menubar.Menu>
        </Menubar.Root>
    </>
);
