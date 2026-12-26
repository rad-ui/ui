const data = {
    name: "Disclosure",
    description: "The ready-made version: renders every item from an array. Also takes the Root's props.",
    columns: [
        { name: "Prop", id: "prop" },
        { name: "Type", id: "type" },
        { name: "Default", id: "default" }
    ],
    data: [
        { prop: { name: "items", info_tooltips: "Array of { title, content } for the convenience wrapper." }, type: "{ title: string, content: ReactNode }[]", default: "--" }
    ]
}

export default data
