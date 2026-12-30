"use client"

import { useState } from "react"
import AlertDialog from "@radui/ui/AlertDialog"
import Button from "@radui/ui/Button"

export default function Files() {
    const [files, setFiles] = useState(["report.pdf", "notes.txt"])

    return (
        <ul>
            {files.map((file) => (
                <li key={file}>
                    {file}{" "}
                    <AlertDialog.Root>
                        <AlertDialog.Trigger asChild>
                            <Button aria-label={`Delete ${file}`}>Delete</Button>
                        </AlertDialog.Trigger>
                        <AlertDialog.Portal>
                            <AlertDialog.Overlay />
                            <AlertDialog.Content>
                                <AlertDialog.Title>Delete file?</AlertDialog.Title>
                                <AlertDialog.Description>{file} will be gone for good.</AlertDialog.Description>
                                <AlertDialog.Footer>
                                    <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
                                    <AlertDialog.Action onClick={() => setFiles((current) => current.filter((name) => name !== file))}>
                                        Delete
                                    </AlertDialog.Action>
                                </AlertDialog.Footer>
                            </AlertDialog.Content>
                        </AlertDialog.Portal>
                    </AlertDialog.Root>
                </li>
            ))}
        </ul>
    )
}
