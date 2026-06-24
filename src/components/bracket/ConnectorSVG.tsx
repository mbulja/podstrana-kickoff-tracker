import React from 'react';

interface ConnectorSVGProps {
  fromCount: number;
  nextCount: number;
  colHeight: number;
  accent: string;
}

// SVG connector drawn between two rounds.
const ConnectorSVG: React.FC<ConnectorSVGProps> = ({ fromCount, nextCount, colHeight, accent }) => {
  const W = 28;
  const fromMatchHeight = colHeight / fromCount;

  // Preliminary -> main bracket expansion: a straight 1:1 line per cell would
  // have to cross many unrelated cells in between (source column is much
  // sparser than the destination), which reads as a tangle of crossing
  // diagonals. The "Čeka pobjednika pretkola #N" label on the destination
  // slot already states the exact match-up unambiguously, so skip drawing
  // lines for this transition entirely.
  if (nextCount > fromCount) {
    return null;
  }

  // Normal bracket: pairs merge into next round cells
  const pairCount = Math.floor(fromCount / 2);

  return (
    <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
      {Array.from({ length: pairCount }, (_, k) => {
        const topY    = fromMatchHeight * (2 * k + 0.5);
        const bottomY = fromMatchHeight * (2 * k + 1.5);
        const midY    = fromMatchHeight * (2 * k + 1);
        return (
          <g key={k}>
            <path d={`M 0,${topY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <path d={`M 0,${bottomY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <line x1={W / 2} y1={midY} x2={W} y2={midY} stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        );
      })}
      {fromCount % 2 === 1 && (
        <line
          x1={0} y1={fromMatchHeight * (fromCount - 0.5)}
          x2={W} y2={fromMatchHeight * (fromCount - 0.5)}
          stroke={accent} strokeWidth={1.5}
        />
      )}
    </svg>
  );
};

export default ConnectorSVG;
