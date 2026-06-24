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

  // Preliminary -> main bracket expansion: the caller sizes this column's
  // colHeight to fromCount * ROW_HEIGHT (its own natural height, not the
  // page's shared height), so each row here lines up exactly with the same
  // row in the next column — a plain 1:1 horizontal line per cell.
  if (nextCount > fromCount) {
    return (
      <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
        {Array.from({ length: fromCount }, (_, mi) => {
          const y = fromMatchHeight * (mi + 0.5);
          return <line key={mi} x1={0} y1={y} x2={W} y2={y} stroke={accent} strokeWidth={1.5} />;
        })}
      </svg>
    );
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
