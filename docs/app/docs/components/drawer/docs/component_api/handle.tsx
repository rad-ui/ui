const data = {
    name: 'Handle',
    description: 'An optional draggable handle that lets users dismiss the drawer by dragging outward.',
    columns: [
        { name: 'Prop', id: 'prop' },
        { name: 'Type', id: 'type' },
        { name: 'Default', id: 'default' },
    ],
    data: [
        {
            prop: { name: 'className', info_tooltips: 'Additional class names for the handle.' },
            type: 'string',
            default: '--',
        },
    ],
}

export default data
