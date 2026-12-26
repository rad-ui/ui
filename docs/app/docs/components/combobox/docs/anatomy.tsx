import Combobox from "@radui/ui/Combobox"

export default () => {
    return (
        <Combobox.Root>
            <Combobox.Trigger aria-label="Country">Choose a country</Combobox.Trigger>
            <Combobox.Clear />
            <Combobox.Portal>
                <Combobox.Content>
                    <Combobox.Search aria-label="Search countries" />
                    <Combobox.Group>
                        <Combobox.GroupLabel>Asia</Combobox.GroupLabel>
                        <Combobox.Item value="in">India</Combobox.Item>
                    </Combobox.Group>
                    <Combobox.Empty>No countries found</Combobox.Empty>
                </Combobox.Content>
            </Combobox.Portal>
        </Combobox.Root>
    )
}
