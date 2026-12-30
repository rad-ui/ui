import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { Workspace } from '../src/workspace.js';

test('fills in every * of a package export, as Node does', (t) => {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-')));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const write = (file: string, text: string) => {
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), text);
    };
    write('package.json', '{"name":"app"}');
    write('app/page.tsx', '');
    write('ui/package.json', JSON.stringify({ name: '@acme/ui', exports: { './*': './src/*/*.tsx' } }));
    write('ui/src/dialog/dialog.tsx', 'export {};');

    assert.equal(new Workspace(root).resolve(path.join(root, 'app/page.tsx'), '@acme/ui/dialog'), path.join(root, 'ui/src/dialog/dialog.tsx'));
});
