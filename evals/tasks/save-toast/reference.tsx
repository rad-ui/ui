"use client"

import Button from "@radui/ui/Button"
import Toast, { toast } from "@radui/ui/Toast"

export default function Save() {
    return (
        <div>
            <Button onClick={() => toast("Saved", { description: "Your changes are live." })}>Save</Button>
            <Toast.Toaster />
        </div>
    )
}
