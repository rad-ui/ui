import Separator from "@radui/ui/Separator"
import Text from "@radui/ui/Text"

const SeparatorExample = () => (
    <div>
        <Text>Rad UI</Text>
        <Separator />
        <div style={{ display: "flex", alignItems: "center" }}>
            <Text>Modern</Text>
            <Separator orientation="vertical" />
            <Text>Accessible</Text>
            <Separator orientation="vertical" />
            <Text>Performant</Text>
        </div>
    </div>
)

export default SeparatorExample
