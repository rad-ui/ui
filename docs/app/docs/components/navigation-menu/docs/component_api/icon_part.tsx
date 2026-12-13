const data = {
    name: "Icon",
    description: "An aria-hidden icon for a trigger (a chevron, say) carrying the item's data-state, so CSS can turn it when the panel opens.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The icon; a chevron otherwise." }, type: "ReactNode", default: "--" },
        { prop: { name: "asChild", info_tooltips: "Merge props onto the child element instead of rendering the default element." }, type: "boolean", default: "false" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
