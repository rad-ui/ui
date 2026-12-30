// fails: renders (a button inside an item, which is a button already)
"use client"

import { useState } from "react"
import DropdownMenu from "@radui/ui/DropdownMenu"

export default function RowActions() {
    const [last, setLast] = useState("")

    return (
        <div>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger>Row actions</DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content>
                        <DropdownMenu.Item onClick={() => setLast("Rename")}>Rename</DropdownMenu.Item>
                        <DropdownMenu.Item><button onClick={() => setLast("Duplicate")}>Duplicate</button></DropdownMenu.Item>
                        <DropdownMenu.Item disabled onClick={() => setLast("Archive")}>Archive</DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
            {last && <p>Last action: {last}</p>}
        </div>
    )
}
