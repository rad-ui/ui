"use client"

import Tabs from "@radui/ui/Tabs"

const tabs = ["Account", "Billing", "Team"]

export default function Settings() {
    return (
        <Tabs.Root defaultValue="Account">
            <Tabs.List aria-label="Settings">
                {tabs.map((tab) => <Tabs.Trigger key={tab} value={tab}>{tab}</Tabs.Trigger>)}
            </Tabs.List>
            {tabs.map((tab) => <Tabs.Content key={tab} value={tab}>{tab} settings</Tabs.Content>)}
        </Tabs.Root>
    )
}
