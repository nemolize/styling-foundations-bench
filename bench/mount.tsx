import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, Select, Tabs, TabsList, TabsPanel, TabsTab } from "@approach";

const OPTIONS = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
  { value: "c", label: "Gamma" },
];

export function Mount({ kind, n }: { kind: "button" | "dialog" | "select" | "tabs"; n: number }) {
  const items = Array.from({ length: n }, (_, i) => i);
  return (
    <div>
      {items.map((i) => {
        switch (kind) {
          case "button":
            return <Button key={i} size={(["sm", "md", "lg"] as const)[i % 3]} intent={(["primary", "secondary", "danger"] as const)[i % 3]}>Button {i}</Button>;
          case "dialog":
            return (
              <Dialog key={i}>
                <DialogTrigger>Open {i}</DialogTrigger>
                <DialogContent>
                  <DialogTitle>Title</DialogTitle>
                  <DialogDescription>Body</DialogDescription>
                  <DialogClose>Close</DialogClose>
                </DialogContent>
              </Dialog>
            );
          case "select":
            return <Select key={i} options={OPTIONS} defaultValue="a" />;
          case "tabs":
            return (
              <Tabs key={i} defaultValue="one">
                <TabsList>
                  <TabsTab value="one">One</TabsTab>
                  <TabsTab value="two">Two</TabsTab>
                  <TabsTab value="three">Three</TabsTab>
                </TabsList>
                <TabsPanel value="one">First</TabsPanel>
                <TabsPanel value="two">Second</TabsPanel>
                <TabsPanel value="three">Third</TabsPanel>
              </Tabs>
            );
        }
      })}
    </div>
  );
}
