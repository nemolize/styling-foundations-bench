import { applyScheme, Button } from "@approach";

(window as unknown as { __applyScheme: typeof applyScheme }).__applyScheme = applyScheme;

export default function Fixture() {
  return <Button data-testid="btn">Primary</Button>;
}
