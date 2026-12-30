"use client"

import { useState } from "react"
import NumberField from "@radui/ui/NumberField"

export default function Quantity() {
    const [quantity, setQuantity] = useState<number | "">(1)

    return (
        <div>
            <NumberField.Root min={1} max={10} value={quantity} onValueChange={setQuantity}>
                <NumberField.Decrement aria-label="Decrease">−</NumberField.Decrement>
                <NumberField.Input aria-label="Quantity" />
                <NumberField.Increment aria-label="Increase">+</NumberField.Increment>
            </NumberField.Root>
            <p>{`Total: $${20 * Number(quantity)}`}</p>
        </div>
    )
}
