"use client"

import { useState } from "react"
import Toggle from "@radui/ui/Toggle"

// An icon-only toggle needs an aria-label. Keep the label the same in both
// states: aria-pressed already announces whether it is on.
const ToggleExample = () => {
    const [bold, setBold] = useState(false)

    return (
        <Toggle aria-label="Bold" pressed={bold} onPressedChange={setBold}>
            <span aria-hidden="true">B</span>
        </Toggle>
    )
}

export default ToggleExample
