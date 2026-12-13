const data = {
    name: "Content",
    description: "Wraps the content inside ScrollArea.Viewport. It is at least as wide as what it holds (min-width: fit-content), so wide content scrolls sideways, and it carries the root's overflow attributes (data-has-overflow-x/y, data-overflow-{x,y}-{start,end}, --scroll-area-overflow-*).",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The scrollable content." }, type: "ReactNode", default: "--" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
