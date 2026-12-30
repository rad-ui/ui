// fails: behaviour (the default type allows one at a time)
"use client"

import { useState } from "react"
import ToggleGroup from "@radui/ui/ToggleGroup"

const formats = ["Bold", "Italic", "Underline"]

export default function TextFormat() {
    const [active, setActive] = useState<string[]>([])

    return (
        <div>
            <ToggleGroup.Root aria-label="Text format" value={active} onValueChange={setActive}>
                {formats.map((format) => (
                    <ToggleGroup.Item key={format} value={format} aria-label={format}>{format[0]}</ToggleGroup.Item>
                ))}
            </ToggleGroup.Root>
            <p>Active: {formats.filter((format) => active.includes(format)).join(", ") || "none"}</p>
        </div>
    )
}
