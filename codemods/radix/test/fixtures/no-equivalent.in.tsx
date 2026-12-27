import * as Toast from '@radix-ui/react-toast';
import { Portal } from '@radix-ui/react-portal';
import { Direction, Form } from 'radix-ui';

const useDirection = Direction.useDirection;

export const Messages = () => (
    <Toast.Provider>
        <Toast.Root className="w-(--radix-toast-swipe-move-x) data-[state=open]:animate-in"><Toast.Title>{useDirection()}</Toast.Title></Toast.Root>
        <Portal><Form.Root /></Portal>
    </Toast.Provider>
);
