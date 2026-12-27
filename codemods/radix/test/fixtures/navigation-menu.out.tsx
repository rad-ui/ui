import * as NavigationMenu from '@radui/ui/NavigationMenu';

export const Nav = () => (
    <NavigationMenu.Root wrapper={false} delay={100}>
        <NavigationMenu.List>
            <NavigationMenu.Item value="docs">
                <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
                <NavigationMenu.Content className="data-[motion=from-end]:slide-in-from-right-52">
                    <NavigationMenu.Link asChild active><a href="/docs">Docs</a></NavigationMenu.Link>
                    <NavigationMenu.Link href="/blog" /* TODO(rad-ui): use `onClick`; set `closeOnClick={false}` to keep the panel open. Was: onSelect={(event) => event.preventDefault()} */>Blog</NavigationMenu.Link>
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Indicator />
        </NavigationMenu.List>
        <NavigationMenu.Viewport className="h-[var(--radix-navigation-menu-viewport-height)]" />
    </NavigationMenu.Root>
);
