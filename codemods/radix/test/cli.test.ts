import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { project, run } from './project.ts';

const cli = (root: string, ...args: string[]) => {
    const file = path.resolve(import.meta.dirname, '../src/cli.ts');
    const { status, stdout, stderr } = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), file, root, ...args], { encoding: 'utf8' });
    return { status, output: stdout + stderr };
};
const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), 'utf8');

const DIALOG = "import * as Dialog from '@radix-ui/react-dialog';\nexport const App = () => <Dialog.Root />;\n";

test('--dry reports and writes nothing', () => {
    const root = project({ 'package.json': '{"dependencies":{"@radix-ui/react-dialog":"1"}}', 'app.tsx': DIALOG });
    const { status, output } = cli(root, '--dry', '--diff');
    assert.equal(status, 0);
    assert.match(output, /Would change 1 file/);
    assert.match(output, /Dialog \(1 file\)/);
    assert.match(output, /@radui\/ui\/Dialog/);
    assert.match(output, /Nothing was written/);
    assert.equal(read(root, 'app.tsx'), DIALOG);
});

test('stops outside git or with uncommitted changes, unless forced', () => {
    const root = project({ 'package.json': '{}', 'app.tsx': DIALOG });
    assert.equal(cli(root).status, 1);
    assert.equal(read(root, 'app.tsx'), DIALOG);
    const { status, output } = cli(root, '--force', '--json', path.join(root, 'report.json'));
    assert.equal(status, 0);
    assert.match(output, /Changed 1 file/);
    assert.match(read(root, 'app.tsx'), /@radui\/ui\/Dialog/);
    assert.equal(JSON.parse(read(root, 'report.json')).migrated[0].primitive, 'Dialog');
});

test('package.json: adds Rad UI, removes what nothing imports, keeps the rest and its indent', () => {
    const root = project({
        'package.json': '{\n    "name": "app",\n    "dependencies": {\n        "@radix-ui/react-dialog": "1",\n        "@radix-ui/react-toast": "1",\n        "react": "^17.0.0",\n        "zod": "4"\n    }\n}\n',
        'app.tsx': DIALOG,
        'toast.tsx': "export * from '@radix-ui/react-toast';\n"
    });
    const { migration, text } = run(root);
    assert.equal(text('package.json'), '{\n    "name": "app",\n    "dependencies": {\n        "@radix-ui/react-toast": "1",\n        "@radui/ui": "^1.4.0",\n        "react": "^17.0.0",\n        "zod": "4"\n    }\n}\n');
    assert.equal(migration.packages[0].reactTooOld, '^17.0.0');
});

test('monorepo: the package.json that lists Radix is the one that changes', () => {
    const root = project({
        'package.json': '{"dependencies":{"@radix-ui/react-dialog":"1"}}',
        'packages/ui/package.json': '{"name":"@app/ui"}',
        'packages/ui/src/dialog.tsx': "import * as Dialog from '@radix-ui/react-dialog';\nexport const Content = (props: React.ComponentProps<typeof Dialog.Content>) => <Dialog.Content {...props} />;\n",
        'apps/web/package.json': '{"name":"web"}',
        'apps/web/page.tsx': "import * as Dialog from '@radix-ui/react-dialog';\nexport const Page = () => <Dialog.Root />;\n"
    });
    const { text } = run(root);
    assert.deepEqual(JSON.parse(text('package.json')).dependencies, { '@radui/ui': '^1.4.0' });
    assert.equal(text('packages/ui/package.json'), '{"name":"@app/ui"}');
    assert.equal(text('apps/web/package.json'), '{"name":"web"}');
});

test('follows a project\'s own components through re-exports and path aliases', () => {
    const root = project({
        'package.json': '{}',
        'tsconfig.json': '{"compilerOptions":{"paths":{"@/*":["./src/*"]}}}',
        'src/ui/tooltip.tsx': "import * as T from '@radix-ui/react-tooltip';\nexport const Tip = (props: React.ComponentProps<typeof T.Root>) => <T.Root {...props} />;\n",
        'src/ui/index.ts': "export * from './tooltip';\n",
        'src/page.tsx': "import { Tip } from '@/ui';\nexport const Page = () => <Tip delayDuration={100} />;\n",
        'src/other.tsx': "const Tip = (props: { delayDuration: number }) => null;\nexport const Other = () => <Tip delayDuration={100} />;\n"
    });
    const { text } = run(root);
    assert.match(text('src/page.tsx'), /<Tip openDelay=\{100\} \/>/);
    assert.match(text('src/other.tsx'), /<Tip delayDuration=\{100\} \/>/);
});

test('a prop the component declares itself keeps its name', () => {
    const root = project({
        'package.json': '{}',
        'tip.tsx': "import * as T from '@radix-ui/react-tooltip';\nexport const Tip = ({ delayDuration, ...props }: { delayDuration: number }) => <T.Root delayDuration={delayDuration} {...props} />;\nexport const Use = () => <Tip delayDuration={1} />;\n"
    });
    const { text } = run(root);
    assert.match(text('tip.tsx'), /\(\{ delayDuration, \.\.\.props \}/);
    assert.match(text('tip.tsx'), /<T\.Root openDelay=\{delayDuration\}/);
    assert.match(text('tip.tsx'), /<Tip delayDuration=\{1\} \/>/);
});

test('keeps a whole primitive on Radix when one use can\'t be followed', () => {
    const files = {
        'package.json': '{"dependencies":{"@radix-ui/react-dialog":"1"}}',
        'app.tsx': DIALOG,
        'registry.tsx': "import * as Dialog from '@radix-ui/react-dialog';\nexport const parts = { Dialog };\n",
        'lazy.ts': "export const load = () => import('@radix-ui/react-tabs');\n"
    };
    const root = project(files);
    const { migration } = run(root);
    assert.equal(migration.files.length, 0);
    assert.deepEqual(migration.blocked.map(({ primitive }) => primitive).sort(), ['Dialog', 'Tabs']);
    for (const [name, text] of Object.entries(files)) assert.equal(read(root, name), text);
});

test('leaves primitives without an equivalent and reports them', () => {
    const toast = "import * as Toast from '@radix-ui/react-toast';\nexport const App = () => <Toast.Root className=\"w-(--radix-toast-swipe-move-x)\" />;\n";
    const root = project({ 'package.json': '{}', 'toast.tsx': toast });
    const { migration } = run(root);
    assert.equal(read(root, 'toast.tsx'), toast);
    assert.deepEqual(migration.unsupported.map(({ primitive }) => primitive), ['Toast']);
});

test('stylesheets and JavaScript files', () => {
    const root = project({
        'package.json': '{}',
        'app.jsx': "import * as Popover from '@radix-ui/react-popover'\nexport const App = () => <Popover.Root><Popover.Content>Hi</Popover.Content></Popover.Root>\n",
        'app.css': '.card { max-height: var(--radix-popover-content-available-height); }\n.menu { max-height: var(--radix-dropdown-menu-content-available-height); }\n[data-radix-popper-content-wrapper] { z-index: 9 }\n'
    });
    const { migration, text } = run(root);
    assert.match(text('app.jsx'), /^import \* as Popover from '@radui\/ui\/Popover'\n/);
    assert.match(text('app.css'), /var\(--rad-ui-floating-available-height\); }\n\.menu { max-height: var\(--radix-dropdown-menu/);
    assert.match(text('app.css'), /\/\* TODO\(rad-ui\): .*\*\/\n\[data-radix-popper/);
    assert.equal(migration.todos.length, 1);
    assert.equal(run(root).migration.files.length, 0);
});

test('without Tailwind, asks for the CSS a scrollbar needs', () => {
    const root = project({ 'package.json': '{}', 'a.tsx': "import * as S from '@radix-ui/react-scroll-area';\nexport const A = () => <S.Scrollbar />;\n" });
    assert.match(run(root).text('a.tsx'), /<S\.Scrollbar \/\* TODO\(rad-ui\): hide this with CSS/);
});

test('a name inside a function that hides the import is left alone', () => {
    const root = project({
        'package.json': '{}',
        'a.tsx': "import { Label } from 'radix-ui';\nexport const A = () => <Label.Root />;\nexport const B = ({ Label }: any) => <Label.Root />;\n"
    });
    const text = run(root).text('a.tsx');
    assert.match(text, /A = \(\) => <Label \/>/);
    assert.match(text, /<Label\.Root \/>;\n$/);
});
