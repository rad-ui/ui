// The reference is derived by reading types and minified code, so pin a few
// facts of every kind it extracts: a silent miss would teach agents wrong names.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readDataAttributes } from './data-attributes.mjs';
import { readPackageTypes } from './package-types.mjs';

const attribute = (component, parts, part, name) => readDataAttributes(component, parts)[part]
    .find((entry) => entry.name === name);

test('finds attributes written as object keys', () => {
    assert.deepEqual(attribute('Dialog', ['Content'], 'Content', 'data-state').values, ['closed', 'open']);
});

test('finds attributes assigned one by one', () => {
    assert.deepEqual(attribute('Tabs', ['Trigger'], 'Trigger', 'data-state').values, ['active', 'inactive']);
    assert.deepEqual(attribute('Tabs', ['Trigger'], 'Trigger', 'data-orientation').values, ['horizontal', 'vertical']);
    assert.ok(attribute('BlockQuote', [], 'BlockQuote', 'data-variant'));
});

test('finds attributes toggled on the element', () => {
    assert.ok(attribute('ScrollArea', ['Root'], 'Root', 'data-overflow-*'));
});

test('reads parts and props from the published types', () => {
    const components = new Map(readPackageTypes().map((component) => [component.name, component]));
    const dialog = components.get('Dialog');
    assert.ok(dialog.parts.some((part) => part.name === 'Portal'));
    const root = dialog.parts.find((part) => part.name === 'Root');
    assert.equal(root.props.find((prop) => prop.name === 'open').type, 'boolean');
    assert.ok(!root.acceptedProps.has('isOpen'));
    // DOM attributes are accepted but not listed as the part's own.
    const content = dialog.parts.find((part) => part.name === 'Content');
    assert.ok(content.acceptedProps.has('onClick'));
    assert.ok(!content.props.some((prop) => prop.name === 'onClick'));
});
