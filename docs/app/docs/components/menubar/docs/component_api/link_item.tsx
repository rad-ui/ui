const data = {
    name: "LinkItem",
    description: "A menu item that is a link. Renders an <a> with the item role and styling, moves and highlights with the arrow keys like any item, and navigates like a normal link (modifier keys open a new tab). Accepts every anchor attribute.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "href", info_tooltips: "Where the link goes." }, type: "string", default: "--" },
        { prop: { name: "closeOnClick", info_tooltips: "Close the menu when the link is followed. Turn it on for client-side router links." }, type: "boolean", default: "false" },
        { prop: { name: "label", info_tooltips: "Text for typeahead, when the link's text isn't plain." }, type: "string", default: "--" },
        { prop: { name: "disabled", info_tooltips: "Disables the item; a disabled link doesn't navigate." }, type: "boolean", default: "false" },
        { prop: { name: "asChild", info_tooltips: "Merge props onto the child element instead of rendering the default element." }, type: "boolean", default: "false" },
        { prop: { name: "className", info_tooltips: "Additional CSS classes." }, type: "string", default: '""' }
    ]
}

export default data
