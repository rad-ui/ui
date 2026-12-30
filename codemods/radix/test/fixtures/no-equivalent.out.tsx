import * as Toast from '@radix-ui/react-toast';
import { Portal } from '@radix-ui/react-portal';
import { Form } from 'radix-ui';
import Direction, { useDirection as useRadDirection } from '@radui/ui/DirectionProvider';

const useDirection = useRadDirection;

export const Messages = () => (
    <Toast.Provider>
        <Toast.Root className="w-(--radix-toast-swipe-move-x) data-[state=open]:animate-in"><Toast.Title>{useDirection()}</Toast.Title></Toast.Root>
        <Portal><Form.Root /></Portal>
    </Toast.Provider>
);
