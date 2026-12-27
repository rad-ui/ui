import * as Slider from '@radui/ui/Slider';
import * as Toolbar from '@radui/ui/Toolbar';

export const Controls = ({ values, onChange }: { values: number[]; onChange: (values: number[]) => void }) => (
    <>
        <Slider.Root thumbAlignment="edge" thumbCollisionBehavior="swap" style={{ touchAction: "none" }} className="[--rad-slider-thumb-size:1rem] relative flex" value={values} onValueChange={(value) => onChange?.(value as number[])} onValueCommit={(value) => (([first]) => console.log(first))(value as number[])} minStepsBetweenValues={1}>
            <Slider.Track><Slider.Range /></Slider.Track>
            <Slider.Thumb index={0} className="block size-4" />
            <Slider.Thumb index={1} className="block size-4" />
        </Slider.Root>
        <Slider.Root thumbAlignment="edge" thumbCollisionBehavior="swap" style={{ touchAction: "none" }} /* TODO(rad-ui): Rad UI has no `inverted`; map the value yourself (`max - value`). Was: inverted */ defaultValue={[1, 2]}>
            {values.map((value, position) => <Slider.Thumb index={position} key={value} aria-label={String(position)} />)}
        </Slider.Root>
        <Toolbar.Root loop>
            <Toolbar.Button>Bold</Toolbar.Button>
            <Toolbar.Separator />
            <Toolbar.ToggleGroup type="single" onValueChange={([value = ""]) => console.log(value.length)}>
                <Toolbar.ToggleItem value="left">Left</Toolbar.ToggleItem>
            </Toolbar.ToggleGroup>
            <Toolbar.Link href="#">Link</Toolbar.Link>
        </Toolbar.Root>
    </>
);
