'use client';

import React, { forwardRef } from 'react';
import DialogRoot from './fragments/DialogRoot';
import DialogTrigger from './fragments/DialogTrigger';
import DialogPortal from './fragments/DialogPortal';
import DialogOverlay from './fragments/DialogOverlay';
import DialogViewport from './fragments/DialogViewport';
import DialogContent from './fragments/DialogContent';
import DialogTitle from './fragments/DialogTitle';
import DialogDescription from './fragments/DialogDescription';
import DialogClose from './fragments/DialogClose';
import DialogFooter from './fragments/DialogFooter';
import { createDialogHandle } from '~/core/primitives/Dialog/handle';

type DialogElement = React.ElementRef<'div'>;
type DialogProps = React.ComponentPropsWithoutRef<'div'>;

const DialogBase = forwardRef<DialogElement, DialogProps>((_props, _ref) => {
    console.warn('Direct usage of Dialog is not supported. Please use Dialog.Root, Dialog.Content, etc. instead.');
    return null;
});

DialogBase.displayName = 'Dialog';

interface DialogComponent extends React.ForwardRefExoticComponent<DialogProps & React.RefAttributes<DialogElement>> {
    Root: typeof DialogRoot;
    Trigger: typeof DialogTrigger;
    Portal: typeof DialogPortal;
    Overlay: typeof DialogOverlay;
    Viewport: typeof DialogViewport;
    Content: typeof DialogContent;
    Title: typeof DialogTitle;
    Description: typeof DialogDescription;
    Footer: typeof DialogFooter;
    Close: typeof DialogClose;
    /** Creates a handle that connects triggers rendered outside Dialog.Root. */
    createHandle: typeof createDialogHandle;
}

const Dialog = DialogBase as DialogComponent;

Dialog.Root = DialogRoot;
Dialog.Trigger = DialogTrigger;
Dialog.Portal = DialogPortal;
Dialog.Overlay = DialogOverlay;
Dialog.Viewport = DialogViewport;
Dialog.Content = DialogContent;
Dialog.Title = DialogTitle;
Dialog.Description = DialogDescription;
Dialog.Footer = DialogFooter;
Dialog.Close = DialogClose;
Dialog.createHandle = createDialogHandle;

export type { DialogRootProps } from './fragments/DialogRoot';
export type { DialogHandle } from '~/core/primitives/Dialog/handle';
export type { DialogTriggerProps } from './fragments/DialogTrigger';
export type { DialogPortalProps } from './fragments/DialogPortal';
export type { DialogOverlayProps } from './fragments/DialogOverlay';
export type { DialogViewportProps } from './fragments/DialogViewport';
export type { DialogContentProps } from './fragments/DialogContent';
export type { DialogTitleProps } from './fragments/DialogTitle';
export type { DialogDescriptionProps } from './fragments/DialogDescription';
export type { DialogFooterProps } from './fragments/DialogFooter';
export type { DialogCloseProps } from './fragments/DialogClose';
// Named part exports let React Server Components use `import * as Dialog from '@radui/ui/Dialog'`;
// property access on the default export is undefined across the client boundary.
export {
    DialogRoot as Root,
    DialogTrigger as Trigger,
    DialogPortal as Portal,
    DialogOverlay as Overlay,
    DialogViewport as Viewport,
    DialogContent as Content,
    DialogTitle as Title,
    DialogDescription as Description,
    DialogFooter as Footer,
    DialogClose as Close,
    createDialogHandle as createHandle
};

export default Dialog;
