import * as NavigationMenu from '@radix-ui/react-navigation-menu';

export const Nav = () => (
    <NavigationMenu.Root delayDuration={100} skipDelayDuration={200}>
        <NavigationMenu.List>
            <NavigationMenu.Item value="docs">
                <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
                <NavigationMenu.Content className="data-[motion=from-end]:slide-in-from-right-52">
                    <NavigationMenu.Link asChild active><a href="/docs">Docs</a></NavigationMenu.Link>
                    <NavigationMenu.Link href="/blog" onSelect={(event) => event.preventDefault()}>Blog</NavigationMenu.Link>
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Indicator />
        </NavigationMenu.List>
        <NavigationMenu.Viewport className="h-[var(--radix-navigation-menu-viewport-height)]" />
    </NavigationMenu.Root>
);
