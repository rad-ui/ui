const data = {
    name: "Root",
    description: "The root Menubar container.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "loop", info_tooltips: "Whether arrow keys wrap from the last menu to the first." }, type: "boolean", default: "true" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
  ]
}

export default data
