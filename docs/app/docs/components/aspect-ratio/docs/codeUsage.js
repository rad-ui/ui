import { getSourceCodeFromPath } from '@/utils/parseSourceCode';

const example_SourceCode = await getSourceCodeFromPath('docs/app/docs/components/aspect-ratio/docs/examples/AspectRatioExample.tsx');

const code = {
    javascript: {
        code: example_SourceCode

}
}

export const AspectRatioTable = {
     columns : [
        {name: 'Prop', id: 'prop'},
        {name: 'Type', id: 'type'},
        {name: 'Default', id: 'default'},
        {name: 'Description', id: 'description'},
    ],

     data :[
        {prop: 'ratio', type: 'string | number', default: '1', description: 'Used to set desired ratio', id: 'ratio'},

    ]
}


export default code;
