"use client"
import { useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Combobox, ComboboxContent, ComboboxItem, ComboboxTrigger } from "@/components/ui/combobox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Field, FieldDescription, FieldError, FieldInput, FieldLabel, FieldTextarea } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toaster, toast } from "@/components/ui/toaster"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export default function Demo() {
  const [plan, setPlan] = useState("pro")
  const [volume, setVolume] = useState(40)
  return (
    <main className="mx-auto grid max-w-xl gap-6 p-6">
      <h1 className="text-xl font-semibold">Demo</h1>
      <div className="flex flex-wrap gap-2">
        <Button>Default</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button><Button variant="destructive">Destructive</Button>
        <a className={buttonVariants({ variant: "link" })} href="#x">Link</a>
      </div>
      <div className="flex flex-wrap gap-2">
        <Dialog>
          <DialogTrigger asChild><Button variant="outline">Open dialog</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Edit profile</DialogTitle><DialogDescription>Change your name.</DialogDescription></DialogHeader>
            <DialogFooter><DialogClose asChild><Button>Done</Button></DialogClose></DialogFooter>
          </DialogContent>
        </Dialog>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="outline">Open alert</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Delete project?</AlertDialogTitle><AlertDialogDescription>This can’t be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive">Delete</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {(["bottom", "right"] as const).map((side) => (
          <Drawer key={side} side={side}>
            <DrawerTrigger asChild><Button variant="outline">{`Open ${side} drawer`}</Button></DrawerTrigger>
            <DrawerContent><DrawerTitle>{`Filters ${side}`}</DrawerTitle><DrawerDescription>Narrow the list.</DrawerDescription><DrawerClose asChild><Button>Apply</Button></DrawerClose></DrawerContent>
          </Drawer>
        ))}
        <Popover>
          <PopoverTrigger asChild><Button variant="outline">Open popover</Button></PopoverTrigger>
          <PopoverContent><PopoverTitle>Share</PopoverTitle><PopoverDescription>Anyone with the link.</PopoverDescription></PopoverContent>
        </Popover>
        <Tooltip><TooltipTrigger asChild><Button variant="outline">Hover me</Button></TooltipTrigger><TooltipContent>Saves the draft</TooltipContent></Tooltip>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="outline">Open menu</Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => toast.success("Renamed")}>Rename</DropdownMenuItem>
            <DropdownMenuCheckboxItem defaultChecked>Show grid</DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuGroup><DropdownMenuLabel>Sort</DropdownMenuLabel>
              <DropdownMenuRadioGroup defaultValue="name"><DropdownMenuRadioItem value="name">By name</DropdownMenuRadioItem><DropdownMenuRadioItem value="date">By date</DropdownMenuRadioItem></DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSub><DropdownMenuSubTrigger>More</DropdownMenuSubTrigger><DropdownMenuContent><DropdownMenuItem>Archive</DropdownMenuItem></DropdownMenuContent></DropdownMenuSub>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="outline" onClick={() => toast("Saved", { description: "All changes are safe." })}>Show toast</Button>
      </div>
      <Field name="email" required><FieldLabel>Email</FieldLabel><FieldInput type="email" /><FieldDescription>For receipts.</FieldDescription><FieldError /></Field>
      <Field name="bio" invalid><FieldLabel>Bio</FieldLabel><FieldTextarea /><FieldError>Too short.</FieldError></Field>
      <Field name="plan"><FieldLabel>Plan</FieldLabel>
        <Select value={plan} onValueChange={setPlan}><SelectTrigger placeholder="Pick a plan" />
          <SelectContent><SelectGroup><SelectLabel>Plans</SelectLabel><SelectItem value="free">Free</SelectItem><SelectItem value="pro">Pro</SelectItem></SelectGroup></SelectContent></Select>
      </Field>
      <p>Plan is {plan}</p>
      <Combobox><ComboboxTrigger aria-label="Country" placeholder="Pick a country" />
        <ComboboxContent searchLabel="Search countries">{["India", "Japan", "Kenya"].map((c) => <ComboboxItem key={c} value={c}>{c}</ComboboxItem>)}</ComboboxContent></Combobox>
      <Tabs defaultValue="a"><TabsList aria-label="Settings"><TabsTrigger value="a">Account</TabsTrigger><TabsTrigger value="b">Billing</TabsTrigger></TabsList><TabsContent value="a">Account panel</TabsContent><TabsContent value="b">Billing panel</TabsContent></Tabs>
      <Accordion collapsible><AccordionItem value="1"><AccordionTrigger>Refunds?</AccordionTrigger><AccordionContent>Within 30 days.</AccordionContent></AccordionItem></Accordion>
      <div className="flex items-center gap-2"><Checkbox id="terms" /><label htmlFor="terms">Accept terms</label></div>
      <RadioGroup aria-label="Size" defaultValue="s"><RadioGroupItem value="s">Small</RadioGroupItem><RadioGroupItem value="l">Large</RadioGroupItem></RadioGroup>
      <div className="flex items-center gap-2"><Switch id="wifi" /><label htmlFor="wifi">Wi-Fi</label></div>
      <Slider aria-label="Volume" value={volume} onValueChange={setVolume} /><p>Volume is {volume}</p>
      <Progress aria-label="Upload" value={60} />
      <Toaster />
    </main>
  )
}
