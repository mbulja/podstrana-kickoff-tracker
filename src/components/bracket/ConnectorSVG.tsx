import React from 'react';

interface ConnectorSVGProps {
  /** Number of source cells — drives standard merge pairing (floor(fromCount/2) pairs). */
  fromCount: number;
  /** Number of target cells — decides expansion (1:1/2:1) vs. standard merge (2:1) branch. */
  nextCount: number;
  /** Total SVG height in px — must equal the source column's full rendered height. */
  colHeight: number;
  accent: string;
  /** Pixel height of one row-height unit (the same constant used to size every cell). */
  rowHeightPx: number;
  /** Y-center (row-height units) of each source row. Defaults to uniform i + 0.5 — pass this when the source column has non-uniform row spans (e.g. it contains a two-prelim-merge cell). */
  fromRowCenters?: number[];
  /**
   * Expansion case only (nextCount > fromCount): the destination Y-center
   * (row-height units) each source row connects to. Two different source
   * rows may share the same value (two prelim winners meeting in one
   * main-bracket cell) — both lines simply converge there.
   */
  targetRowCenters?: number[];
  /**
   * Standard merge case only (nextCount <= fromCount): explicit
   * [sourceIndexA, sourceIndexB] pairs (into fromRowCenters/centers), in
   * target order. Defaults to consecutive (0,1), (2,3)... — pass this when
   * the source column's rows have been reordered for display and no longer
   * sit in the position order the backend actually pairs by.
   */
  pairIndices?: [number, number][];
}

// SVG connector drawn between two rounds.
const ConnectorSVG: React.FC<ConnectorSVGProps> = ({
  fromCount, nextCount, colHeight, accent, rowHeightPx, fromRowCenters, targetRowCenters, pairIndices,
}) => {
  const W = 28;
  const centers = fromRowCenters ?? Array.from({ length: fromCount }, (_, i) => i + 0.5);

  // Preliminary -> main bracket expansion: each source row connects to an
  // explicit target Y-center (usually its own row, but two prelim winners
  // meeting share the same target). Right-angle elbow when rows don't align —
  // a straight diagonal is hard to trace visually.
  if (nextCount > fromCount) {
    const lineCount = targetRowCenters ? targetRowCenters.length : fromCount;
    return (
      <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
        {Array.from({ length: lineCount }, (_, mi) => {
          const targetCenter = targetRowCenters ? targetRowCenters[mi] : centers[mi];
          if (targetCenter == null) return null;
          const y1 = rowHeightPx * centers[mi];
          const y2 = rowHeightPx * targetCenter;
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

  // Standard bracket: pairs of source rows merge into one target row, centered
  // at the midpoint of their actual Y-centers (not assumed uniform spacing —
  // a source row may itself be a wider two-prelim-merge row). Pairs come from
  // pairIndices when the source column was reordered for display; otherwise
  // they're simply consecutive (0,1), (2,3)...
  const pairs = pairIndices ?? Array.from({ length: Math.floor(fromCount / 2) }, (_, k) => [2 * k, 2 * k + 1] as [number, number]);

  return (
    <svg width={W} height={colHeight} style={{ display: 'block', flexShrink: 0 }}>
      {pairs.map(([a, b], k) => {
        const topY    = rowHeightPx * centers[a];
        const bottomY = rowHeightPx * centers[b];
        const midY    = (topY + bottomY) / 2;
        return (
          <g key={k}>
            <path d={`M 0,${topY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <path d={`M 0,${bottomY} H ${W / 2} V ${midY}`} stroke={accent} strokeWidth={1.5} fill="none" strokeLinecap="round" />
            <line x1={W / 2} y1={midY} x2={W} y2={midY} stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        );
      })}
      {!pairIndices && fromCount % 2 === 1 && (
        <line
          x1={0} y1={rowHeightPx * centers[fromCount - 1]}
          x2={W} y2={rowHeightPx * centers[fromCount - 1]}
          stroke={accent} strokeWidth={1.5}
        />
      )}
    </svg>
  );
};

export default ConnectorSVG;
