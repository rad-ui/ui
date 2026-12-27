// fails: behaviour (a partial choice shows as unticked)
"use client"

import { useState } from "react"
import Checkbox from "@radui/ui/Checkbox"

const fruits = ["Apples", "Pears"]

export default function Fruit() {
    const [picked, setPicked] = useState(["Apples"])
    const all = picked.length === fruits.length

    return (
        <div>
            <div>
                <Checkbox.Root
                    id="all"
                    checked={all}
                    onCheckedChange={() => setPicked(all ? [] : fruits)}
                >
                    <Checkbox.Indicator />
                </Checkbox.Root>
                <label htmlFor="all">Select all</label>
            </div>
            {fruits.map((fruit) => (
                <div key={fruit}>
                    <Checkbox.Root
                        id={fruit}
                        checked={picked.includes(fruit)}
                        onCheckedChange={(checked) => setPicked(checked ? [...picked, fruit] : picked.filter((name) => name !== fruit))}
                    >
                        <Checkbox.Indicator />
                    </Checkbox.Root>
                    <label htmlFor={fruit}>{fruit}</label>
                </div>
            ))}
        </div>
    )
}
