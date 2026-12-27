/**
 * What each Radix primitive becomes in Rad UI. Worked out by comparing the published types and the
 * rendered DOM of both libraries; the README lists the behaviour differences.
 */

/** What to do with one prop of a part. Props without a rule are the same in both libraries. */
export type PropRule =
    /** Same meaning, other name. */
    | { kind: 'rename'; to: string }
    /** Has no effect in Rad UI and needs no decision. */
    | { kind: 'drop'; note: string }
    /** Needs a person: the prop is removed and a TODO with its original text takes its place. */
    | { kind: 'todo'; message: string }
    /** Works differently and needs a person: the prop stays, with a TODO above it. */
    | { kind: 'warn'; message: string }
    /** Handled in code, by name. See `values.ts`. */
    | { kind: 'value'; transform: ValueTransform };

export type ValueTransform =
    | 'singleToggleValue'
    | 'accordionValue'
    | 'selectValue'
    | 'sliderValue'
    | 'stickyBoolean'
    | 'loopTrue'
    | 'menuSelect'
    | 'checkItemSelect'
    | 'numericPadding'
    | 'asChildUnsupported';

/** A prop to write out because the two libraries have different defaults. */
export type DefaultProp = {
    name: string;
    /** Source text of the attribute's value; omitted for a bare boolean. */
    value?: string;
    /** Skip when one of these is present. */
    unless?: string[];
};

export type PartTarget =
    /** A part (named export) of the Rad UI component. */
    | { kind: 'part'; name: string }
    /** The component's default export. */
    | { kind: 'self' }
    /** A named export that isn't a part, such as a hook. */
    | { kind: 'named'; name: string }
    /** A plain element: Rad UI has no such part because it isn't needed. */
    | { kind: 'element'; tag: string };

/** A part's `orientation`: written out, as source text to read at runtime, or missing. */
export type Orientation = { value: string } | { expression: string } | null;

/** Property name to value. A name in brackets is written as it is. */
export type Style = Record<string, string | number>;

export type Part = {
    target: PartTarget;
    props?: Record<string, PropRule>;
    defaults?: DefaultProp[];
    /** The Radix part renders no DOM, so `data-*` attributes on it did nothing. In Rad UI they'd add a wrapper. */
    noDom?: boolean;
    /** Tailwind class for something Radix does by removing the element. Without Tailwind, a TODO with `message`. */
    addClass?: { name: string; message: string };
    /** Class tokens that only made sense for the Radix DOM. */
    dropClasses?: RegExp;
    /** Inline styles the Radix part sets by itself and the headless Rad UI part leaves to CSS. */
    style?: Style | ((orientation: Orientation) => Style);
};

export type Primitive = {
    /** Rad UI component, also its import path under `@radui/ui/`. */
    component: string;
    parts: Record<string, Part>;
    /** Radix type name to Rad UI type name. Others become `ComponentPropsWithoutRef<typeof Part>`. */
    types: Record<string, string>;
    /** Radix types without a counterpart, written out. `part` gives the props type of a part. */
    inlineTypes?: Record<string, (part: (name: string) => string) => string>;
    /** Rad UI's Root also takes a function as `children`, which code typed from Radix can't render. */
    functionChildren?: boolean;
    /** Differences to tell people about when this primitive is migrated. */
    notes?: string[];
};

const part = (name: string, options: Omit<Part, 'target'> = {}): Part => ({ target: { kind: 'part', name }, ...options });
const same = (...names: string[]) => Object.fromEntries(names.map((name) => [name, part(name)]));
const rename = (to: string): PropRule => ({ kind: 'rename', to });
const drop = (note: string): PropRule => ({ kind: 'drop', note });
const todo = (message: string): PropRule => ({ kind: 'todo', message });
const warn = (message: string): PropRule => ({ kind: 'warn', message });
const value = (transform: ValueTransform): PropRule => ({ kind: 'value', transform });

const NO_AS_CHILD: Record<string, PropRule> = { asChild: value('asChildUnsupported') };

const DEFER = { deferPointerDownOutside: drop('Rad UI decides on pointerdown') };

/**
 * Where Radix puts a scrollbar: on the end edge of its axis, as long as the area. With an `orientation`
 * that isn't written out, the style reads it at runtime.
 */
const scrollbarStyle = (orientation: Orientation): Style => {
    const start = orientation && 'expression' in orientation
        ? `[${orientation.expression} === "horizontal" ? "left" : "top"]`
        : orientation?.value === 'horizontal' ? 'left' : 'top';
    return { position: 'absolute', [start]: 0, right: 0, bottom: 0 };
};

/** Radix positioning options that Floating UI handles by itself in Rad UI. */
const POPPER_NOOPS: Record<string, PropRule> = {
    updatePositionStrategy: drop('Rad UI always tracks the trigger'),
    collisionStrategy: drop('Rad UI flips and shifts')
};

const NO_HIDE = todo('Rad UI has no `hideWhenDetached` on this part');
const ON_ROOT = (name: string) => todo(`\`${name}\` is a prop of the Root in Rad UI`);

/** Rad UI renders a `div` here unless told not to. Radix renders none. */
const NO_WRAPPER: Omit<Part, 'target'> = { noDom: true, defaults: [{ name: 'wrapper', value: 'false' }] };
const MENU_ROOT: Omit<Part, 'target'> = { noDom: true, defaults: [{ name: 'wrapper', value: 'false' }, { name: 'modal' }] };

const DIALOG_CONTENT: Part = part('Content', { props: DEFER });

const MENU_CONTENT_PROPS: Record<string, PropRule> = {
    ...POPPER_NOOPS,
    ...NO_AS_CHILD,
    hideWhenDetached: NO_HIDE,
    sticky: value('stickyBoolean'),
    collisionPadding: value('numericPadding'),
    loop: value('loopTrue')
};

/** Rad UI's items are buttons, which are only as wide as their text and center it. */
const ITEM_STYLE = { style: { width: '100%', textAlign: 'start' } };

/** Rad UI keeps the menu open after a checkbox or radio item; Radix closes it. */
const CLOSES: DefaultProp[] = [{ name: 'closeOnClick' }];

const MENU_ITEM_PROPS: Record<string, PropRule> = {
    textValue: rename('label'),
    onSelect: value('menuSelect')
};

const CHECK_ITEM_PROPS: Record<string, PropRule> = { ...MENU_ITEM_PROPS, onSelect: value('checkItemSelect') };

const menuParts = (content: Omit<Part, 'target'>): Record<string, Part> => ({
    ...same('Trigger', 'Group', 'RadioGroup', 'ItemIndicator', 'Separator', 'Arrow'),
    Sub: part('Sub', NO_WRAPPER),
    Portal: part('Portal', { noDom: true }),
    Content: part('Content', { ...content, props: { ...MENU_CONTENT_PROPS, ...content.props } }),
    Label: part('GroupLabel'),
    Item: part('Item', { ...ITEM_STYLE, props: MENU_ITEM_PROPS }),
    CheckboxItem: part('CheckboxItem', { ...ITEM_STYLE, defaults: CLOSES, props: CHECK_ITEM_PROPS }),
    RadioItem: part('RadioItem', { ...ITEM_STYLE, defaults: CLOSES, props: CHECK_ITEM_PROPS }),
    SubTrigger: part('SubTrigger', { ...ITEM_STYLE, props: { textValue: todo('Rad UI takes the submenu trigger\'s text for typeahead') } }),
    SubContent: part('Content', { props: MENU_CONTENT_PROPS, defaults: [{ name: 'sideOffset', value: '0' }] })
});

const menuTypes = (name: string): Record<string, string> => ({
    [`${name}Props`]: `${name}RootProps`,
    [`${name}ContentProps`]: `${name}ContentProps`,
    [`${name}ItemProps`]: `${name}ItemProps`,
    [`${name}TriggerProps`]: `${name}TriggerProps`
});

const MENU_NOTES = [
    'Arrow keys wrap around at the ends of the menu. Radix stops there unless you set `loop`.',
    'Items render a `button` instead of a `div`. They are written with `width: 100%`; without Tailwind\'s reset, also reset the button\'s font, border and background.'
];

const DIALOG_NOTE = 'Closing or opening with a function as `onOpenChange` still works; Rad UI passes a second argument with the reason.';

export const PRIMITIVES: Record<string, Primitive> = {
    Accordion: {
        component: 'Accordion',
        parts: { ...same('Item', 'Header', 'Trigger', 'Content'), Root: part('Root', { props: { onValueChange: value('accordionValue') } }) },
        types: {
            AccordionItemProps: 'AccordionItemProps',
            AccordionHeaderProps: 'AccordionHeaderProps',
            AccordionTriggerProps: 'AccordionTriggerProps',
            AccordionContentProps: 'AccordionContentProps'
        },
        inlineTypes: {
            AccordionSingleProps: (part) => `Extract<${part('Root')}, { type?: "single" }>`,
            AccordionMultipleProps: (part) => `Extract<${part('Root')}, { type: "multiple" }>`
        }
    },
    AlertDialog: {
        component: 'AlertDialog',
        functionChildren: true,
        parts: {
            ...same('Trigger', 'Title', 'Description', 'Cancel', 'Action', 'Overlay'),
            Root: part('Root', { noDom: true }),
            Portal: part('Portal', { noDom: true }),
            Content: DIALOG_CONTENT
        },
        types: { AlertDialogProps: 'AlertDialogRootProps', AlertDialogContentProps: 'AlertDialogContentProps' }
    },
    AspectRatio: {
        component: 'AspectRatio',
        parts: { Root: { target: { kind: 'self' }, props: NO_AS_CHILD } },
        types: { AspectRatioProps: 'AspectRatioProps' }
    },
    Avatar: {
        component: 'Avatar',
        parts: same('Root', 'Image', 'Fallback'),
        types: { AvatarProps: 'AvatarRootProps', AvatarImageProps: 'AvatarImageProps', AvatarFallbackProps: 'AvatarFallbackProps' }
    },
    Checkbox: {
        component: 'Checkbox',
        parts: { Root: part('Root'), Indicator: part('Indicator', { props: NO_AS_CHILD }) },
        types: { CheckboxProps: 'CheckboxRootProps', CheckboxIndicatorProps: 'CheckboxIndicatorProps' },
        inlineTypes: { CheckedState: () => 'boolean | "indeterminate"' }
    },
    Collapsible: {
        component: 'Collapsible',
        parts: same('Root', 'Trigger', 'Content'),
        types: { CollapsibleProps: 'CollapsibleRootProps', CollapsibleTriggerProps: 'CollapsibleTriggerProps', CollapsibleContentProps: 'CollapsibleContentProps' }
    },
    ContextMenu: {
        component: 'ContextMenu',
        functionChildren: true,
        parts: { Root: part('Root', MENU_ROOT), ...menuParts({ defaults: [{ name: 'side', value: '"right"' }, { name: 'align', value: '"start"' }, { name: 'sideOffset', value: '2' }] }) },
        types: menuTypes('ContextMenu'),
        notes: MENU_NOTES
    },
    Dialog: {
        component: 'Dialog',
        functionChildren: true,
        parts: {
            ...same('Trigger', 'Title', 'Description', 'Close', 'Overlay'),
            Root: part('Root', { noDom: true }),
            Portal: part('Portal', { noDom: true }),
            Content: DIALOG_CONTENT
        },
        types: {
            DialogProps: 'DialogRootProps',
            DialogTriggerProps: 'DialogTriggerProps',
            DialogPortalProps: 'DialogPortalProps',
            DialogOverlayProps: 'DialogOverlayProps',
            DialogContentProps: 'DialogContentProps',
            DialogTitleProps: 'DialogTitleProps',
            DialogDescriptionProps: 'DialogDescriptionProps',
            DialogCloseProps: 'DialogCloseProps'
        },
        notes: [DIALOG_NOTE]
    },
    Direction: {
        component: 'DirectionProvider',
        parts: {
            Provider: { target: { kind: 'self' } },
            useDirection: { target: { kind: 'named', name: 'useDirection' } }
        },
        types: { DirectionProviderProps: 'DirectionProviderProps' }
    },
    DropdownMenu: {
        component: 'DropdownMenu',
        functionChildren: true,
        parts: {
            Root: part('Root', MENU_ROOT),
            ...menuParts({ defaults: [{ name: 'align', value: '"center"' }, { name: 'sideOffset', value: '0' }] })
        },
        types: menuTypes('DropdownMenu'),
        notes: MENU_NOTES
    },
    HoverCard: {
        component: 'HoverCard',
        functionChildren: true,
        parts: {
            Root: part('Root', { noDom: true, defaults: [{ name: 'openDelay', value: '700' }, { name: 'closeDelay', value: '300' }] }),
            Trigger: part('Trigger', { props: { href: warn('Rad UI\'s HoverCard.Trigger is a `span`, not a link; add `asChild` and put an `<a>` with this `href` inside') } }),
            Portal: part('Portal', { noDom: true }),
            Content: part('Content', {
                defaults: [{ name: 'sideOffset', value: '0' }],
                props: {
                    ...POPPER_NOOPS,
                    ...NO_AS_CHILD,
                    sticky: value('stickyBoolean'),
                    hideWhenDetached: NO_HIDE,
                    avoidCollisions: todo('use `collisionAvoidance` in Rad UI'),
                    collisionBoundary: ON_ROOT('collisionBoundary'),
                    collisionPadding: ON_ROOT('collisionPadding'),
                    onEscapeKeyDown: todo('Rad UI has no `onEscapeKeyDown` here; use `onOpenChange` on the Root and its `reason`'),
                    onPointerDownOutside: todo('Rad UI has no `onPointerDownOutside` here; use `onOpenChange` on the Root and its `reason`'),
                    onFocusOutside: todo('Rad UI has no `onFocusOutside` here; use `onOpenChange` on the Root and its `reason`'),
                    onInteractOutside: todo('Rad UI has no `onInteractOutside` here; use `onOpenChange` on the Root and its `reason`')
                }
            }),
            Arrow: part('Arrow')
        },
        types: { HoverCardProps: 'HoverCardRootProps', HoverCardContentProps: 'HoverCardContentProps' },
        notes: ['`HoverCard.Trigger` renders a `span`; Radix renders an `a`. A trigger with its own `href` needs `asChild` and a link inside.']
    },
    Label: {
        component: 'Label',
        parts: { Root: { target: { kind: 'self' } } },
        types: { LabelProps: 'LabelProps' }
    },
    Menubar: {
        component: 'Menubar',
        parts: {
            Root: part('Root', {
                props: {
                    value: todo('Rad UI\'s Menubar has no controlled `value`; control each Menu with `open`'),
                    defaultValue: todo('set `defaultOpen` on the Menu in Rad UI'),
                    onValueChange: todo('use `onOpenChange` on each Menu in Rad UI')
                }
            }),
            Menu: part('Menu', { ...NO_WRAPPER, props: { value: drop('only the Root\'s `value` read it') } }),
            ...menuParts({ defaults: [{ name: 'align', value: '"start"' }, { name: 'sideOffset', value: '0' }] })
        },
        types: menuTypes('Menubar'),
        notes: MENU_NOTES
    },
    NavigationMenu: {
        component: 'NavigationMenu',
        parts: {
            Root: part('Root', {
                defaults: [{ name: 'wrapper', value: 'false' }, { name: 'delay', value: '200', unless: ['delayDuration'] }],
                props: {
                    ...NO_AS_CHILD,
                    delayDuration: rename('delay'),
                    skipDelayDuration: drop('Rad UI switches between open items at once'),
                    activationMode: todo('Rad UI opens on hover and click')
                }
            }),
            List: part('List'),
            Item: part('Item', { props: NO_AS_CHILD }),
            Trigger: part('Trigger', { props: NO_AS_CHILD }),
            Content: part('Content', {
                props: {
                    ...NO_AS_CHILD,
                    ...DEFER,
                    onEscapeKeyDown: todo('Rad UI has no `onEscapeKeyDown` on this part'),
                    onPointerDownOutside: todo('Rad UI has no `onPointerDownOutside` on this part'),
                    onFocusOutside: todo('Rad UI has no `onFocusOutside` on this part'),
                    onInteractOutside: todo('Rad UI has no `onInteractOutside` on this part')
                }
            }),
            Link: part('Link', { props: { onSelect: todo('use `onClick`; set `closeOnClick={false}` to keep the panel open') } }),
            Viewport: part('Viewport', { props: { forceMount: todo('the Viewport is only in the page while a panel is open') } }),
            Indicator: part('Indicator')
        },
        types: { NavigationMenuProps: 'NavigationMenuRootProps', NavigationMenuContentProps: 'NavigationMenuContentProps', NavigationMenuLinkProps: 'NavigationMenuLinkProps' },
        notes: [
            'Items render `div`s. Radix renders `ul` and `li`.',
            'There is no `data-motion`, so panels don\'t slide from the side of the previous item. `data-state` animations work.',
            'The Root has no default `aria-label`; Radix sets "Main".'
        ]
    },
    Popover: {
        component: 'Popover',
        functionChildren: true,
        parts: {
            ...same('Trigger', 'Close', 'Arrow'),
            Title: part('Title'),
            Description: part('Description'),
            Root: part('Root', { noDom: true }),
            Anchor: part('Anchor', { props: { virtualRef: todo('pass it as `anchor` on `Popover.Content`') } }),
            Portal: part('Portal', { noDom: true }),
            Content: part('Content', {
                defaults: [{ name: 'initialFocus' }],
                props: { ...POPPER_NOOPS, ...DEFER, loopFocus: drop('Rad UI always loops') }
            })
        },
        types: { PopoverProps: 'PopoverRootProps', PopoverContentProps: 'PopoverContentProps', PopoverTriggerProps: 'PopoverTriggerProps', PopoverAnchorProps: 'PopoverAnchorProps' }
    },
    Progress: {
        component: 'Progress',
        parts: {
            Root: part('Root', {
                defaults: [{ name: 'value', value: 'null' }],
                props: { max: rename('maxValue'), getValueLabel: todo('Rad UI calls it with `(value, minValue, maxValue)`') }
            }),
            Indicator: part('Indicator')
        },
        types: { ProgressProps: 'ProgressRootProps', ProgressIndicatorProps: 'ProgressIndicatorProps' }
    },
    RadioGroup: {
        component: 'RadioGroup',
        parts: same('Root', 'Item', 'Indicator'),
        types: { RadioGroupProps: 'RadioGroupRootProps', RadioGroupItemProps: 'RadioGroupItemProps', RadioGroupIndicatorProps: 'RadioGroupIndicatorProps' }
    },
    ScrollArea: {
        component: 'ScrollArea',
        parts: {
            Root: part('Root', { style: { position: 'relative' }, props: { scrollHideDelay: drop('Rad UI has a fixed delay') } }),
            Viewport: part('Viewport', { props: { nonce: drop('no inline <style> is added'), disableImplicitContentElement: drop('Rad UI adds no such element') }, style: { overflow: 'scroll', scrollbarWidth: 'none' } }),
            Scrollbar: part('Scrollbar', {
                style: scrollbarStyle,
                addClass: { name: 'data-[state=hidden]:invisible', message: 'hide this with CSS while it has `data-state="hidden"`; Radix takes it out of the page' },
                props: { forceMount: drop('use `type="always"` on the Root') }
            }),
            Thumb: part('Thumb', { props: { forceMount: drop('use `type="always"` on the Root') } }),
            Corner: part('Corner', { style: { position: 'absolute', right: 0, bottom: 0 } })
        },
        types: { ScrollAreaProps: 'ScrollAreaRootProps', ScrollAreaViewportProps: 'ScrollAreaViewportProps', ScrollAreaScrollbarProps: 'ScrollAreaScrollbarProps' }
    },
    Select: {
        component: 'Select',
        parts: {
            ...same('Value', 'Icon', 'Separator'),
            Root: part('Root', { ...NO_WRAPPER, props: { onValueChange: value('selectValue') } }),
            Trigger: part('Trigger', { defaults: [{ name: 'keepChildren' }] }),
            Portal: part('Portal', { noDom: true }),
            Content: part('Content', {
                defaults: [{ name: 'sideOffset', value: '0' }],
                props: {
                    ...POPPER_NOOPS,
                    ...NO_AS_CHILD,
                    sticky: ON_ROOT('sticky'),
                    hideWhenDetached: ON_ROOT('hideWhenDetached'),
                    avoidCollisions: ON_ROOT('avoidCollisions'),
                    collisionBoundary: ON_ROOT('collisionBoundary'),
                    collisionPadding: ON_ROOT('collisionPadding'),
                    arrowPadding: drop('there is no arrow'),
                    onCloseAutoFocus: todo('use `finalFocus` on the Root'),
                    onEscapeKeyDown: todo('use `onOpenChange` on the Root and its `reason`'),
                    onPointerDownOutside: todo('use `onOpenChange` on the Root and its `reason`')
                }
            }),
            Viewport: {
                target: { kind: 'element', tag: 'div' },
                props: { ...NO_AS_CHILD, nonce: drop('no inline <style> is added') },
                dropClasses: /^h-(\[var\(--radix-select-trigger-height\)\]|\(--radix-select-trigger-height\)|\[--radix-select-trigger-height\])$/
            },
            Group: part('Group', { props: NO_AS_CHILD }),
            Label: part('GroupLabel'),
            Item: part('Item', { props: { ...NO_AS_CHILD, textValue: todo('Rad UI\'s `label` is used for typeahead and is also shown in the trigger') } }),
            ItemText: part('ItemText', { props: NO_AS_CHILD }),
            ItemIndicator: part('ItemIndicator', { props: NO_AS_CHILD }),
            ScrollUpButton: part('ScrollUpArrow'),
            ScrollDownButton: part('ScrollDownArrow')
        },
        types: {
            SelectProps: 'SelectRootProps',
            SelectTriggerProps: 'SelectTriggerProps',
            SelectValueProps: 'SelectValueProps',
            SelectContentProps: 'SelectContentProps',
            SelectItemProps: 'SelectItemProps'
        },
        notes: [
            'Whether the list opens over or under the trigger is `alignItemWithTrigger` on the Root, not `position` on the Content. It is set where the two are in one file; check the others.',
        ]
    },
    Separator: {
        component: 'Separator',
        parts: { Root: { target: { kind: 'self' } } },
        types: { SeparatorProps: 'SeparatorProps' }
    },
    Slider: {
        component: 'Slider',
        parts: {
            Root: part('Root', {
                style: { touchAction: 'none' },
                defaults: [{ name: 'thumbAlignment', value: '"edge"' }, { name: 'thumbCollisionBehavior', value: '"swap"' }],
                props: {
                    ...NO_AS_CHILD,
                    onValueChange: value('sliderValue'),
                    onValueCommit: value('sliderValue'),
                    minStepsBetweenThumbs: rename('minStepsBetweenValues'),
                    preserveThumbOrder: todo('set `thumbCollisionBehavior="none"` in Rad UI'),
                    inverted: todo('Rad UI has no `inverted`; map the value yourself (`max - value`)')
                }
            }),
            Track: part('Track', { props: NO_AS_CHILD }),
            Range: part('Range', { props: { ...NO_AS_CHILD, origin: todo('Rad UI\'s range always starts at `min`') } }),
            Thumb: part('Thumb', { props: { name: todo('set `name` on the Root in Rad UI') } })
        },
        types: { SliderProps: 'SliderRootProps', SliderTrackProps: 'SliderTrackProps', SliderRangeProps: 'SliderRangeProps', SliderThumbProps: 'SliderThumbProps' },
        notes: ['Rad UI assumes a 20px thumb. For another size set `--rad-slider-thumb-size` on the Root.']
    },
    Slot: {
        component: 'Slot',
        parts: { Root: { target: { kind: 'self' } } },
        types: { SlotProps: 'SlotProps' }
    },
    Switch: {
        component: 'Switch',
        parts: same('Root', 'Thumb'),
        types: { SwitchProps: 'SwitchRootProps', SwitchThumbProps: 'SwitchThumbProps' }
    },
    Tabs: {
        component: 'Tabs',
        parts: { ...same('Root', 'Trigger', 'Content'), List: part('List', { props: { loop: value('loopTrue') } }) },
        types: { TabsProps: 'TabRootProps', TabsListProps: 'TabListProps', TabsTriggerProps: 'TabTriggerProps', TabsContentProps: 'TabContentProps' }
    },
    Toggle: {
        component: 'Toggle',
        parts: { Root: { target: { kind: 'self' } } },
        types: { ToggleProps: 'ToggleProps' }
    },
    ToggleGroup: {
        component: 'ToggleGroup',
        parts: { Root: part('Root', { props: { onValueChange: value('singleToggleValue') } }), Item: part('Item') },
        types: { ToggleGroupSingleProps: 'ToggleGroupRootProps', ToggleGroupMultipleProps: 'ToggleGroupRootProps', ToggleGroupItemProps: 'ToggleGroupItemProps' },
        notes: ['With `type="single"` the group is announced as toggle buttons, not as radio buttons.']
    },
    Toolbar: {
        component: 'Toolbar',
        parts: {
            ...same('Separator', 'Button', 'Link', 'ToggleItem'),
            Root: part('Root', { defaults: [{ name: 'loop' }] }),
            ToggleGroup: part('ToggleGroup', { props: { ...NO_AS_CHILD, onValueChange: value('singleToggleValue'), orientation: todo('it follows the Root in Rad UI'), loop: todo('it follows the Root in Rad UI'), rovingFocus: todo('its items are always part of the toolbar\'s arrow keys') } })
        },
        types: { ToolbarProps: 'ToolbarRootProps', ToolbarButtonProps: 'ToolbarButtonProps', ToolbarLinkProps: 'ToolbarLinkProps' }
    },
    Tooltip: {
        component: 'Tooltip',
        functionChildren: true,
        parts: {
            Provider: part('Provider', {
                noDom: true,
                defaults: [{ name: 'openDelay', value: '700', unless: ['delayDuration'] }],
                props: {
                    delayDuration: rename('openDelay'),
                    skipDelayDuration: rename('timeout'),
                    disableHoverableContent: todo('set `disableHoverablePopup` on each Root in Rad UI')
                }
            }),
            Root: part('Root', { noDom: true, props: { delayDuration: rename('openDelay'), disableHoverableContent: rename('disableHoverablePopup') } }),
            Trigger: part('Trigger'),
            Portal: part('Portal', { noDom: true, props: { forceMount: todo('Rad UI\'s Tooltip can\'t stay mounted; it already waits for CSS exit animations') } }),
            Content: part('Content', {
                defaults: [{ name: 'sideOffset', value: '0' }],
                props: {
                    ...POPPER_NOOPS,
                    sticky: value('stickyBoolean'),
                    hideWhenDetached: NO_HIDE,
                    avoidCollisions: todo('use `collisionAvoidance` in Rad UI'),
                    collisionBoundary: ON_ROOT('collisionBoundary'),
                    collisionPadding: ON_ROOT('collisionPadding'),
                    forceMount: todo('Rad UI\'s Tooltip can\'t stay mounted; it already waits for CSS exit animations'),
                    onEscapeKeyDown: todo('use `onOpenChange` on the Root and its `reason`'),
                    onPointerDownOutside: todo('use `onOpenChange` on the Root and its `reason`')
                }
            }),
            Arrow: part('Arrow')
        },
        types: { TooltipProps: 'TooltipRootProps', TooltipProviderProps: 'TooltipProviderProps', TooltipTriggerProps: 'TooltipTriggerProps', TooltipContentProps: 'TooltipContentProps' },
        notes: ['`data-state` is `open` or `closed`. Radix\'s `delayed-open` and `instant-open` are rewritten to `open`; `data-instant` marks the instant case.']
    },
    VisuallyHidden: {
        component: 'VisuallyHidden',
        parts: { Root: { target: { kind: 'self' } } },
        types: { VisuallyHiddenProps: 'VisuallyHiddenProps' }
    }
};

/** Radix packages Rad UI has nothing for. They stay as they are and are only reported. */
export const NO_EQUIVALENT: Record<string, string> = {
    Toast: 'Rad UI\'s Toast is driven by a toast manager, not by `open` state on each toast',
    Form: 'Rad UI\'s Form and Field have a different model (one `errors` object, no `match`)',
    AccessibleIcon: 'use an `aria-hidden` icon next to `VisuallyHidden` text',
    Portal: 'Rad UI has no standalone Portal; use `createPortal`',
    PasswordToggleField: 'Rad UI has no password toggle field',
    OneTimePasswordField: 'Rad UI\'s OTPField covers this, but it is laid out differently',
    DismissableLayer: 'internal Radix helper',
    unstable_DismissableLayer: 'internal Radix helper',
    FocusScope: 'internal Radix helper',
    FocusGuards: 'internal Radix helper',
    Presence: 'internal Radix helper',
    Popper: 'internal Radix helper',
    Primitive: 'internal Radix helper',
    Menu: 'internal Radix helper',
    Collection: 'internal Radix helper',
    ComposeRefs: 'Rad UI exports `composeRefs` from `@radui/ui/Slot`',
    Context: 'internal Radix helper',
    Id: 'React has `useId`',
    RovingFocus: 'internal Radix helper',
    UseControllableState: 'internal Radix helper',
    UseCallbackRef: 'internal Radix helper',
    UseLayoutEffect: 'internal Radix helper',
    UseSize: 'internal Radix helper',
    UsePrevious: 'internal Radix helper',
    UseEscapeKeydown: 'internal Radix helper'
};

/** `@radix-ui/react-alert-dialog` to `AlertDialog`. */
export const primitiveFromPackage = (specifier: string): string | null => {
    const match = specifier.match(/^@radix-ui\/react-([a-z-]+)$/);
    if (!match || match[1] === 'icons') return null;
    return match[1].split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join('');
};

/** `DialogTrigger` and `Trigger` are the same export in Radix. */
export const partName = (primitive: string, exported: string): string => {
    if (PRIMITIVES[primitive]?.parts[exported]) return exported;
    if (exported === primitive) return 'Root';
    if (exported.startsWith(primitive)) return exported.slice(primitive.length);
    return exported;
};

const POPUPS = 'popover|dropdown-menu|context-menu|menubar|hover-card|tooltip|select|popper';

/**
 * Radix CSS variables and the state values that differ, wherever they appear as text. The sizes of
 * accordion, collapsible and navigation panels aren't here: Rad UI also sets those under Radix's
 * names, which animation plugins such as `tw-animate-css` read.
 */
export const TEXT_RULES: Array<{ pattern: RegExp; replace: (match: RegExpExecArray) => string; primitive: (match: RegExpExecArray) => string }> = [
    { pattern: new RegExp(`--radix-(${POPUPS})-(?:content-)?available-(width|height)`, 'g'), replace: (m) => `--rad-ui-floating-available-${m[2]}`, primitive: (m) => pascal(m[1]) },
    { pattern: new RegExp(`--radix-(${POPUPS})-(?:content-)?transform-origin`, 'g'), replace: () => '--rad-ui-floating-transform-origin', primitive: (m) => pascal(m[1]) },
    { pattern: new RegExp(`--radix-(${POPUPS})-(?:trigger|anchor)-(width|height)`, 'g'), replace: (m) => `--rad-ui-floating-reference-${m[2]}`, primitive: (m) => pascal(m[1]) },
    { pattern: /(data-(?:\[state=|state=["']?))(?:delayed|instant)-open/g, replace: (m) => `${m[1]}open`, primitive: () => 'Tooltip' }
];

/** Radix hooks into its own DOM that Rad UI doesn't have. */
export const MANUAL_TEXT = /data-radix-[a-z-]+/g;

export const pascal = (name: string) => name.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join('');
