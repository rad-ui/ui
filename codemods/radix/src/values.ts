import { ArrowFunction, FunctionExpression, JsxAttribute, JsxOpeningElement, JsxSelfClosingElement, Node } from 'ts-morph';
import type { Edits } from './edits.ts';
import type { ValueTransform } from './mapping.ts';

type Element = JsxOpeningElement | JsxSelfClosingElement;

export type ValueContext = {
    element: Element;
    attribute: JsxAttribute;
    edits: Edits;
    typescript: boolean;
    /** Attributes this transform writes itself, so their defaults aren't added on top. */
    written: Set<string>;
    remove: () => void;
    /** Removes the prop and leaves a TODO with its text. */
    todo: (message: string) => void;
    /** Leaves the prop and puts a TODO above it. */
    warn: (message: string) => void;
};

/** The attribute's value: an expression, a string literal, or undefined for a bare `prop`. */
const valueOf = (attribute: JsxAttribute): Node | undefined => {
    const initializer = attribute.getInitializer();
    return Node.isJsxExpression(initializer) ? initializer.getExpression() : initializer;
};

const inlineFunction = (node: Node | undefined): ArrowFunction | FunctionExpression | null => {
    if (Node.isParenthesizedExpression(node)) return inlineFunction(node.getExpression());
    return Node.isArrowFunction(node) || Node.isFunctionExpression(node) ? node : null;
};

export const staticAttribute = (element: Element, name: string): string | null | undefined => {
    const attribute = element.getAttribute(name);
    if (!attribute || !Node.isJsxAttribute(attribute)) return undefined;
    const value = valueOf(attribute);
    return Node.isStringLiteral(value) || Node.isNoSubstitutionTemplateLiteral(value) ? value.getLiteralValue() : null;
};

/**
 * `{fn}` becomes `{(value) => fn?.(argument)}`, keeping the original text inside. A function written in
 * place takes the new value as its own parameter instead, when `parameter` can say so.
 */
const wrapCallback = ({ attribute, edits }: ValueContext, argument: string, parameter?: (name: string) => string) => {
    const value = valueOf(attribute);
    if (!value) return;
    const own = inlineFunction(value)?.getParameters();
    const name = own?.length === 1 ? own[0].getNameNode() : undefined;
    if (parameter && own && Node.isIdentifier(name) && !own[0].getInitializer() && !own[0].getTypeNode()) {
        const text = parameter(name.getText());
        const hasParens = attribute.getSourceFile().getFullText().slice(value.getStart(), name.getStart()).includes('(');
        edits.replace(name.getStart(), name.getEnd(), hasParens ? text : `(${text})`);
        return;
    }
    if (Node.isIdentifier(value) || Node.isPropertyAccessExpression(value)) {
        edits.insert(value.getStart(), '(value) => ');
        edits.insert(value.getEnd(), `?.(${argument})`);
        return;
    }
    const bare = inlineFunction(value) !== null;
    edits.insert(value.getStart(), '(value) => (');
    edits.insert(value.getEnd(), `)${bare ? '' : '?.'}(${argument})`);
};

/** Drops an explicit parameter type, so the prop's own type applies. */
const untypeParameter = (fn: ArrowFunction | FunctionExpression, edits: Edits, only?: RegExp) => {
    const parameter = fn.getParameters()[0];
    const type = parameter?.getTypeNode();
    if (!type || (only && !only.test(type.getText()))) return;
    edits.replace(parameter.getNameNode().getEnd(), type.getEnd(), '');
};

export const VALUE_TRANSFORMS: Record<ValueTransform, (context: ValueContext) => void> = {
    /** Rad UI passes an array in both modes; Radix passes a string when `type="single"`. */
    singleToggleValue(context) {
        const type = staticAttribute(context.element, 'type');
        if (type === 'multiple') return;
        if (type === 'single') wrapCallback(context, 'value[0] ?? ""', (name) => `[${name} = ""]`);
        else context.warn('Rad UI passes an array here, also with `type="single"`, where Radix passes a string');
    },

    /** With everything closed, Radix passes `""` and Rad UI `undefined`, which would make `value` uncontrolled. */
    accordionValue(context) {
        const type = staticAttribute(context.element, 'type');
        if (type === 'multiple') return;
        if (type === 'single') wrapCallback(context, 'value ?? ""', (name) => `${name} = ""`);
        else context.warn('with `type="single"` Rad UI passes `undefined` when everything is closed, where Radix passes `""`');
    },

    /** Rad UI's type also covers `multiple`, so it takes no handler for a union of strings. */
    selectValue({ attribute, edits }) {
        const value = valueOf(attribute);
        const type = inlineFunction(value)?.getParameters()[0]?.getTypeNode()?.getText();
        if (!value || !type || /^(?:string|any)(?:\[\])?$/.test(type)) return;
        edits.insert(value.getStart(), '(');
        edits.insert(value.getEnd(), ') as (value: string) => void');
    },

    /** Radix always passes an array; Rad UI passes what `value` is, so its type is a union. */
    sliderValue(context) {
        wrapCallback(context, context.typescript ? 'value as number[]' : 'value');
    },

    stickyBoolean(context) {
        const value = staticAttribute(context.element, 'sticky');
        if (value === 'always') context.edits.replace(context.attribute.getStart(), context.attribute.getEnd(), 'sticky');
        else if (value === 'partial') context.remove();
        else context.todo('`sticky` is a boolean on this part');
    },

    /** Rad UI loops by default and has the option on the Root. */
    loopTrue(context) {
        const value = valueOf(context.attribute)?.getText();
        if (value === undefined || value === 'true') context.remove();
        else context.todo('`loop` is a prop of the Root in Rad UI');
    },

    /** Radix passes a DOM Event, Rad UI the React click event. Both keep the menu open on `preventDefault()`. */
    menuSelect({ attribute, edits }) {
        const fn = inlineFunction(valueOf(attribute));
        if (fn) untypeParameter(fn, edits, /^(?:Event|CustomEvent.*)$/);
    },

    /** `preventDefault()` keeps the menu open in both. In Rad UI it also stops the item from changing. */
    checkItemSelect(context) {
        const { attribute, edits } = context;
        const fn = inlineFunction(valueOf(attribute));
        const event = fn?.getParameters()[0]?.getName();
        const body = fn?.getBody();
        const statements = Node.isBlock(body) ? body.getStatements() : body ? [body] : [];
        const onlyPrevents = statements.length === 1 && statements[0].getText().replace(/;$/, '') === `${event}.preventDefault()`;
        if (onlyPrevents) {
            context.written.add('closeOnClick');
            edits.replace(attribute.getStart(), attribute.getEnd(), 'closeOnClick={false}');
        } else if (fn && !fn.getText().includes('preventDefault')) VALUE_TRANSFORMS.menuSelect(context);
        else context.warn('to keep the menu open use `closeOnClick={false}`; `preventDefault()` in this handler also stops the item from changing in Rad UI');
    },

    numericPadding(context) {
        const value = valueOf(context.attribute);
        if (Node.isObjectLiteralExpression(value)) context.todo('menus take one number for all sides');
    },

    asChildUnsupported(context) {
        const value = valueOf(context.attribute)?.getText();
        if (value === 'false') context.remove();
        else context.todo('this part has no `asChild` in Rad UI; its child now sits inside it');
    }
};
