import { Avatar, Progress } from 'radix-ui';

export const Upload = ({ value }: { value: number }) => (
    <>
        <Avatar.Root>
            <Avatar.Image src="/me.png" alt="" onLoadingStatusChange={(status) => console.log(status)} />
            <Avatar.Fallback delayMs={300}>PR</Avatar.Fallback>
        </Avatar.Root>
        <Progress.Root value={value} max={200} getValueLabel={(current, max) => `${current} of ${max}`}>
            <Progress.Indicator style={{ width: `${value / 2}%` }} />
        </Progress.Root>
        <Progress.Root><Progress.Indicator /></Progress.Root>
    </>
);
