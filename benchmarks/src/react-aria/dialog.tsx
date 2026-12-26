import { useId } from 'react';
import { Button, Dialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components';
import type { PopupFixtureProps } from '../shared';

export default function DialogFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    // React Aria has no description part for a plain dialog, so it is wired by hand.
    const descriptionId = useId();
    return (
        <DialogTrigger isOpen={open} onOpenChange={onOpenChange}>
            <Button>Open dialog</Button>
            <ModalOverlay isDismissable>
                <Modal>
                    <Dialog aria-describedby={descriptionId}>
                        <Heading slot="title">Edit profile</Heading>
                        <p id={descriptionId}>Change your name. Revision {rev}</p>
                        <input aria-label="Name" />
                        <Button slot="close">Done</Button>
                    </Dialog>
                </Modal>
            </ModalOverlay>
        </DialogTrigger>
    );
}
