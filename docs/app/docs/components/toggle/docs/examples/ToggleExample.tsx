"use client"

import { useState } from "react"
import { ArrowUp } from "lucide-react"
import Toggle from "@radui/ui/Toggle"

const ToggleExample = () => {
    const [pressed, setPressed] = useState(false)

    return (
        <Toggle aria-label="Sort ascending" pressed={pressed} onPressedChange={setPressed}>
            <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
        </Toggle>
    )
}

export default ToggleExample
