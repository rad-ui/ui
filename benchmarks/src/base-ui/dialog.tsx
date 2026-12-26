import { Dialog } from '@base-ui/react/dialog';
import type { PopupFixtureProps } from '../shared';

export default function DialogFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Trigger>Open dialog</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Backdrop />
                <Dialog.Popup>
                    <Dialog.Title>Edit profile</Dialog.Title>
                    <Dialog.Description>Change your name. Revision {rev}</Dialog.Description>
                    <input aria-label="Name" />
                    <Dialog.Close>Done</Dialog.Close>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
