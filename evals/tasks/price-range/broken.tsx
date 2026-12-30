// fails: behaviour (without index both thumbs control the first value)
"use client"

import { useState } from "react"
import Slider from "@radui/ui/Slider"

export default function PriceRange() {
    const [[low, high], setRange] = useState<number[]>([20, 80])

    return (
        <div>
            <Slider.Root min={0} max={100} step={5} value={[low, high]} onValueChange={(value) => Array.isArray(value) && setRange(value)}>
                <Slider.Track>
                    <Slider.Range />
                </Slider.Track>
                <Slider.Thumb index={0} aria-label="Minimum price" />
                <Slider.Thumb aria-label="Maximum price" />
            </Slider.Root>
            <p>{`$${low} to $${high}`}</p>
        </div>
    )
}
