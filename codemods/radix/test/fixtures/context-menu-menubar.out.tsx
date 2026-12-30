import * as ContextMenu from '@radui/ui/ContextMenu';
import * as Menubar from '@radui/ui/Menubar';

export const App = () => (
    <>
        <ContextMenu.Root wrapper={false} modal>
            <ContextMenu.Trigger>Area</ContextMenu.Trigger>
            <ContextMenu.Portal>
                <ContextMenu.Content side="right" align="start" sideOffset={2} sticky><ContextMenu.Item style={{ width: "100%", textAlign: "start" }}>Copy</ContextMenu.Item></ContextMenu.Content>
            </ContextMenu.Portal>
        </ContextMenu.Root>
        <Menubar.Root /* TODO(rad-ui): set `defaultOpen` on the Menu in Rad UI. Was: defaultValue="file" */>
            <Menubar.Menu wrapper={false}>
                <Menubar.Trigger>File</Menubar.Trigger>
                <Menubar.Content align="start" sideOffset={4}><Menubar.Item style={{ width: "100%", textAlign: "start" }}>New</Menubar.Item></Menubar.Content>
            </Menubar.Menu>
        </Menubar.Root>
    </>
);
