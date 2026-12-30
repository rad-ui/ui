// fails: types (the prop is swipeDirection, not the direction of other drawers)
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Checkbox from "@radui/ui/Checkbox"
import Drawer from "@radui/ui/Drawer"

export default function Filters() {
    const [checked, setChecked] = useState(false)
    const [applied, setApplied] = useState(false)

    return (
        <div>
            <Drawer.Root direction="right">
                <Drawer.Trigger asChild>
                    <Button>Filters</Button>
                </Drawer.Trigger>
                <Drawer.Portal>
                    <Drawer.Overlay />
                    <Drawer.Content>
                        <Drawer.Title>Filters</Drawer.Title>
                        <div>
                            <Checkbox.Root id="stock" checked={checked} onCheckedChange={(value) => setChecked(value === true)}>
                                <Checkbox.Indicator />
                            </Checkbox.Root>
                            <label htmlFor="stock">In stock</label>
                        </div>
                        <Drawer.Close asChild>
                            <Button onClick={() => setApplied(checked)}>Apply</Button>
                        </Drawer.Close>
                    </Drawer.Content>
                </Drawer.Portal>
            </Drawer.Root>
            <p>{applied ? "In stock only" : "All items"}</p>
        </div>
    )
}
