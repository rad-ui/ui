const data = {
    name: "Item",
    description: "Wraps one item of a RadioGroup or CheckboxGroup inside Field.Root, with its own Field.Label and Field.Description that label and describe that item's control.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "disabled", info_tooltips: "Disables only this item." }, type: "boolean", default: "false" },
        { prop: { name: "children", info_tooltips: "The item's control, label and description." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
