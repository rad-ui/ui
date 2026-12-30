import Tabs from "@radui/ui/Tabs";

export default () => {
    return (
        <Tabs.Root defaultValue="account">
            <Tabs.List>
                <Tabs.Trigger value="account">Account</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="account">Account settings</Tabs.Content>
        </Tabs.Root>
    )
}