// fails: behaviour (a Dialog closes on a press outside and is not an alertdialog)
"use client"

import { useState } from "react"
import Dialog from "@radui/ui/Dialog"
import Button from "@radui/ui/Button"

export default function Files() {
    const [files, setFiles] = useState(["report.pdf", "notes.txt"])

    return (
        <ul>
            {files.map((file) => (
                <li key={file}>
                    {file}{" "}
                    <Dialog.Root>
                        <Dialog.Trigger asChild>
                            <Button aria-label={`Delete ${file}`}>Delete</Button>
                        </Dialog.Trigger>
                        <Dialog.Portal>
                            <Dialog.Overlay />
                            <Dialog.Content>
                                <Dialog.Title>Delete file?</Dialog.Title>
                                <Dialog.Description>{file} will be gone for good.</Dialog.Description>
                                <Dialog.Footer>
                                    <Dialog.Close>Cancel</Dialog.Close>
                                    <Dialog.Close onClick={() => setFiles((current) => current.filter((name) => name !== file))}>
                                        Delete
                                    </Dialog.Close>
                                </Dialog.Footer>
                            </Dialog.Content>
                        </Dialog.Portal>
                    </Dialog.Root>
                </li>
            ))}
        </ul>
    )
}
