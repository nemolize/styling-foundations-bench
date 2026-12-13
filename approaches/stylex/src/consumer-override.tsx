import { Button } from "./button";

export function OverrideDemo() {
  return (
    <>
      <Button data-testid="override">Override</Button>
      <Button data-testid="plain">Plain</Button>
    </>
  );
}
