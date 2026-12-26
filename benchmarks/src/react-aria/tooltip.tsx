import { Button, Tooltip, TooltipTrigger } from 'react-aria-components';
import type { PopupFixtureProps } from '../shared';

export default function TooltipFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <TooltipTrigger delay={0} closeDelay={0} isOpen={open} onOpenChange={onOpenChange}>
            <Button>Save</Button>
            <Tooltip placement="top" offset={5}>Saves the file, revision {rev}</Tooltip>
        </TooltipTrigger>
    );
}
