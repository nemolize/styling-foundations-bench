import { Button } from "@approach";

export default function Fixture() {
  return (
    <>
      <Button intent="warning" data-testid="btn">Warning</Button>
      {/* @ts-expect-error an intent that does not exist must be rejected */}
      <Button intent="purple">Purple</Button>
    </>
  );
}
