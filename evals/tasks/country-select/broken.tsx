// fails: types (Select has no Option part; it is Item)
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Field from "@radui/ui/Field"
import Select from "@radui/ui/Select"

const countries = ["India", "Japan", "Kenya"]

export default function CountryForm() {
    const [submitted, setSubmitted] = useState("")

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault()
                setSubmitted(String(new FormData(event.currentTarget).get("country")))
            }}
        >
            <Field.Root name="country">
                <Field.Label>Country</Field.Label>
                <Select.Root name="country">
                    <Select.Trigger>
                        <Select.Value placeholder="Choose a country" />
                        <Select.Icon />
                    </Select.Trigger>
                    <Select.Portal>
                        <Select.Content>
                            {countries.map((country) => <Select.Option key={country} value={country}>{country}</Select.Option>)}
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
            </Field.Root>
            <Button type="submit">Continue</Button>
            {submitted && <p>Country: {submitted}</p>}
        </form>
    )
}
