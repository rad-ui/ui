import Select from "@radui/ui/Select"

export default () => {
    return (
        <Select.Root>
            <Select.Trigger aria-label="Plan">
                <Select.Value placeholder="Choose a plan" />
                <Select.Icon />
            </Select.Trigger>
            <Select.Portal>
                <Select.Content>
                    <Select.Group>
                        <Select.GroupLabel>Paid plans</Select.GroupLabel>
                        <Select.Item value="pro">
                            <Select.ItemIndicator />
                            <Select.ItemText>Pro</Select.ItemText>
                        </Select.Item>
                    </Select.Group>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    )
}
