// fails: behaviour (without classNamespace the stylesheet matches nothing)
"use client"

import { useState } from "react"
import "@radui/ui/themes/default.css"
import Button from "@radui/ui/Button"
import Theme from "@radui/ui/Theme"

export default function App() {
    const [started, setStarted] = useState(false)

    return (
        <Theme appearance="light">
            <main>
                <h1>Welcome</h1>
                <Button onClick={() => setStarted(true)}>Get started</Button>
                {started && <p>Let's go</p>}
            </main>
        </Theme>
    )
}
