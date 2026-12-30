import React from 'react';
import Accordion from '~/components/ui/Accordion/Accordion';
import AlertDialog from '~/components/ui/AlertDialog/AlertDialog';
import AspectRatio from '~/components/ui/AspectRatio/AspectRatio';
import Autocomplete from '~/components/ui/Autocomplete/Autocomplete';
import Avatar from '~/components/ui/Avatar/Avatar';
import AvatarGroup from '~/components/ui/AvatarGroup/AvatarGroup';
import Badge from '~/components/ui/Badge/Badge';
import BlockQuote from '~/components/ui/BlockQuote/BlockQuote';
import Breadcrumb from '~/components/ui/Breadcrumb/Breadcrumb';
import Button from '~/components/ui/Button/Button';
import Calendar from '~/components/ui/Calendar/Calendar';
import Callout from '~/components/ui/Callout/Callout';
import Card from '~/components/ui/Card/Card';
import Checkbox from '~/components/ui/Checkbox/Checkbox';
import CheckboxCards from '~/components/ui/CheckboxCards/CheckboxCards';
import CheckboxGroup from '~/components/ui/CheckboxGroup/CheckboxGroup';
import Code from '~/components/ui/Code/Code';
import Collapsible from '~/components/ui/Collapsible/Collapsible';
import Combobox from '~/components/ui/Combobox/Combobox';
import Command from '~/components/ui/Command/Command';
import ContextMenu from '~/components/ui/ContextMenu/ContextMenu';
import DataGrid from '~/components/ui/DataGrid/DataGrid';
import DataList from '~/components/ui/DataList/DataList';
import DateField from '~/components/ui/DateField/DateField';
import DatePicker from '~/components/ui/DatePicker/DatePicker';
import Dialog from '~/components/ui/Dialog/Dialog';
import DirectionProvider from '~/components/ui/DirectionProvider/DirectionProvider';
import Disclosure from '~/components/ui/Disclosure/Disclosure';
import Drawer from '~/components/ui/Drawer/Drawer';
import DropdownMenu from '~/components/ui/DropdownMenu/DropdownMenu';
import Em from '~/components/ui/Em/Em';
import Field from '~/components/ui/Field/Field';
import Fieldset from '~/components/ui/Fieldset/Fieldset';
import Form from '~/components/ui/Form/Form';
import Heading from '~/components/ui/Heading/Heading';
import HoverCard from '~/components/ui/HoverCard/HoverCard';
import Kbd from '~/components/ui/Kbd/Kbd';
import Label from '~/components/ui/Label/Label';
import Link from '~/components/ui/Link/Link';
import LiveRegion from '~/components/ui/LiveRegion/LiveRegion';
import Menubar from '~/components/ui/Menubar/Menubar';
import Meter from '~/components/ui/Meter/Meter';
import Minimap from '~/components/ui/Minimap/Minimap';
import NavigationMenu from '~/components/ui/NavigationMenu/NavigationMenu';
import NumberField from '~/components/ui/NumberField/NumberField';
import OTPField from '~/components/ui/OTPField/OTPField';
import Popover from '~/components/ui/Popover/Popover';
import Progress from '~/components/ui/Progress/Progress';
import Quote from '~/components/ui/Quote/Quote';
import Radio from '~/components/ui/Radio/Radio';
import RadioCards from '~/components/ui/RadioCards/RadioCards';
import RadioGroup from '~/components/ui/RadioGroup/RadioGroup';
import ScrollArea from '~/components/ui/ScrollArea/ScrollArea';
import Select from '~/components/ui/Select/Select';
import Separator from '~/components/ui/Separator/Separator';
import Skeleton from '~/components/ui/Skeleton/Skeleton';
import Slider from '~/components/ui/Slider/Slider';
import Slot from '~/components/ui/Slot/Slot';
import Spinner from '~/components/ui/Spinner/Spinner';
import Splitter from '~/components/ui/Splitter/Splitter';
import Steps from '~/components/ui/Steps/Steps';
import Strong from '~/components/ui/Strong/Strong';
import Switch from '~/components/ui/Switch/Switch';
import TabNav from '~/components/ui/TabNav/TabNav';
import Table from '~/components/ui/Table/Table';
import Tabs from '~/components/ui/Tabs/Tabs';
import Text from '~/components/ui/Text/Text';
import TextArea from '~/components/ui/TextArea/TextArea';
import TextField from '~/components/ui/TextField/TextField';
import Theme from '~/components/ui/Theme/Theme';
import Toast from '~/components/ui/Toast/Toast';
import Toggle from '~/components/ui/Toggle/Toggle';
import ToggleGroup from '~/components/ui/ToggleGroup/ToggleGroup';
import Toolbar from '~/components/ui/Toolbar/Toolbar';
import Tooltip from '~/components/ui/Tooltip/Tooltip';
import Tree from '~/components/ui/Tree/Tree';
import VisuallyHidden from '~/components/ui/VisuallyHidden/VisuallyHidden';
import { logged, Part, usePartProps } from './harness';

/** Props the query string passes to a fixture's root: `disabled`, `readOnly`, `required`, `name` and so on. */
export type RootProps = Record<string, any>;

const letters = ['Apple', 'Banana', 'Cherry'];
const threeWords = ['one', 'two', 'three'];

const MenuItems = ({ of: Menu }: { of: any }) => (
    <>
        <Part of={Menu.Item} part="item-new" as="button" label="New" onSelect={() => logged('select-new')(1)}>New</Part>
        <Part of={Menu.Item} part="item-disabled" label="Off" disabled onSelect={() => logged('select-off')(1)}>Off</Part>
        <Part of={Menu.CheckboxItem} part="item-check" label="Grid" onCheckedChange={logged('checked')}>Grid</Part>
        <Menu.RadioGroup defaultValue="s" onValueChange={logged('radio')}>
            <Part of={Menu.RadioItem} part="item-small" value="s" label="Small">Small</Part>
            <Part of={Menu.RadioItem} part="item-large" value="l" label="Large">Large</Part>
        </Menu.RadioGroup>
        <Menu.Separator />
        <Menu.Sub onOpenChange={logged('sub-open')}>
            <Part of={Menu.SubTrigger} part="sub-trigger" label="More">More</Part>
            <Menu.Portal>
                <Part of={Menu.Content} part="sub-content">
                    <Part of={Menu.Item} part="sub-item" label="Deep" onSelect={() => logged('select-deep')(1)}>Deep</Part>
                </Part>
            </Menu.Portal>
        </Menu.Sub>
        <Part of={Menu.LinkItem} part="item-link" as="a" href="#linked" label="Visit">Visit</Part>
    </>
);

const ComboItems = ({ of: Box }: { of: any }) => (
    <>
        {letters.map((word) => (
            <Part key={word} of={Box.Item} part={`option-${word}`} value={word} onFocus={undefined}>{word}</Part>
        ))}
        <Part of={Box.Item} part="option-off" value="Off" disabled>Off</Part>
    </>
);

const ToastList = () => {
    const { toasts } = Toast.useToastManager();
    return (
        <Toast.Portal>
            <Part of={Toast.Viewport} part="viewport">
                {toasts.map((toast: any) => (
                    <Toast.Root key={toast.id} toast={toast}>
                        <Toast.Content>
                            <Toast.Title>{toast.title}</Toast.Title>
                            <Toast.Description>{toast.description}</Toast.Description>
                            <Part of={Toast.Close} part="toast-close" aria-label="Close">x</Part>
                        </Toast.Content>
                    </Toast.Root>
                ))}
            </Part>
        </Toast.Portal>
    );
};
const ToastTrigger = () => {
    const manager = Toast.useToastManager();
    return <button data-testid="add" onClick={() => manager.add({ title: 'Saved', description: 'All good', duration: 60000 } as any)}>Add</button>;
};

const ComboboxFixture = (props: RootProps) => {
    const searchProps = usePartProps('search', { 'aria-label': 'Search fruit' });
    return (
        <Combobox.Root onValueChange={logged('value')} onOpenChange={logged('open')} {...props}>
            <Part of={Combobox.Trigger} part="trigger" aria-label="Fruit"><Combobox.Value placeholder="Pick" /></Part>
            <Combobox.Portal>
                <Combobox.Content>
                    <Combobox.Search {...searchProps} />
                    <ComboItems of={Combobox} />
                    <Combobox.Empty>None</Combobox.Empty>
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    );
};

const PEOPLE = [{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Bo' }];
const PEOPLE_COLUMNS = [
    { id: 'pick', label: 'Selection', header: <DataGrid.SelectAllCheckbox />, cell: ({ row }: { row: { name: string } }) => <DataGrid.RowCheckbox aria-label={`Select ${row.name}`} /> },
    { id: 'name', header: 'Name', accessor: 'name' as const, rowHeader: true, sortable: true, resizable: true }
];

/** One small, complete example of every component in src/components/ui. */
export const fixtures: Record<string, (props: RootProps) => React.ReactElement> = {
    Accordion: (props) => (
        <Accordion.Root type="single" collapsible onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => (
                <Accordion.Item key={word} value={word} disabled={word === 'two' && props['data-two-disabled'] === '1'}>
                    <Accordion.Header><Part of={Accordion.Trigger} part={`trigger-${word}`} as="button">{word}</Part></Accordion.Header>
                    <Part of={Accordion.Content} part={`content-${word}`}>Body {word} <a href="#in">link</a></Part>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    ),
    AlertDialog: (props) => (
        <AlertDialog.Root onOpenChange={logged('open')} {...props}>
            <Part of={AlertDialog.Trigger} part="trigger" as="button">Delete</Part>
            <AlertDialog.Portal>
                <Part of={AlertDialog.Overlay} part="overlay" className="overlay" />
                <Part of={AlertDialog.Content} part="content" className="modal">
                    <AlertDialog.Title>Sure?</AlertDialog.Title>
                    <AlertDialog.Description>It goes away.</AlertDialog.Description>
                    <Part of={AlertDialog.Cancel} part="cancel" as="button">No</Part>
                    <Part of={AlertDialog.Action} part="action" as="button">Yes</Part>
                </Part>
            </AlertDialog.Portal>
        </AlertDialog.Root>
    ),
    AspectRatio: (props) => <AspectRatio ratio="16/9" {...props}><div>Sized</div></AspectRatio>,
    Autocomplete: (props) => (
        <Autocomplete.Root onValueChange={logged('value')} onOpenChange={logged('open')} {...props}>
            <Part of={Autocomplete.Input} part="input" aria-label="Fruit" />
            <Part of={Autocomplete.Clear} part="clear">x</Part>
            <Autocomplete.Portal>
                <Autocomplete.Content><ComboItems of={Autocomplete} /><Autocomplete.Empty>None</Autocomplete.Empty></Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    ),
    Avatar: (props) => <Avatar.Root {...props}><Avatar.Image src="data:," alt="Ada" /><Avatar.Fallback>AL</Avatar.Fallback></Avatar.Root>,
    AvatarGroup: () => <AvatarGroup.Root><AvatarGroup.Item><AvatarGroup.Avatar src="data:," alt="Ada" /><AvatarGroup.Fallback>AL</AvatarGroup.Fallback></AvatarGroup.Item></AvatarGroup.Root>,
    Badge: (props) => <Part of={Badge} part="badge" {...props}>New</Part>,
    BlockQuote: (props) => <BlockQuote {...props}>Quoted</BlockQuote>,
    Breadcrumb: () => (
        <Breadcrumb.Root>
            <Breadcrumb.List>
                <Breadcrumb.Item><Breadcrumb.Link href="#home">Home</Breadcrumb.Link></Breadcrumb.Item>
                <Breadcrumb.Separator />
                <Breadcrumb.Item><Breadcrumb.Page>Here</Breadcrumb.Page></Breadcrumb.Item>
            </Breadcrumb.List>
        </Breadcrumb.Root>
    ),
    Button: (props) => <Part of={Button} part="button" as="a" asProps={{ href: '#go' }} onClick={() => logged('press')(1)} {...props}>Press</Part>,
    Calendar: (props) => (
        <Part of={Calendar.Root} part="calendar" aria-label="Visit" locale="en-US" defaultValue="2026-07-09" onValueChange={logged('value')} {...props}>
            <Part of={Calendar.Previous} part="previous" as="button">‹</Part>
            <Calendar.MonthSelect />
            <Calendar.YearSelect />
            <Part of={Calendar.Next} part="next" as="button">›</Part>
            <Calendar.Heading />
            <Part of={Calendar.Grid} part="grid" />
        </Part>
    ),
    Callout: () => <Callout.Root><Callout.Icon>i</Callout.Icon><Callout.Text>Heads up</Callout.Text></Callout.Root>,
    Card: () => <Card.Root><Card.Header><Card.Title>T</Card.Title><Card.Description>D</Card.Description></Card.Header><Card.Content>Body</Card.Content><Card.Footer>F</Card.Footer></Card.Root>,
    Checkbox: (props) => <Part of={Checkbox.Root} part="checkbox" aria-label="Terms" onCheckedChange={logged('checked')} {...props}><Checkbox.Indicator>x</Checkbox.Indicator></Part>,
    CheckboxCards: (props) => (
        <CheckboxCards.Root aria-label="Plans" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => (
                <Part key={word} of={CheckboxCards.Item} part={`item-${word}`} value={word}><CheckboxCards.Content><CheckboxCards.Indicator /></CheckboxCards.Content>{word}</Part>
            ))}
        </CheckboxCards.Root>
    ),
    CheckboxGroup: (props) => (
        <CheckboxGroup.Root aria-label="Extras" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => (
                <CheckboxGroup.Label key={word}>
                    <Part of={CheckboxGroup.Trigger} part={`item-${word}`} value={word}><CheckboxGroup.Indicator /></Part>
                    <span data-testid={`label-${word}`}>{word}</span>
                </CheckboxGroup.Label>
            ))}
        </CheckboxGroup.Root>
    ),
    Code: (props) => <Code {...props}>let a</Code>,
    Collapsible: (props) => (
        <Collapsible.Root onOpenChange={logged('open')} {...props}>
            <Part of={Collapsible.Trigger} part="trigger" as="button">More</Part>
            <Part of={Collapsible.Content} part="content">Body <a href="#in">link</a></Part>
        </Collapsible.Root>
    ),
    Combobox: (props) => <ComboboxFixture {...props} />,
    Command: (props) => (
        <Command label="Commands" {...props}>
            <Part of={Command.Input} part="input" onValueChange={logged('search')} />
            <Command.List>
                <Command.Empty>None</Command.Empty>
                {letters.map((word) => <Part key={word} of={Command.Item} part={`option-${word}`} value={word} onSelect={logged('select')}>{word}</Part>)}
            </Command.List>
        </Command>
    ),
    ContextMenu: (props) => (
        <ContextMenu.Root onOpenChange={logged('open')} {...props}>
            <Part of={ContextMenu.Trigger} part="trigger">Right click here</Part>
            <ContextMenu.Portal><Part of={ContextMenu.Content} part="content"><MenuItems of={ContextMenu} /></Part></ContextMenu.Portal>
        </ContextMenu.Root>
    ),
    DataGrid: (props) => (
        <Part of={DataGrid.Root} part="grid" aria-label="People" rows={PEOPLE} columns={PEOPLE_COLUMNS} selectionMode="multiple" defaultSelectedRows={['a']} {...props}>
            <Part of={DataGrid.Header} part="header" />
            <Part of={DataGrid.Body} part="body" />
        </Part>
    ),
    DateField: (props) => (
        <Part of={DateField.Root} part="date-field" aria-label="Birthday" locale="en-US" name="birthday" defaultValue="2026-07-09" onValueChange={logged('value')} {...props}>
            <Part of={DateField.Segments} part="segments" />
            <Part of={DateField.Clear} part="clear" as="button">Clear</Part>
        </Part>
    ),
    DatePicker: (props) => (
        <DatePicker.Root aria-label="Visit" locale="en-US" defaultValue="2026-07-09" onOpenChange={logged('open')} onValueChange={logged('value')} {...props}>
            <Part of={DatePicker.Input} part="input" />
            <Part of={DatePicker.Trigger} part="trigger" as="button">Pick</Part>
            <Part of={DatePicker.Clear} part="clear" as="button">Clear</Part>
            <DatePicker.Portal>
                <Part of={DatePicker.Content} part="content">
                    <DatePicker.Calendar><Calendar.Heading /><Calendar.Grid /></DatePicker.Calendar>
                </Part>
            </DatePicker.Portal>
        </DatePicker.Root>
    ),
    DataList: () => <DataList.Root><DataList.Item><DataList.Label>Name</DataList.Label><DataList.Value>Ada</DataList.Value></DataList.Item></DataList.Root>,
    Dialog: (props) => (
        <Dialog.Root onOpenChange={logged('open')} {...props}>
            <Part of={Dialog.Trigger} part="trigger" as="button">Open</Part>
            <Dialog.Portal>
                <Part of={Dialog.Overlay} part="overlay" className="overlay" />
                <Part of={Dialog.Content} part="content" className="modal">
                    <Dialog.Title>Title</Dialog.Title>
                    <Dialog.Description>Words to select</Dialog.Description>
                    <input data-testid="first" aria-label="First" />
                    <Part of={Dialog.Close} part="close" as="button">Close</Part>
                </Part>
            </Dialog.Portal>
        </Dialog.Root>
    ),
    DirectionProvider: () => <DirectionProvider dir="rtl"><ToggleGroup.Root aria-label="View"><ToggleGroup.Item value="a">A</ToggleGroup.Item><ToggleGroup.Item value="b">B</ToggleGroup.Item></ToggleGroup.Root></DirectionProvider>,
    Disclosure: (props) => (
        <Disclosure.Root {...props}>
            {threeWords.map((word) => (
                <Disclosure.Item key={word} value={word as any}>
                    <Part of={Disclosure.Trigger} part={`trigger-${word}`}>{word}</Part>
                    <Part of={Disclosure.Content} part={`content-${word}`}>Body {word}</Part>
                </Disclosure.Item>
            ))}
        </Disclosure.Root>
    ),
    Drawer: (props) => (
        <Drawer.Root swipeDirection="down" onOpenChange={logged('open')} {...props}>
            <Part of={Drawer.Trigger} part="trigger" as="button">Open</Part>
            <Part of={Drawer.SwipeZone} part="swipe-zone" />
            <Drawer.Portal>
                <Part of={Drawer.Overlay} part="overlay" className="overlay" />
                <Part of={Drawer.Content} part="content" className="drawer">
                    <Drawer.Handle />
                    <Drawer.Title>Title</Drawer.Title>
                    <Drawer.Description>Words</Drawer.Description>
                    <input data-testid="first" aria-label="First" />
                    <Part of={Drawer.Close} part="close" as="button">Close</Part>
                </Part>
            </Drawer.Portal>
        </Drawer.Root>
    ),
    DropdownMenu: (props) => (
        <DropdownMenu.Root onOpenChange={logged('open')} {...props}>
            <Part of={DropdownMenu.Trigger} part="trigger" as="button">Menu</Part>
            <DropdownMenu.Portal><Part of={DropdownMenu.Content} part="content"><MenuItems of={DropdownMenu} /></Part></DropdownMenu.Portal>
        </DropdownMenu.Root>
    ),
    Em: () => <Em>Stress</Em>,
    Field: (props) => (
        <Field.Root name="email" {...props}>
            <Part of={Field.Label} part="label">Email</Part>
            <Part of={Field.Control} part="control" onValueChange={logged('value')} />
            <Field.Description>We reply here.</Field.Description>
            <Field.Error />
        </Field.Root>
    ),
    Fieldset: (props) => <Fieldset.Root {...props}><Fieldset.Legend>Address</Fieldset.Legend><Fieldset.Description>Where</Fieldset.Description><input aria-label="Street" data-testid="street" /></Fieldset.Root>,
    Form: (props) => <Form onSubmit={(event: React.FormEvent) => { event.preventDefault(); logged('submit')(1); }} {...props}><Field.Root name="email" required><Field.Label>Email</Field.Label><Field.Control data-testid="control" /><Field.Error /></Field.Root><button data-testid="own-submit">Send</button></Form>,
    Heading: () => <Heading as="h2">Head</Heading>,
    HoverCard: (props) => (
        <HoverCard.Root openDelay={0} closeDelay={150} onOpenChange={logged('open')} {...props}>
            <Part of={HoverCard.Trigger} part="trigger" as="a" asProps={{ href: '#who' }}>{'@radui'}</Part>
            <HoverCard.Portal><Part of={HoverCard.Content} part="content" aria-label="Profile">A card <a href="#more">more</a></Part></HoverCard.Portal>
        </HoverCard.Root>
    ),
    Kbd: () => <Kbd>K</Kbd>,
    Label: (props) => <><Part of={Label} part="label" htmlFor="labelled" {...props}>Name</Part><input id="labelled" data-testid="labelled" /></>,
    Link: (props) => <Part of={Link} part="link" as="a" href="#there" {...props}>Go</Part>,
    LiveRegion: () => <LiveRegion>Quiet</LiveRegion>,
    Menubar: (props) => (
        <Menubar.Root aria-label="App" {...props}>
            {['File', 'Edit'].map((word) => (
                <Menubar.Menu key={word} onOpenChange={logged(`open-${word}`)}>
                    <Part of={Menubar.Trigger} part={`trigger-${word}`}>{word}</Part>
                    <Menubar.Portal>
                        <Part of={Menubar.Content} part={`content-${word}`}>{word === 'File' ? <MenuItems of={Menubar} /> : <Part of={Menubar.Item} part="item-copy" label="Copy" onSelect={() => logged('select-copy')(1)}>Copy</Part>}</Part>
                    </Menubar.Portal>
                </Menubar.Menu>
            ))}
        </Menubar.Root>
    ),
    Meter: (props) => <Meter.Root aria-label="Storage" value={72} minValue={0} maxValue={100} {...props}><Meter.Track><Meter.Indicator /></Meter.Track></Meter.Root>,
    Minimap: () => (
        <Minimap.Provider scrollable style={{ height: 200, overflowY: 'auto', display: 'flex' }}>
            <Minimap.Root>
                {threeWords.map((word) => <Part key={word} of={Minimap.Item} part={`item-${word}`} value={word} aria-label={word}><Minimap.Track><Minimap.Bubble>{word}</Minimap.Bubble><Minimap.Line /></Minimap.Track></Part>)}
            </Minimap.Root>
            <div data-testid="sections">{threeWords.map((word) => <Minimap.Waypoint key={word} value={word}><div style={{ height: 400 }}>{word}</div></Minimap.Waypoint>)}</div>
        </Minimap.Provider>
    ),
    NavigationMenu: (props) => (
        <NavigationMenu.Root aria-label="Main" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => (
                <NavigationMenu.Item key={word} value={word}>
                    <Part of={NavigationMenu.Trigger} part={`trigger-${word}`}>{word}</Part>
                    <Part of={NavigationMenu.Content} part={`content-${word}`}><Part of={NavigationMenu.Link} part={`link-${word}`} href={`#${word}`}>{word} link</Part></Part>
                </NavigationMenu.Item>
            ))}
        </NavigationMenu.Root>
    ),
    NumberField: (props) => (
        <NumberField.Root onValueChange={logged('value')} defaultValue={3} min={0} max={10} {...props}>
            <Part of={NumberField.Decrement} part="decrement">-</Part>
            <Part of={NumberField.Input} part="input" aria-label="Quantity" />
            <Part of={NumberField.Increment} part="increment">+</Part>
        </NumberField.Root>
    ),
    OTPField: (props) => (
        <OTPField.Root length={4} aria-label="Code" onValueChange={logged('value')} {...props}>
            {[0, 1, 2, 3].map((slot) => <Part key={slot} of={OTPField.Input} part={`slot-${slot}`} />)}
        </OTPField.Root>
    ),
    Popover: (props) => (
        <Popover.Root onOpenChange={logged('open')} {...props}>
            <Part of={Popover.Trigger} part="trigger" as="button">Open</Part>
            <Popover.Portal>
                <Part of={Popover.Content} part="content" aria-label="Options">
                    <input data-testid="first" aria-label="First" />
                    <Part of={Popover.Close} part="close" as="button">Close</Part>
                </Part>
            </Popover.Portal>
        </Popover.Root>
    ),
    Progress: (props) => <Progress.Root value={40} {...props}><Progress.Label>Upload</Progress.Label><Progress.Value /><Progress.Track><Progress.Indicator /></Progress.Track></Progress.Root>,
    Quote: () => <Quote>Said</Quote>,
    Radio: (props) => (
        <>{threeWords.map((word) => <label key={word}><Part of={Radio} part={`item-${word}`} id={`radio-${word}`} value={word} onChange={() => logged('value')(word)} name="shared" {...props} />{word}</label>)}</>
    ),
    RadioCards: (props) => (
        <RadioCards.Root aria-label="Plan" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => <Part key={word} of={RadioCards.Item} part={`item-${word}`} as="button" value={word}>{word}</Part>)}
        </RadioCards.Root>
    ),
    RadioGroup: (props) => (
        <RadioGroup.Root aria-label="Size" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => (
                <RadioGroup.Label key={word}><Part of={RadioGroup.Item} part={`item-${word}`} value={word}><RadioGroup.Indicator /></Part><span data-testid={`label-${word}`}>{word}</span></RadioGroup.Label>
            ))}
        </RadioGroup.Root>
    ),
    ScrollArea: (props) => (
        <ScrollArea.Root className="scroll-area" type="always" {...props}>
            <Part of={ScrollArea.Viewport} part="viewport" className="scroll-viewport"><div style={{ height: 1000, width: 100 }}>Tall</div></Part>
            <Part of={ScrollArea.Scrollbar} part="scrollbar" className="scrollbar" orientation="vertical"><Part of={ScrollArea.Thumb} part="thumb" className="scroll-thumb" /></Part>
        </ScrollArea.Root>
    ),
    Select: (props) => (
        <Select.Root onValueChange={logged('value')} onOpenChange={logged('open')} {...props}>
            <Part of={Select.Trigger} part="trigger" aria-label="Fruit"><Select.Value placeholder="Pick" /></Part>
            <Select.Portal><Select.Content><ComboItems of={Select} /></Select.Content></Select.Portal>
        </Select.Root>
    ),
    Separator: (props) => <Separator {...props} />,
    Skeleton: () => <Skeleton loading>Wait</Skeleton>,
    Slider: (props) => (
        <Part of={Slider.Root} part="root" className="slider" defaultValue={50} onValueChange={logged('value')} onValueCommit={logged('commit')} {...props}>
            <Slider.Track><Slider.Range>{[props.defaultValue ?? 0].flat().map((_: unknown, index: number) => <Part key={index} of={Slider.Thumb} part={`thumb-${index}`} className="slider-thumb" aria-label={`Volume ${index}`} />)}</Slider.Range></Slider.Track>
        </Part>
    ),
    Slot: () => <Part of={Slot} part="slot"><button>Slotted</button></Part>,
    Spinner: () => <Spinner aria-label="Loading" />,
    Splitter: (props) => (
        <Splitter.Root orientation="horizontal" style={{ width: 400, height: 100 }} {...props}>
            <Splitter.Panel index={0}>Left</Splitter.Panel>
            <Part of={Splitter.Handle} part="handle" index={0} className="splitter-handle" />
            <Splitter.Panel index={1}>Right</Splitter.Panel>
        </Splitter.Root>
    ),
    Steps: () => <Steps.Root><Steps.Item value={0}><Steps.Track><Steps.Bubble /><Steps.Line /></Steps.Track><Steps.Content><Steps.Title>One</Steps.Title><Steps.Description>First</Steps.Description></Steps.Content></Steps.Item></Steps.Root>,
    Strong: () => <Strong>Bold</Strong>,
    Switch: (props) => <Part of={Switch.Root} part="switch" as="button" aria-label="Wifi" onCheckedChange={logged('checked')} {...props}><Switch.Thumb /></Part>,
    TabNav: (props) => (
        <TabNav.Root aria-label="Pages" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => <Part key={word} of={TabNav.Link} part={`link-${word}`} as="a" asProps={{ href: `#${word}` }} value={word} href={`#${word}`}>{word}</Part>)}
        </TabNav.Root>
    ),
    Table: (props) => (
        <Table.Root {...props}>
            <Table.Head><Table.Row><Table.ColumnCellHeader>Name</Table.ColumnCellHeader><Table.ColumnCellHeader>Age</Table.ColumnCellHeader></Table.Row></Table.Head>
            <Table.Body><Table.Row><Table.Cell>Ada</Table.Cell><Table.Cell>36</Table.Cell></Table.Row></Table.Body>
        </Table.Root>
    ),
    Tabs: (props) => (
        <Tabs.Root defaultValue="one" onValueChange={logged('value')} {...props}>
            <Tabs.List aria-label="Sections">{threeWords.map((word) => <Part key={word} of={Tabs.Trigger} part={`tab-${word}`} as="button" value={word}>{word}</Part>)}</Tabs.List>
            {threeWords.map((word) => <Part key={word} of={Tabs.Content} part={`panel-${word}`} value={word}>Panel {word}</Part>)}
        </Tabs.Root>
    ),
    Text: () => <Text>Plain</Text>,
    TextArea: (props) => <Part of={TextArea} part="textarea" aria-label="Notes" onValueChange={logged('value')} {...props} />,
    TextField: (props) => (
        <TextField.Root>
            <Part of={TextField.Input} part="input" aria-label="Handle" onValueChange={logged('value')} {...props} />
            <Part of={TextField.Reset} part="reset" aria-label="Clear">x</Part>
        </TextField.Root>
    ),
    Theme: () => <Theme appearance="light"><span>Themed</span></Theme>,
    Toast: (props) => <Toast.Provider {...props}><ToastTrigger /><ToastList /></Toast.Provider>,
    Toggle: (props) => <Part of={Toggle} part="toggle" as="button" onPressedChange={logged('pressed')} {...props}>Bold</Part>,
    ToggleGroup: (props) => (
        <ToggleGroup.Root aria-label="Align" onValueChange={logged('value')} {...props}>
            {threeWords.map((word) => <Part key={word} of={ToggleGroup.Item} part={`item-${word}`} as="button" value={word}>{word}</Part>)}
        </ToggleGroup.Root>
    ),
    Toolbar: (props) => (
        <Toolbar.Root aria-label="Format" {...props}>
            <Part of={Toolbar.Button} part="cut" as="button">Cut</Part>
            <Toolbar.Separator />
            <Toolbar.ToggleGroup type="multiple" aria-label="Style" onValueChange={logged('value')}><Part of={Toolbar.ToggleItem} part="bold" as="button" value="b">Bold</Part></Toolbar.ToggleGroup>
            <Part of={Toolbar.Link} part="help" href="#help">Help</Part>
            <Part of={Toolbar.Input} part="zoom" aria-label="Zoom" defaultValue="100" />
        </Toolbar.Root>
    ),
    Tooltip: (props) => (
        <Tooltip.Root onOpenChange={logged('open')} {...props}>
            <Part of={Tooltip.Trigger} part="trigger" as="button">Save</Part>
            <Part of={Tooltip.Content} part="content">Saves it</Part>
        </Tooltip.Root>
    ),
    Tree: (props) => (
        <Tree.Root aria-label="Files" {...props}>
            {[{ label: 'Docs', items: [{ label: 'Intro' }, { label: 'Guide' }] }, { label: 'Src' }].map((item) => <Part key={item.label} of={Tree.Item} part={`item-${item.label}`} item={item}>{item.label}</Part>)}
        </Tree.Root>
    ),
    VisuallyHidden: () => <VisuallyHidden>Hidden words</VisuallyHidden>
};
