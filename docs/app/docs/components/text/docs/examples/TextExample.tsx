import Text from "@radui/ui/Text"

// `as` picks the element; without it Text renders a p.
const TextExample = () => (
    <div>
        <Text>We only email you about your account.</Text>
        <Text as="span">Last updated yesterday</Text>
    </div>
)

export default TextExample
