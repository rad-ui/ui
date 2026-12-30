import Autocomplete from "@radui/ui/Autocomplete"

export default () => {
    return (
        <Autocomplete.Root>
            <Autocomplete.Input aria-label="Tag" />
            <Autocomplete.Clear />
            <Autocomplete.Portal>
                <Autocomplete.Content>
                    <Autocomplete.Group>
                        <Autocomplete.Item value="react">react</Autocomplete.Item>
                    </Autocomplete.Group>
                    <Autocomplete.Empty>No matches</Autocomplete.Empty>
                </Autocomplete.Content>
            </Autocomplete.Portal>
        </Autocomplete.Root>
    )
}
