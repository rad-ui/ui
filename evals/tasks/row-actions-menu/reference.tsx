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
                        <DropdownMenu.Item onClick={() => setLast("Duplicate")}>Duplicate</DropdownMenu.Item>
                        <DropdownMenu.Item disabled onClick={() => setLast("Archive")}>Archive</DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
            {last && <p>Last action: {last}</p>}
        </div>
    )
}
