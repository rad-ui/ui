import * as Collapsible from '@radix-ui/react-collapsible';
import { Content as TabsContent, List as TabsList, Root as Tabs, Trigger as TabsTrigger } from '@radix-ui/react-tabs';

export const Panel = ({ onTab }: { onTab: (tab: string) => void }) => (
    <Collapsible.Root defaultOpen>
        <Collapsible.Trigger>More</Collapsible.Trigger>
        <Collapsible.Content>
            <Tabs defaultValue="a" onValueChange={onTab} activationMode="manual">
                <TabsList loop={false}><TabsTrigger value="a">A</TabsTrigger></TabsList>
                <TabsList loop><TabsTrigger value="b">B</TabsTrigger></TabsList>
                <TabsContent value="a">A</TabsContent>
            </Tabs>
        </Collapsible.Content>
    </Collapsible.Root>
);
