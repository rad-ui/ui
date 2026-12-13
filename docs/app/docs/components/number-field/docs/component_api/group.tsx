const data = {
    name: "Group",
    description: "Wraps the input and the stepper buttons in a role=\"group\" element with the field's state attributes (including data-scrubbing), so they can be styled as one control.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The input and buttons." }, type: "ReactNode", default: "--" },
        { prop: { name: "asChild", info_tooltips: "Merge props onto the child element instead of rendering the default element." }, type: "boolean", default: "false" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
