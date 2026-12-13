import { Badge } from "@approach";

export default function Fixture() {
  return (
    <>
      <Badge data-testid="neutral">Neutral</Badge>
      <Badge tone="success" data-testid="success">Success</Badge>
      <Badge tone="danger" data-testid="danger">Danger</Badge>
      {/* @ts-expect-error a tone that does not exist must be rejected */}
      <Badge tone="purple">Purple</Badge>
    </>
  );
}
