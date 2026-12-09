'use client';

import React, { forwardRef } from 'react';
import DrawerRoot from './fragments/DrawerRoot';
import DrawerTrigger from './fragments/DrawerTrigger';
import DrawerPortal from './fragments/DrawerPortal';
import DrawerOverlay from './fragments/DrawerOverlay';
import DrawerContent from './fragments/DrawerContent';
import DrawerTitle from './fragments/DrawerTitle';
import DrawerDescription from './fragments/DrawerDescription';
import DrawerClose from './fragments/DrawerClose';
import DrawerHandle from './fragments/DrawerHandle';
import DrawerSwipeZone from './fragments/DrawerSwipeZone';
import DrawerProvider from './fragments/DrawerProvider';
import DrawerVirtualKeyboardProvider from './fragments/DrawerVirtualKeyboardProvider';
import DrawerIndent from './fragments/DrawerIndent';
import DrawerIndentBackground from './fragments/DrawerIndentBackground';

type DrawerElement = React.ElementRef<'div'>;
type DrawerProps = React.ComponentPropsWithoutRef<'div'>;

const DrawerBase = forwardRef<DrawerElement, DrawerProps>((_props, _ref) => {
    console.warn('Direct usage of Drawer is not supported. Please use Drawer.Root, Drawer.Content, etc. instead.');
    return null;
});

DrawerBase.displayName = 'Drawer';

interface DrawerComponent extends React.ForwardRefExoticComponent<DrawerProps & React.RefAttributes<DrawerElement>> {
    Root: typeof DrawerRoot;
    Trigger: typeof DrawerTrigger;
    Portal: typeof DrawerPortal;
    Overlay: typeof DrawerOverlay;
    Content: typeof DrawerContent;
    Title: typeof DrawerTitle;
    Description: typeof DrawerDescription;
    Close: typeof DrawerClose;
    Handle: typeof DrawerHandle;
    SwipeZone: typeof DrawerSwipeZone;
    Provider: typeof DrawerProvider;
    VirtualKeyboardProvider: typeof DrawerVirtualKeyboardProvider;
    Indent: typeof DrawerIndent;
    IndentBackground: typeof DrawerIndentBackground;
}

const Drawer = DrawerBase as DrawerComponent;

Drawer.Root = DrawerRoot;
Drawer.Trigger = DrawerTrigger;
Drawer.Portal = DrawerPortal;
Drawer.Overlay = DrawerOverlay;
Drawer.Content = DrawerContent;
Drawer.Title = DrawerTitle;
Drawer.Description = DrawerDescription;
Drawer.Close = DrawerClose;
Drawer.Handle = DrawerHandle;
Drawer.SwipeZone = DrawerSwipeZone;
Drawer.Provider = DrawerProvider;
Drawer.VirtualKeyboardProvider = DrawerVirtualKeyboardProvider;
Drawer.Indent = DrawerIndent;
Drawer.IndentBackground = DrawerIndentBackground;

export type { DrawerRootProps } from './fragments/DrawerRoot';
export type { DrawerTriggerProps } from './fragments/DrawerTrigger';
export type { DrawerPortalProps } from './fragments/DrawerPortal';
export type { DrawerOverlayProps } from './fragments/DrawerOverlay';
export type { DrawerContentProps } from './fragments/DrawerContent';
export type { DrawerTitleProps } from './fragments/DrawerTitle';
export type { DrawerDescriptionProps } from './fragments/DrawerDescription';
export type { DrawerCloseProps } from './fragments/DrawerClose';
export type { DrawerHandleProps } from './fragments/DrawerHandle';
export type { DrawerSwipeZoneProps } from './fragments/DrawerSwipeZone';
export type { DrawerProviderProps } from './fragments/DrawerProvider';
export type { DrawerVirtualKeyboardProviderProps } from './fragments/DrawerVirtualKeyboardProvider';
export type { DrawerIndentProps } from './fragments/DrawerIndent';
export type { DrawerIndentBackgroundProps } from './fragments/DrawerIndentBackground';
export type { DrawerSnapPoint, DrawerRootActions } from './context/DrawerContext';

// Named part exports let React Server Components use `import * as Drawer from '@radui/ui/Drawer'`;
// property access on the default export is undefined across the client boundary.
export {
    DrawerRoot as Root,
    DrawerTrigger as Trigger,
    DrawerPortal as Portal,
    DrawerOverlay as Overlay,
    DrawerContent as Content,
    DrawerTitle as Title,
    DrawerDescription as Description,
    DrawerClose as Close,
    DrawerHandle as Handle,
    DrawerSwipeZone as SwipeZone,
    DrawerProvider as Provider,
    DrawerVirtualKeyboardProvider as VirtualKeyboardProvider,
    DrawerIndent as Indent,
    DrawerIndentBackground as IndentBackground
};

export default Drawer;
