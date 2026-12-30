// fails: behaviour (the trigger is a span, which the keyboard never reaches)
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
                        <span role="img" aria-label={name}>{icon}</span>
                    </Tooltip.Trigger>
                    <Tooltip.Content>{name}</Tooltip.Content>
                </Tooltip.Root>
            ))}
        </div>
    )
}
