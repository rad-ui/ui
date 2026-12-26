import Dialog from '@radui/ui/Dialog';
import type { PopupFixtureProps } from '../shared';

export default function DialogFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Trigger>Open dialog</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay />
                <Dialog.Content>
                    <Dialog.Title>Edit profile</Dialog.Title>
                    <Dialog.Description>Change your name. Revision {rev}</Dialog.Description>
                    <input aria-label="Name" />
                    <Dialog.Close>Done</Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
