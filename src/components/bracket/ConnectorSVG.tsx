import React from 'react';

interface ConnectorSVGProps {
  fromCount: number;
  nextCount: number;
  colHeight: number;
  accent: string;
  /**
   * For the 1:1 expansion case (nextCount > fromCount): maps each source row i
   * to the destination row it connects to. Defaults to i -> i. Two different
   * source rows may map to the SAME destination row (two prelim winners meeting
   * in one main-bracket cell) — both lines simply converge there.
   */
  targetRowIndices?: number[];
}

// SVG connector drawn between two rounds.
const ConnectorSVG: React.FC<ConnectorSVGProps> = ({ fromCount, nextCount, colHeight, accent, targetRowIndices }) => {
  const W = 28;
  const fromMatchHeight = colHeight / fromCount;

  // Preliminary -> main bracket expansion: the caller sizes both this column
  // and the next one with the SAME per-row height (ROW_HEIGHT), just a
  // different total row count, so fromMatchHeight is also the next column's
  // true row height — reused for y2 instead of re-deriving it from colHeight
  // (which here is THIS column's own — shorter — height, not the next one's).
  if (nextCount > fromCount) {
    const lineCount = targetRowIndices ? targetRowIndices.length : fromCount;
    return (
      <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
        {Array.from({ length: lineCount }, (_, mi) => {
          const targetIdx = targetRowIndices ? targetRowIndices[mi] : mi;
          if (targetIdx == null || targetIdx < 0) return null;
          const y1 = fromMatchHeight * (mi + 0.5);
          const y2 = fromMatchHeight * (targetIdx + 0.5);
          // Right-angle elbow (horizontal-vertical-horizontal), same convention as the
          // standard merge below — a straight diagonal is hard to trace visually when
          // rows aren't aligned (e.g. two prelim winners meeting, or a distant target).
          if (y1 === y2) {
            return <line key={mi} x1={0} y1={y1} x2={W} y2={y2} stroke={accent} strokeWidth={1.5} />;
          }
          return (
            <path key={mi} d={`M 0,${y1} H ${W / 2} V ${y2} H ${W}`}
              stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
          );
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
