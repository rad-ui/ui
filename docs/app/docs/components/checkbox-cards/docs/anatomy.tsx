import CheckboxCards from "@radui/ui/CheckboxCards"

export default () => {
    return (
        <CheckboxCards.Root>
            <CheckboxCards.Item value="option">
                <CheckboxCards.Content>
                    <CheckboxCards.Indicator />
                </CheckboxCards.Content>
            </CheckboxCards.Item>
        </CheckboxCards.Root>
    )
}
