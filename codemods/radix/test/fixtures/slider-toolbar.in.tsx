import * as Slider from '@radix-ui/react-slider';
import * as Toolbar from '@radix-ui/react-toolbar';

export const Controls = ({ values, onChange }: { values: number[]; onChange: (values: number[]) => void }) => (
    <>
        <Slider.Root className="relative flex" value={values} onValueChange={onChange} onValueCommit={([first]) => console.log(first)} minStepsBetweenThumbs={1}>
            <Slider.Track><Slider.Range /></Slider.Track>
            <Slider.Thumb className="block size-4" />
            <Slider.Thumb className="block size-4" />
        </Slider.Root>
        <Slider.Root inverted defaultValue={[1, 2]}>
            {values.map((value, position) => <Slider.Thumb key={value} aria-label={String(position)} />)}
        </Slider.Root>
        <Toolbar.Root>
            <Toolbar.Button>Bold</Toolbar.Button>
            <Toolbar.Separator />
            <Toolbar.ToggleGroup type="single" onValueChange={(value) => console.log(value.length)}>
                <Toolbar.ToggleItem value="left">Left</Toolbar.ToggleItem>
            </Toolbar.ToggleGroup>
            <Toolbar.Link href="#">Link</Toolbar.Link>
        </Toolbar.Root>
    </>
);
