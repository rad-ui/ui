// fails: behaviour (the dialog has no Dialog.Title, so it has no name)
"use client"

import { useState } from "react"
import Button from "@radui/ui/Button"
import Dialog from "@radui/ui/Dialog"
import Field from "@radui/ui/Field"

export default function EditProfile() {
    const [name, setName] = useState("Ada")
    const [open, setOpen] = useState(false)

    return (
        <div>
            <p>Name: {name}</p>
            <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger asChild>
                    <Button>Edit profile</Button>
                </Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay />
                    <Dialog.Content>
                        <h2>Edit profile</h2>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault()
                                setName(String(new FormData(event.currentTarget).get("name")))
                                setOpen(false)
                            }}
                        >
                            <Field.Root name="name">
                                <Field.Label>Name</Field.Label>
                                <Field.Control defaultValue={name} />
                            </Field.Root>
                            <Dialog.Footer>
                                <Dialog.Close asChild>
                                    <Button variant="outline">Cancel</Button>
                                </Dialog.Close>
                                <Button type="submit">Save</Button>
                            </Dialog.Footer>
                        </form>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </div>
    )
}
