'use client';

import DialogPrimitiveRoot from './fragments/DialogPrimitiveRoot';
import DialogPrimitiveAction from './fragments/DialogPrimitiveAction';
import DialogPrimitiveCancel from './fragments/DialogPrimitiveCancel';
import DialogPrimitiveContent from './fragments/DialogPrimitiveContent';
import DialogPrimitiveTrigger from './fragments/DialogPrimitiveTrigger';
import DialogPrimitiveOverlay from './fragments/DialogPrimitiveOverlay';
import DialogPrimitivePortal from './fragments/DialogPrimitivePortal';
import DialogPrimitiveFooter from './fragments/DialogPrimitiveFooter';
import DialogPrimitiveViewport from './fragments/DialogPrimitiveViewport';
import { createDialogHandle } from './handle';

const DialogPrimitive = {
    Root: DialogPrimitiveRoot,
    Action: DialogPrimitiveAction,
    Cancel: DialogPrimitiveCancel,
    Footer: DialogPrimitiveFooter,
    Content: DialogPrimitiveContent,
    Trigger: DialogPrimitiveTrigger,
    Overlay: DialogPrimitiveOverlay,
    Portal: DialogPrimitivePortal,
    Viewport: DialogPrimitiveViewport,
    createHandle: createDialogHandle
};

export type { DialogHandle } from './handle';

export default DialogPrimitive;
