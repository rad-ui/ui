import { ArrowFunction, FunctionExpression, JsxAttribute, JsxOpeningElement, JsxSelfClosingElement, Node, SyntaxKind } from 'ts-morph';
import type { Edits } from './edits.ts';
import type { ValueTransform } from './mapping.ts';

type Element = JsxOpeningElement | JsxSelfClosingElement;

export type ValueContext = {
    element: Element;
    attribute: JsxAttribute;
    edits: Edits;
    typescript: boolean;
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

/** `{fn}` becomes `{(value) => fn?.(argument)}`, keeping the original text inside. */
const wrapCallback = ({ attribute, edits }: ValueContext, argument: string) => {
    const value = valueOf(attribute);
    if (!value) return;
    if (Node.isIdentifier(value) || Node.isPropertyAccessExpression(value)) {
        edits.insert(value.getStart(), '(value) => ');
        edits.insert(value.getEnd(), `?.(${argument})`);
        return;
    }
    const bare = inlineFunction(value) !== null;
    edits.insert(value.getStart(), '(value) => (');
    edits.insert(value.getEnd(), `)${bare ? '' : '?.'}(${argument})`);
};

const isPreventDefault = (node: Node, name: string | undefined) => {
    const call = Node.isExpressionStatement(node) ? node.getExpression() : node;
    return Node.isCallExpression(call) && call.getExpression().getText() === `${name}.preventDefault`;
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
        if (type === 'single') wrapCallback(context, 'value[0] ?? ""');
        else context.warn('Rad UI passes an array here, also with `type="single"`, where Radix passes a string');
    },

    /** With everything closed, Radix passes `""` and Rad UI `undefined`, which would make `value` uncontrolled. */
    accordionValue(context) {
        const type = staticAttribute(context.element, 'type');
        if (type === 'multiple') return;
        if (type === 'single') wrapCallback(context, 'value ?? ""');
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

    /** Popover decides the first focus with `initialFocus`; `preventDefault()` in the event can't stop it. */
    openAutoFocus(context) {
        const { attribute, edits } = context;
        const fn = inlineFunction(valueOf(attribute));
        const event = fn?.getParameters()[0]?.getName();
        if (fn && event) {
            const body = fn.getBody();
            const statements = Node.isBlock(body) ? body.getStatements() : [body];
            const prevented = statements.some((statement) => isPreventDefault(statement, event));
            if (prevented && statements.length === 1) {
                edits.replace(attribute.getStart(), attribute.getEnd(), 'initialFocus={false}');
                return;
            }
            untypeParameter(fn, edits);
            if (prevented) {
                edits.insert(attribute.getStart(), 'initialFocus={false} ');
                return;
            }
            if (!fn.getText().includes('preventDefault')) return;
        }
        context.warn('if this handler calls `preventDefault()`, also set `initialFocus={false}`: Rad UI\'s Popover moves focus on its own');
    },

    /** Radix hands over a CustomEvent; Rad UI an object with the DOM event in `originalEvent`. */
    outsideEvent({ attribute, edits }) {
        const fn = inlineFunction(valueOf(attribute));
        const event = fn?.getParameters()[0]?.getNameNode();
        if (!fn || !event || !Node.isIdentifier(event)) return;
        untypeParameter(fn, edits);
        for (const access of fn.getDescendantsOfKind(SyntaxKind.PropertyAccessExpression)) {
            if (access.getExpression().getText() !== event.getText()) continue;
            const parent = access.getParent();
            if (access.getName() === 'detail' && Node.isPropertyAccessExpression(parent) && parent.getName() === 'originalEvent') {
                edits.replace(parent.getStart(), parent.getEnd(), `${event.getText()}.originalEvent`);
            } else if (access.getName() === 'target') {
                edits.replace(access.getStart(), access.getEnd(), `${event.getText()}.originalEvent.target`);
            }
        }
    },

    /** Radix passes a DOM Event, Rad UI the React click event. Both keep the menu open on `preventDefault()`. */
    menuSelect({ attribute, edits }) {
        const fn = inlineFunction(valueOf(attribute));
        if (fn) untypeParameter(fn, edits, /^(?:Event|CustomEvent.*)$/);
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
