const data = {
    name: "ItemIndicator",
    description: "Renders only in selected items (every selected item with multiple) and shows a check mark or its children. Carries data-state and data-selected.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "keepMounted", info_tooltips: "Render in every item, not only the selected one; use data-selected to style it." }, type: "boolean", default: "false" },
        { prop: { name: "children", info_tooltips: "Custom indicator; a check mark otherwise." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
