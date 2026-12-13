const data = {
    name: "Label",
    description: "A visible label that names the slider and every thumb, so thumbs need no aria-label. A thumb's own aria-label is read after it. With a label, Slider.Root becomes a role=\"group\" named by it. Clicking the label focuses the first thumb.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The label text." }, type: "ReactNode", default: "--" },
        { prop: { name: "asChild", info_tooltips: "Merge props onto the child element instead of rendering the default element." }, type: "boolean", default: "false" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
