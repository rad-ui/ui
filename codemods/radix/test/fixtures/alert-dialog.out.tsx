import { Root as AlertDialog, Action as AlertDialogAction, Cancel as AlertDialogCancel, Content as AlertDialogContent, Description as AlertDialogDescription, Overlay as AlertDialogOverlay, Portal as AlertDialogPortal, Title as AlertDialogTitle, Trigger as AlertDialogTrigger } from '@radui/ui/AlertDialog';

export const Confirm = ({ children, ...props }: import("react").ComponentPropsWithoutRef<typeof AlertDialog> & { children?: import("react").ReactNode }) => (
    <AlertDialog {...props}>
        <AlertDialogTrigger asChild><button>Delete</button></AlertDialogTrigger>
        <AlertDialogPortal>
            <AlertDialogOverlay className="data-[state=open]:animate-in" />
            <AlertDialogContent onEscapeKeyDown={(event) => event.preventDefault()}>
                <AlertDialogTitle>Sure?</AlertDialogTitle>
                <AlertDialogDescription>This can&apos;t be undone.</AlertDialogDescription>
                {children}
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction>Delete</AlertDialogAction>
            </AlertDialogContent>
        </AlertDialogPortal>
    </AlertDialog>
);
