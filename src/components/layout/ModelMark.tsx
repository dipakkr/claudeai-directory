const marks = {
  fable: { petals: 8, rx: 5, ry: 11, offset: 3 },
  opus: { petals: 12, rx: 2.2, ry: 6.5, offset: 7.2 },
  sonnet: { petals: 5, rx: 6.8, ry: 9.5, offset: 4.3 },
  haiku: { petals: 4, rx: 5.6, ry: 6.2, offset: 7.3 },
};

export default function ModelMark({ family }: { family: string }) {
  const { petals, rx, ry, offset } = marks[family as keyof typeof marks] ?? marks.fable;
  return (
    <svg width="28" height="28" viewBox="-16 -16 32 32" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.45" data-family={family}>
      {Array.from({ length: petals }, (_, i) => (
        <ellipse key={i} cy={-offset} rx={rx} ry={ry} transform={`rotate(${360 * i / petals})`} />
      ))}
    </svg>
  );
}
