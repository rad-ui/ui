import Separator from "@radui/ui/Separator"
import Text from "@radui/ui/Text"

const SeparatorExample = () => (
    <div>
        <Text>Billing</Text>
        <Separator />
        <div style={{ display: "flex", alignItems: "center", gap: 12, height: 24 }}>
            <Text>Invoices</Text>
            <Separator orientation="vertical" />
            <Text>Payment methods</Text>
        </div>
    </div>
)

export default SeparatorExample
