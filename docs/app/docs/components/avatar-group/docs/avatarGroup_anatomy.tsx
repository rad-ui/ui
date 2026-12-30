import AvatarGroup from "@radui/ui/AvatarGroup";

export default () => {
    return (
        <AvatarGroup.Root>
            <AvatarGroup.Item>
                <AvatarGroup.Avatar src="/ada.png" alt="Ada" />
                <AvatarGroup.Fallback>AL</AvatarGroup.Fallback>
            </AvatarGroup.Item>
        </AvatarGroup.Root>
    )
}