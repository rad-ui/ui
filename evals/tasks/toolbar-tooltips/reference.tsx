"use client"

import Button from "@radui/ui/Button"
import Tooltip from "@radui/ui/Tooltip"

const actions = [{ name: "Edit", icon: "✎" }, { name: "Remove", icon: "🗑" }]

export default function Actions() {
    return (
        <div>
            {actions.map(({ name, icon }) => (
                <Tooltip.Root key={name}>
                    <Tooltip.Trigger asChild>
                        <Button aria-label={name}><span aria-hidden="true">{icon}</span></Button>
                    </Tooltip.Trigger>
                    <Tooltip.Content>{name}</Tooltip.Content>
                </Tooltip.Root>
            ))}
        </div>
    )
}
