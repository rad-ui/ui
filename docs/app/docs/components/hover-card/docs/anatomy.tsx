import HoverCard from "@radui/ui/HoverCard"

export default () => {
    return (
        <HoverCard.Root>
            <HoverCard.Trigger>@ada</HoverCard.Trigger>
            <HoverCard.Portal>
                <HoverCard.Content>Profile preview</HoverCard.Content>
            </HoverCard.Portal>
        </HoverCard.Root>
    )
}
