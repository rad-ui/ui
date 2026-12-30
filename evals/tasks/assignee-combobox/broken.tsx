// fails: behaviour (onSelect is the DOM event, so the choice is never stored)
"use client"

import { useState } from "react"
import Combobox from "@radui/ui/Combobox"

const people = ["Ada", "Grace", "Linus", "Margaret"]

export default function Assignee() {
    const [person, setPerson] = useState("")

    return (
        <div>
            <Combobox.Root onSelect={(event) => setPerson(String(event))}>
                <Combobox.Trigger aria-label="Assignee">Choose a person</Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        <Combobox.Search aria-label="Search people" />
                        <Combobox.Group>
                            {people.map((name) => <Combobox.Item key={name} value={name}>{name}</Combobox.Item>)}
                        </Combobox.Group>
                        <Combobox.Empty>No people found</Combobox.Empty>
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
            <p>Assigned to {person || "nobody"}</p>
        </div>
    )
}
