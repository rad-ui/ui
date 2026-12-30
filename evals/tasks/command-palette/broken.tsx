// fails: behaviour (onClick only covers the mouse; Enter runs onSelect)
"use client"

import { useState } from "react"
import Command from "@radui/ui/Command"

const commands = ["New file", "Open project", "Settings"]

export default function Palette() {
    const [ran, setRan] = useState("")

    return (
        <div>
            <Command.Root label="Commands">
                <Command.Input placeholder="Search commands" />
                <Command.List>
                    <Command.Empty>Nothing found</Command.Empty>
                    {commands.map((command) => (
                        <Command.Item key={command} value={command} onClick={() => setRan(command)}>{command}</Command.Item>
                    ))}
                </Command.List>
            </Command.Root>
            {ran && <p>Ran {ran}</p>}
        </div>
    )
}
