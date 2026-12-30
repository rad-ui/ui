"use client"

import Tree from "@radui/ui/Tree"

const files = [
    {
        id: "src",
        label: "src",
        items: [
            { id: "app", label: "app.tsx" },
            { id: "lib", label: "lib", items: [{ id: "utils", label: "utils.ts" }] }
        ]
    },
    { id: "readme", label: "readme.md" }
]

export default function Files() {
    return (
        <Tree.Root aria-label="Files" defaultExpanded={["src"]}>
            {files.map((file) => <Tree.Item key={file.id} item={file}>{file.label}</Tree.Item>)}
        </Tree.Root>
    )
}
