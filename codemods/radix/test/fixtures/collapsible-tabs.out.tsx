import * as Collapsible from '@radui/ui/Collapsible';
import { Content as TabsContent, List as TabsList, Root as Tabs, Trigger as TabsTrigger } from '@radui/ui/Tabs';

export const Panel = ({ onTab }: { onTab: (tab: string) => void }) => (
    <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>More</Collapsible.Trigger>
        <Collapsible.Content>
            <Tabs defaultValue="a" onValueChange={onTab} activationMode="manual">
                <TabsList /* TODO(rad-ui): `loop` is a prop of the Root in Rad UI. Was: loop={false} */><TabsTrigger value="a">A</TabsTrigger></TabsList>
                <TabsList><TabsTrigger value="b">B</TabsTrigger></TabsList>
                <TabsContent value="a">A</TabsContent>
            </Tabs>
        </Collapsible.Content>
    </Collapsible.Root>
);
