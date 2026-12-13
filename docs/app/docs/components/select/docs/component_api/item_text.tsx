const data = {
    name: "ItemText",
    description: "Marks an item's text. When an item has one, only that text is its label: the trigger shows it and typeahead matches it, while the item can also hold a description or a badge.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The item's label text." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
