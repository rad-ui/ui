import Heading from "@radui/ui/Heading"

// `as` sets the level; without it Heading renders an h1.
const HeadingExample = () => (
    <div>
        <Heading as="h1">Account</Heading>
        <Heading as="h2">Profile</Heading>
        <Heading as="h3">Contact details</Heading>
    </div>
)

export default HeadingExample
