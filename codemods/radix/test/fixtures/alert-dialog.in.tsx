import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
    AlertDialogOverlay, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger, type AlertDialogProps
} from '@radix-ui/react-alert-dialog';

export const Confirm = ({ children, ...props }: AlertDialogProps) => (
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
