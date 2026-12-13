const data = {
    name: "ScrubAreaCursor",
    description: "Placed inside ScrubArea, draws a custom cursor while scrubbing. With it, the scrub area locks the pointer so a long drag never stops at the screen edge (not in Safari).",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "Custom cursor content; a default arrow icon otherwise." }, type: "ReactNode", default: "--" },
        { prop: { name: "asChild", info_tooltips: "Merge props onto the child element instead of rendering the default element." }, type: "boolean", default: "false" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
