import * as DialogPrimitive from '@radui/ui/Dialog';
import * as React from 'react';

const Dialog = DialogPrimitive.Root;

const DialogContent = React.forwardRef<
    React.ElementRef<typeof DialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ children, ...props }, ref) => (
    <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay />
        <DialogPrimitive.Content ref={ref} {...props}>
            {children}
            <DialogPrimitive.Close>Close</DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
));

const CommandDialog = ({ children, ...props }: React.ComponentProps<typeof Dialog> & { children?: React.ReactNode }) => (
    <Dialog {...props}><DialogContent>{children}</DialogContent></Dialog>
);

export const Edit = ({ keepOpen }: { keepOpen: (event: Event) => void }) => (
    <Dialog>
        <DialogContent
            onOpenAutoFocus={(event) => event.preventDefault()}
            onPointerDownOutside={(event) => {
                const target = event.detail.originalEvent.target as HTMLElement;
                if (target.closest('.toast')) event.preventDefault();
            }}
            onInteractOutside={keepOpen}
        >
            <DialogPrimitive.Title>Edit</DialogPrimitive.Title>
            <DialogPrimitive.Description>Name</DialogPrimitive.Description>
        </DialogContent>
        <CommandDialog open>Search</CommandDialog>
    </Dialog>
);
