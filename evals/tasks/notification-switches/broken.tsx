// fails: axe (plain text next to a switch does not name it)
"use client"

import { useState } from "react"
import Switch from "@radui/ui/Switch"

export default function Notifications() {
    const [email, setEmail] = useState(true)
    const [push, setPush] = useState(false)

    return (
        <div>
            <div>
                <Switch.Root id="email" checked={email} onCheckedChange={setEmail}>
                    <Switch.Thumb />
                </Switch.Root>
                <span>Email updates</span>
            </div>
            <div>
                <Switch.Root id="push" checked={push} onCheckedChange={setPush}>
                    <Switch.Thumb />
                </Switch.Root>
                <span>Push updates</span>
            </div>
            <p>{Number(email) + Number(push)} of 2 on</p>
        </div>
    )
}
