const data = {
    name: "Viewport",
    description: "Wraps the children inside Content. When one hover card is shared by several detached triggers (handle) and moves between them while open, the old content stays as an inert copy ([data-previous], data-ending-style) while the new content enters ([data-current], data-starting-style). Carries data-transitioning during the swap and data-activation-direction (left, right down, ...) so the motion can follow the pointer.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The popup's content." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
