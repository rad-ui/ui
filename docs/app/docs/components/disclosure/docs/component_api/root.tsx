const data = {
    name: "Root",
    description: "The root Disclosure container.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' },
        { prop: { name: "loop", info_tooltips: "Whether arrow key navigation wraps between disclosure triggers." }, type: "boolean", default: "true" }
    ]
}

export default data
