// fails: renders (a Button inside the trigger without asChild is a button in a button)
"use client"

import Button from "@radui/ui/Button"
import Field from "@radui/ui/Field"
import Popover from "@radui/ui/Popover"

export default function Share() {
    return (
        <Popover.Root>
            <Popover.Trigger>
                <Button>Share</Button>
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content>
                    <Popover.Title>Share this page</Popover.Title>
                    <Field.Root>
                        <Field.Label>Link</Field.Label>
                        <Field.Control readOnly defaultValue="https://example.com/p/1" />
                    </Field.Root>
                    <Popover.Close asChild>
                        <Button>Done</Button>
                    </Popover.Close>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    )
}
