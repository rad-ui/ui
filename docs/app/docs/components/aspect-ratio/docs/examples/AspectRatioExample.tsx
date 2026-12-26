import AspectRatio from "@radui/ui/AspectRatio"

const AspectRatioExample = () => (
    <div style={{ width: 320 }}>
        <AspectRatio ratio="16/9">
            <img
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                src="https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=640"
                alt="A lake between mountains at sunset"
            />
        </AspectRatio>
    </div>
)

export default AspectRatioExample
