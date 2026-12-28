import { platesPerSide } from "./weights.ts";

/** Colour, height and width of each plate, in px */
const PLATE_LOOK: Record<number, [string, number, number]> = {
  25: ["#D0342C", 100, 18],
  20: ["#1D4ED8", 100, 16],
  15: ["#FFC629", 88, 14],
  10: ["#23874B", 74, 13],
  5: ["#A9B2BB", 54, 11],
  2.5: ["#14181D", 42, 10],
  1.25: ["#6B7580", 32, 8],
};

export function BarbellDrawing({ weight }: { weight: number }) {
  const { plates } = platesPerSide(weight);
  const side = plates.map((plate, i) => {
    const [background, height, width] = PLATE_LOOK[plate]!;
    return <span key={i} style={{ background, height, width }} className="plate" />;
  });
  return (
    <div className="barbell" aria-hidden="true">
      <span className="sleeve" />
      {side.toReversed()}
      <span className="shaft" />
      {side}
      <span className="sleeve" />
    </div>
  );
}
