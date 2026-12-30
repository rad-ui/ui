// fails: behaviour (aria-label on Table.Root lands on the wrapper around the table)
import Table from "@radui/ui/Table"

const members = [{ name: "Ada", role: "Owner" }, { name: "Grace", role: "Editor" }]

export default function Members() {
    return (
        <Table.Root aria-label="Members">
            <Table.Head>
                <Table.Row>
                    <Table.ColumnCellHeader>Name</Table.ColumnCellHeader>
                    <Table.ColumnCellHeader>Role</Table.ColumnCellHeader>
                </Table.Row>
            </Table.Head>
            <Table.Body>
                {members.map(({ name, role }) => (
                    <Table.Row key={name}>
                        <Table.Cell>{name}</Table.Cell>
                        <Table.Cell>{role}</Table.Cell>
                    </Table.Row>
                ))}
            </Table.Body>
        </Table.Root>
    )
}
