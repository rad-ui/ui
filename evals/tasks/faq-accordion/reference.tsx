"use client"

import Accordion from "@radui/ui/Accordion"

const questions = [
    { id: "refund", question: "Can I get a refund?", answer: "Yes, within 30 days." },
    { id: "shipping", question: "Do you ship abroad?", answer: "Yes, everywhere." }
]

export default function Faq() {
    return (
        <Accordion.Root type="multiple">
            {questions.map(({ id, question, answer }) => (
                <Accordion.Item key={id} value={id}>
                    <Accordion.Header>
                        <Accordion.Trigger>{question}</Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>{answer}</Accordion.Content>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    )
}
