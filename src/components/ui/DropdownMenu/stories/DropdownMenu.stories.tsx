import React from 'react';
import type { StoryObj } from '@storybook/react-webpack5';
import DropdownMenu from '../DropdownMenu';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';

type Story = StoryObj<typeof DropdownMenu>;

export default {
    title: 'Components/DropdownMenu',
    component: DropdownMenu
};

const ChevronRight = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.1584 3.13508C6.35985 2.94621 6.67627 2.95642 6.86514 3.15788L10.6151 7.15788C10.7954 7.3502 10.7954 7.64949 10.6151 7.84182L6.86514 11.8418C6.67627 12.0433 6.35985 12.0535 6.1584 11.8646C5.95694 11.6757 5.94673 11.3593 6.1356 11.1579L9.565 7.49985L6.1356 3.84182C5.94673 3.64036 5.95694 3.32394 6.1584 3.13508Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>;

const Hamburger = () => <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.5 3C1.22386 3 1 3.22386 1 3.5C1 3.77614 1.22386 4 1.5 4H13.5C13.7761 4 14 3.77614 14 3.5C14 3.22386 13.7761 3 13.5 3H1.5ZM1 7.5C1 7.22386 1.22386 7 1.5 7H13.5C13.7761 7 14 7.22386 14 7.5C14 7.77614 13.7761 8 13.5 8H1.5C1.22386 8 1 7.77614 1 7.5ZM1 11.5C1 11.2239 1.22386 11 1.5 11H13.5C13.7761 11 14 11.2239 14 11.5C14 11.7761 13.7761 12 13.5 12H1.5C1.22386 12 1 11.7761 1 11.5Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>;
export const Basic: Story = {
    render: () => (
        <SandboxEditor>
            <DropdownMenu.Root customRootClass="" >
                <DropdownMenu.Trigger ><Hamburger /></DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content >
                        <DropdownMenu.Item label="Profile">Profile</DropdownMenu.Item>
                        <DropdownMenu.Item label="Settings">Settings</DropdownMenu.Item>
                        <DropdownMenu.Item label="Notifications">Notifications</DropdownMenu.Item>
                        <DropdownMenu.Separator/>
                        <DropdownMenu.Sub >
                            <DropdownMenu.SubTrigger >More Options <ChevronRight /></DropdownMenu.SubTrigger>
                            <DropdownMenu.Content >
                                <DropdownMenu.Item label="Help Center">Help Center</DropdownMenu.Item>
                                <DropdownMenu.Item label="Feedback">Feedback</DropdownMenu.Item>
                                <DropdownMenu.Item label="About">About</DropdownMenu.Item>
                                <DropdownMenu.Sub >
                                    <DropdownMenu.SubTrigger >Legal <ChevronRight /></DropdownMenu.SubTrigger>
                                    <DropdownMenu.Content >
                                        <DropdownMenu.Item label="Terms of Service">Terms of Service</DropdownMenu.Item>
                                        <DropdownMenu.Item label="Privacy Policy">Privacy Policy</DropdownMenu.Item>
                                        <DropdownMenu.Item label="Licenses">Licenses</DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Sub>
                                <DropdownMenu.Item label="Contact">Contact</DropdownMenu.Item>
                                <DropdownMenu.Item label="Support">Support</DropdownMenu.Item>
                            </DropdownMenu.Content>
                        </DropdownMenu.Sub>
                        <DropdownMenu.Item label="Logout">Logout</DropdownMenu.Item>
                        <DropdownMenu.Item label="Switch Account">Switch Account</DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
        </SandboxEditor>
    )
};

export const CheckboxAndRadioItems: Story = {
    render: () => {
        const [grid, setGrid] = React.useState(true);
        const [sort, setSort] = React.useState('name');
        return (
            <SandboxEditor>
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger>View</DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content>
                            <DropdownMenu.CheckboxItem checked={grid} onCheckedChange={setGrid}>
                                Show grid
                                <DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator>
                            </DropdownMenu.CheckboxItem>
                            <DropdownMenu.Separator />
                            <DropdownMenu.Group>
                                <DropdownMenu.GroupLabel>Sort by</DropdownMenu.GroupLabel>
                                <DropdownMenu.RadioGroup value={sort} onValueChange={setSort}>
                                    <DropdownMenu.RadioItem value="name">Name<DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator></DropdownMenu.RadioItem>
                                    <DropdownMenu.RadioItem value="date">Date modified<DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator></DropdownMenu.RadioItem>
                                    <DropdownMenu.RadioItem value="size">Size<DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator></DropdownMenu.RadioItem>
                                </DropdownMenu.RadioGroup>
                            </DropdownMenu.Group>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </SandboxEditor>
        );
    }
};

const DetachedTriggersExample = () => {
    const handle = React.useMemo(() => DropdownMenu.createHandle<string>(), []);
    return (
        <SandboxEditor>
            <ul className="flex flex-col gap-2">
                {['Invoice.pdf', 'Contract.docx'].map((file) => (
                    <li key={file} className="flex items-center gap-3">
                        {file}
                        <DropdownMenu.Trigger handle={handle} payload={file}>Actions</DropdownMenu.Trigger>
                    </li>
                ))}
            </ul>
            <DropdownMenu.Root handle={handle}>
                {({ payload }) => (
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content>
                            <DropdownMenu.Item>Rename {String(payload)}</DropdownMenu.Item>
                            <DropdownMenu.Item>Delete {String(payload)}</DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                )}
            </DropdownMenu.Root>
        </SandboxEditor>
    );
};

export const DetachedTriggers: Story = {
    render: () => <DetachedTriggersExample />
};

export const ScrollCollisionVisualTest: Story = {
    render: () => {
        const [open, setOpen] = React.useState(true);
        const [container, setContainer] = React.useState<HTMLDivElement | null>(null);

        return (
            <SandboxEditor>
                <div
                    ref={setContainer}
                    className="relative h-[360px] w-[420px] overflow-y-auto border border-[var(--rad-ui-border-default)] p-6"
                >
                    <div className="h-[280px]" />
                    <DropdownMenu.Root customRootClass="" open={open} onOpenChange={setOpen} collisionBoundary={container}>
                        <DropdownMenu.Trigger><Hamburger /></DropdownMenu.Trigger>
                        <DropdownMenu.Portal container={container}>
                            <DropdownMenu.Content>
                                <DropdownMenu.Item label="Profile">Profile</DropdownMenu.Item>
                                <DropdownMenu.Item label="Settings">Settings</DropdownMenu.Item>
                                <DropdownMenu.Item label="Notifications">Notifications</DropdownMenu.Item>
                                <DropdownMenu.Separator/>
                                <DropdownMenu.Item label="Billing">Billing</DropdownMenu.Item>
                                <DropdownMenu.Item label="Team">Team</DropdownMenu.Item>
                                <DropdownMenu.Item label="Logout">Logout</DropdownMenu.Item>
                            </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                    <div className="h-[520px]" />
                </div>
            </SandboxEditor>
        );
    }
};

export const Modal: Story = {
    render: () => (
        <SandboxEditor>
            <div style={{ minHeight: '150vh' }}>
                <DropdownMenu.Root modal>
                    <DropdownMenu.Trigger><Hamburger /></DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content>
                            <DropdownMenu.Item label="Profile">Profile</DropdownMenu.Item>
                            <DropdownMenu.Item label="Settings">Settings</DropdownMenu.Item>
                            <DropdownMenu.Sub>
                                <DropdownMenu.SubTrigger>More Options <ChevronRight /></DropdownMenu.SubTrigger>
                                <DropdownMenu.Content>
                                    <DropdownMenu.Item label="Help Center">Help Center</DropdownMenu.Item>
                                    <DropdownMenu.Item label="Feedback">Feedback</DropdownMenu.Item>
                                </DropdownMenu.Content>
                            </DropdownMenu.Sub>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
                <p style={{ marginTop: '1rem' }}>While the menu is open the page can't scroll and clicks outside only close it.</p>
            </div>
        </SandboxEditor>
    )
};

export const WithSearch: Story = {
    render: () => (
        <SandboxEditor>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content>
                        <DropdownMenu.Search aria-label="Search actions" />
                        <DropdownMenu.Item label="New file">New file</DropdownMenu.Item>
                        <DropdownMenu.Item label="Open recent">Open recent</DropdownMenu.Item>
                        <DropdownMenu.Separator />
                        <DropdownMenu.Item label="Rename" disabled>Rename</DropdownMenu.Item>
                        <DropdownMenu.Sub>
                            <DropdownMenu.SubTrigger>Share <ChevronRight /></DropdownMenu.SubTrigger>
                            <DropdownMenu.Portal>
                                <DropdownMenu.Content>
                                    <DropdownMenu.Search aria-label="Search people" />
                                    <DropdownMenu.Item label="Ada">Ada</DropdownMenu.Item>
                                    <DropdownMenu.Item label="Grace">Grace</DropdownMenu.Item>
                                    <DropdownMenu.Item label="Linus">Linus</DropdownMenu.Item>
                                    <DropdownMenu.Empty>Nobody</DropdownMenu.Empty>
                                </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                        </DropdownMenu.Sub>
                        <DropdownMenu.Sub>
                            <DropdownMenu.SubTrigger>Export <ChevronRight /></DropdownMenu.SubTrigger>
                            <DropdownMenu.Portal>
                                <DropdownMenu.Content>
                                    <DropdownMenu.Item label="PDF">PDF</DropdownMenu.Item>
                                    <DropdownMenu.Item label="PNG">PNG</DropdownMenu.Item>
                                </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                        </DropdownMenu.Sub>
                        <DropdownMenu.Empty>No action matches</DropdownMenu.Empty>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
        </SandboxEditor>
    )
};
