const data = {
    name: "VirtualKeyboardProvider",
    description: "For sheets with text fields on phones. Inside it, while an on-screen keyboard covers part of the page, Drawer.Content gets --drawer-keyboard-inset (the covered height) and data-keyboard-open, and the focused field is scrolled back into view.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "children", info_tooltips: "The drawer." }, type: "ReactNode", default: "--" }
    ]
}

export default data
