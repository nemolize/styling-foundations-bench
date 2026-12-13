import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";

export function NestedDemo() {
  return (
    <Dialog>
      <DialogTrigger data-testid="nested-open">Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Body</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
