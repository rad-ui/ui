"use client"

import { useState } from "react"
import OTPField from "@radui/ui/OTPField"

export default function Verify() {
    const [code, setCode] = useState("")

    return (
        <div>
            <OTPField.Root length={6} aria-label="Verification code" onValueComplete={setCode}>
                {Array.from({ length: 6 }, (_, index) => <OTPField.Input key={index} />)}
            </OTPField.Root>
            {code && <p>Checking {code}</p>}
        </div>
    )
}
