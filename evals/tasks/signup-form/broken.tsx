// fails: axe (placeholders instead of labels)
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Field from "@radui/ui/Field"
import Form from "@radui/ui/Form"

export default function SignUp() {
    const [name, setName] = useState("")

    return (
        <Form onFormSubmit={(values) => setName(String(values.name))}>
            <Field.Root name="name" required>
                <Field.Control />
                <Field.Error match="valueMissing">Enter your name</Field.Error>
            </Field.Root>
            <Field.Root name="email" required>
                <Field.Control type="email" />
                <Field.Error />
            </Field.Root>
            <Button type="submit">Sign up</Button>
            {name && <p>Welcome, {name}</p>}
        </Form>
    )
}
