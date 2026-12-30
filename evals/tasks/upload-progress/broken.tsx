// fails: axe (the bar has no name)
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Progress from "@radui/ui/Progress"

export default function Upload() {
    const [value, setValue] = useState(25)

    return (
        <div>
            <Progress.Root value={value}>
                <Progress.Indicator />
            </Progress.Root>
            <p>{value === 100 ? "Done" : `${value}%`}</p>
            <Button disabled={value === 100} onClick={() => setValue(value + 25)}>Continue</Button>
        </div>
    )
}
