// fails: types (onChange gets a DOM event, not the value)
"use client"

import { useState } from "react"
import RadioGroup from "@radui/ui/RadioGroup"

const plans = ["Free", "Pro", "Team"]

export default function Plan() {
    const [plan, setPlan] = useState("Pro")

    return (
        <div>
            <RadioGroup.Root aria-label="Plan" value={plan} onChange={(value: string) => setPlan(value)}>
                {plans.map((name) => (
                    <RadioGroup.Label key={name}>
                        <RadioGroup.Item value={name}>
                            <RadioGroup.Indicator />
                        </RadioGroup.Item>
                        {name}
                    </RadioGroup.Label>
                ))}
            </RadioGroup.Root>
            <p>Selected: {plan}</p>
        </div>
    )
}
