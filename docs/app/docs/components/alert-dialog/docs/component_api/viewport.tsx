const data = {
    name: "Viewport",
    description: "A container for the content, inside the Portal, that positions the alert dialog and scrolls when it is taller than the screen, so long content scrolls as a whole. Carries data-state, data-nested and transition attributes. A press on the viewport around the content closes the alert dialog like a press outside.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The content." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
